const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const lint_path = path.join(__dirname, '..', 'bin', 'lint');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-lint-'));

fs.mkdirSync(path.join(root, 'project', 'node_modules'), {recursive: true});
fs.mkdirSync(path.join(root, 'other'));
fs.writeFileSync(path.join(root, 'project', 'bad.vue'), '<template>\n    <div class="p30 db" />\n</template>\n');
fs.writeFileSync(path.join(root, 'project', 'good.js'), 'const a = 1;\n');
fs.writeFileSync(path.join(root, 'project', 'page.html'), '<script>\n[1].forEach(v => v);\n</script>\n');
fs.writeFileSync(path.join(root, 'project', 'node_modules', 'vendor.js'), 'const a = 1;\n');

// A repository keeping a download, a generated file and a local folder out
// of git, through .gitignore at two depths and .git/info/exclude; each
// holds what the linter would report.
const STYLES_BAD = 'a { color: red; }\nb { color: blue; }\n';
const repo = path.join(root, 'repo');
fs.mkdirSync(path.join(repo, 'src', 'toolchain', 'sdk'), {recursive: true});
fs.mkdirSync(path.join(repo, 'src', 'out [1]'));
child_process.execFileSync('git', ['init', '-q'], {cwd: repo});
fs.appendFileSync(path.join(repo, '.git', 'info', 'exclude'), 'out*/\n');
fs.writeFileSync(path.join(repo, '.gitignore'), 'tracked.css\n');
fs.writeFileSync(path.join(repo, 'src', '.gitignore'), 'toolchain/\n*.gen.js\n');
fs.writeFileSync(path.join(repo, 'src', 'toolchain', 'sdk', 'page.html'), `<style>\n${STYLES_BAD}</style>\n`);
fs.writeFileSync(path.join(repo, 'src', 'out [1]', 'page.css'), STYLES_BAD);
fs.writeFileSync(path.join(repo, 'src', 'made.gen.js'), '[1].forEach(v => v);\n');
fs.writeFileSync(path.join(repo, 'src', 'bad.js'), '[1].forEach(v => v);\n');
fs.writeFileSync(path.join(repo, 'tracked.css'), STYLES_BAD);
child_process.execFileSync('git', ['add', '-f', 'tracked.css'], {cwd: repo});

// A project whose bin/ holds scripts with no extension, each by its first
// line; every node script holds what the linter reports at its line 2.
const FIRST_LINES_OF_NODE = {
    'build': '#!/usr/bin/env node',
    'release': '#!/usr/bin/env -S node --no-warnings',
    'run': '#!/usr/bin/node',
    'start': '#! /usr/local/bin/nodejs',
    'watch': '#!/usr/bin/env -S NODE_ENV=test node',
};
const FIRST_LINES_OF_OTHERS = {
    'configure': '#!/bin/bash',
    'deploy': '#!/usr/bin/env python3 node',
    'notes': 'node bin/build',
    'serve': '#!/home/node/bin/python3',
    'tasks': '#!/usr/bin/env node-red',
};
const scripts_bin = path.join(root, 'scripts', 'bin');
fs.mkdirSync(scripts_bin, {recursive: true});
child_process.execFileSync('git', ['init', '-q'], {cwd: path.dirname(scripts_bin)});
for (const [name, first_line] of Object.entries({...FIRST_LINES_OF_NODE, ...FIRST_LINES_OF_OTHERS})) {
    fs.writeFileSync(path.join(scripts_bin, name), `${first_line}\n[1].forEach(v => v);\n`);
}
fs.writeFileSync(path.join(scripts_bin, 'empty'), '');
fs.mkdirSync(path.join(root, 'scripts', '.git', 'hooks'), {recursive: true});
fs.writeFileSync(path.join(root, 'scripts', '.git', 'hooks', 'pre-commit'), '#!/usr/bin/env node\n[1].forEach(v => v);\n');

test.after(function () {
    fs.rmSync(root, {recursive: true, force: true});
});

test('a path outside the working directory is linted, not ignored', function () {
    const bad = lint_run(['../project/bad.vue'], path.join(root, 'other'));
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /Class "db" is out of order/);
    const good = lint_run(['../project/good.js'], path.join(root, 'other'));
    assert.equal(good.status, 0);
});

test('a relative directory resolves against the working directory', function () {
    const result = lint_run(['project'], root);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /bad\.vue/);
});

test('a page in a directory is linted, its script at the page\'s lines', function () {
    const result = lint_run(['project'], root);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /page\.html\n\s+2:1\s+error\s+Use for\.\.\.of instead of forEach/);
});

test('a given file which the preset ignores fails instead of passing unchecked', function () {
    const result = lint_run(['project/node_modules/vendor.js'], root);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /File ignored/);
});

test('what git ignores under a target is not linted', function () {
    for (const target of ['repo', 'repo/src']) {
        const result = lint_run([target], root);
        assert.equal(result.status, 1);
        assert.match(result.stdout, /bad\.js\n\s+1:1\s+error\s+Use for\.\.\.of instead of forEach/);
        assert.doesNotMatch(result.stdout, /toolchain|out \[1\]|made\.gen\.js/);
    }
});

test('a file git tracks is linted though .gitignore names it', function () {
    const result = lint_run(['repo'], root);
    assert.match(result.stdout, /tracked\.css\n\s+2:1\s+error\s+Leave one blank line between rules, not none/);
});

test('a given path which git ignores fails instead of passing unchecked', function () {
    for (const target of ['repo/src/toolchain/sdk/page.html', 'repo/src/out [1]/page.css', 'repo/src/made.gen.js']) {
        const result = lint_run([target], root);
        assert.equal(result.status, 1);
        assert.match(result.stdout, /File ignored/);
    }
    const folder = lint_run(['repo/src/toolchain/sdk'], root);
    assert.equal(folder.status, 1);
    assert.match(folder.stderr, /^lint: All files matched by .* are ignored/);
});

// PROJ-01 puts a project's verbs in bin/, often node scripts with no
// extension, and the preset once took files by extension alone.
test('a node script with no extension is found by its first line and linted', function () {
    const result = lint_run([scripts_bin], root);
    assert.equal(result.status, 1);
    const files = Array.from(result.stdout.matchAll(/^\/.*\/bin\/(\S+)\n {2}2:1 {2}error {2}Use for\.\.\.of instead of forEach/gm), v => v[1]);
    assert.deepEqual(files, Object.keys(FIRST_LINES_OF_NODE));
    assert.match(result.stdout, /✖ 5 problems \(5 errors, 0 warnings\)/);
});

test('a given script of another language fails instead of passing unchecked', function () {
    const result = lint_run([path.join(scripts_bin, 'configure')], root);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /bin\/configure\n\s+0:0\s+warning\s+File ignored because no matching configuration was supplied/);
});

test('git\'s own folder is never read for scripts, wherever the repository lies', function () {
    const result = lint_run([path.join(root, 'scripts')], path.join(root, 'other'));
    assert.match(result.stdout, /bin\/build\n/);
    assert.doesNotMatch(result.stdout, /pre-commit/);
});

// Opening a pipe waits for its writer, and what may not be read, or leads
// nowhere, has no first line to tell.
test('a pipe, a dead link and a file that may not be read do not stop the lint', {skip: process.platform === 'win32'}, function () {
    const dir = path.join(root, 'odd');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'a.js'), 'const a = 1;\n');
    fs.writeFileSync(path.join(dir, 'secret'), '#!/usr/bin/env node\n', {mode: 0});
    fs.symlinkSync('nowhere', path.join(dir, 'dead'));
    fs.symlinkSync('loop', path.join(dir, 'loop'));
    child_process.execFileSync('mkfifo', [path.join(dir, 'pipe')]);
    const result = lint_run([dir], root, {timeout: 20000});
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0, result.stderr);
});

test('flags and a missing path print one line of usage, not a stack', function () {
    for (const args of [[], ['--fix', 'project'], ['missing.js']]) {
        const result = lint_run(args, root);
        assert.equal(result.status, 1);
        assert.doesNotMatch(result.stderr, /\n\s+at /);
        assert.match(result.stderr, (args[0] === 'missing.js') ? /^lint: No files matching/ : /^usage: /);
    }
});

// A project whose older code does not pass every check yet takes them one
// at a time.
test('with CHECKS, those checks alone', function () {
    const result = lint_run(['project/bad.vue', 'project/page.html'], root, {env: {...process.env, CHECKS: 'curly, rules/vue-class-order'}});
    assert.equal(result.status, 1);
    assert.match(result.stdout, /bad\.vue\n\s+2:\d+\s+error\s+Class "db" is out of order.*\n\n✖ 1 problem \(1 error, 0 warnings\)/);
});

test('with CHECKS, a directive for another check is not reported as unused', function () {
    fs.writeFileSync(path.join(root, 'project', 'older.js'), '// eslint-disable-next-line no-alert\nconst a = 1;\n');
    const all = lint_run(['project/older.js'], root);
    const one = lint_run(['project/older.js'], root, {env: {...process.env, CHECKS: 'curly'}});
    fs.rmSync(path.join(root, 'project', 'older.js'));
    assert.match(all.stdout, /warning\s+Unused eslint-disable directive/);
    assert.equal(one.status, 0, one.stdout);
});

// A check the preset keeps off, too: it would pass whatever it was given.
test('a name in CHECKS that is no check is named, and the usage follows it', function () {
    const result = lint_run(['project/good.js'], root, {env: {...process.env, CHECKS: 'curly,operator-spacing,rules/comment-blank-line'}});
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^lint: No such check: operator-spacing, rules\/comment-blank-line\nusage: /);
});

// It would run nothing and pass.
test('a CHECKS with no name in it stops the lint, and the usage follows', function () {
    const result = lint_run(['project/bad.vue'], root, {env: {...process.env, CHECKS: ' , '}});
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^lint: The list of checks is empty\nusage: /);
});

// `npx --allow-git=all vbarbarosh/rules lint .` reads lint as a path: the
// error names it, and the usage under it starts with the command as typed
// with npx.
test('a word that is no path is named, and the usage follows it', function () {
    const result = lint_run(['lint', 'project'], root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^lint: No files matching '[^']*\/lint' were found\.\nusage: \[CHECKS=curly,\.\.\.\] \[PREFIXES=vb-,app-\] npx --allow-git=all vbarbarosh\/rules <path>\.\.\.\n/);
});

// Over 64 KiB a report outgrows a pipe's buffer, and an exit right after
// the write cut it there.
test('a long report reaches a pipe whole', function () {
    fs.writeFileSync(path.join(root, 'project', 'many.js'), '[1].forEach(v => v);\n'.repeat(3000));
    const result = lint_run([path.join(root, 'project', 'many.js')], root);
    fs.rmSync(path.join(root, 'project', 'many.js'));
    assert.equal(result.status, 1);
    assert.ok(result.stdout.length > 65536, String(result.stdout.length));
    assert.match(result.stdout.slice(-200), /\n {2}3000:1 {2}error .*\n\n✖ 3000 problems \(3000 errors, 0 warnings\)\n+$/);
});

function lint_run(args, cwd, options = {})
{
    return child_process.spawnSync(process.execPath, [lint_path, ...args], {cwd, encoding: 'utf8', ...options});
}
