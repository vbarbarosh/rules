const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

// A file with a blank line before the line that changes, and the line
// changed against the indent rule: one finding, at line 8.
const A_JS = 'function main()\n{\n    return 1;\n}\n\nfunction other()\n{\n    return 2;\n}\n';
const A_JS_CHANGED = 'function main()\n{\n    return 1;\n}\n\nfunction other()\n{\n  return 2;\n}\n';
const B_JS = 'function b()\n{\n  return 1;\n}\n';

const root_dir = path.join(__dirname, '..');
let project_dir;
let repositories_dir;

test.before(function () {
    repositories_dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-review-repositories-'));
    project_dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-review-'));
    git(['init', '-q']);
    fs.writeFileSync(path.join(project_dir, 'a.scss'), '.a, .b {\n    color: red;\n}\n');
    git(['add', '.']);
    git(['-c', 'user.name=user', '-c', 'user.email=user@example.com', 'commit', '-qm', 'init']);
    fs.appendFileSync(path.join(project_dir, 'a.scss'), '\n.c, .d {\n    color: blue;\n}\n');
    fs.writeFileSync(path.join(project_dir, 'b.js'), 'function main()\n{\n  return 1;\n}\n');
});

test.after(function () {
    fs.rmSync(project_dir, {recursive: true, force: true});
    fs.rmSync(repositories_dir, {recursive: true, force: true});
});

test('the review names what the linter finds on the added lines alone, by its codes', function () {
    const result = review([]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^# Review of 2 changed files, before the commit$/m);
    assert.match(result.stdout, /^## ESLint on the added lines: 2 findings$/m);
    assert.match(result.stdout, /^- a\.scss:5 .* `rules\/style-rule-format`: CSS-12, CSS-13$/m);
    assert.match(result.stdout, /^- b\.js:3 .* `@stylistic\/indent`: FMT-01, FMT-10$/m);
    assert.doesNotMatch(result.stdout, /^- a\.scss:1 /m);
});

test('the review hands over the rules of the files and of the commit message, then the diff', function () {
    const result = review([]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^# The rules of a\.scss, b\.js, COMMIT_EDITMSG$/m);
    assert.match(result.stdout, /^### CSS-11 /m);
    assert.match(result.stdout, /^### NAME-17 /m);
    assert.match(result.stdout, /^### GIT-03 /m);
    assert.match(result.stdout, /^# The diff\n\n````diff\n[\s\S]*^\+\.c, \.d \{$[\s\S]*^\+  return 1;$/m);
});

test('the review takes the diff git diff is given, and says when it changes nothing', function () {
    const cached = review(['--cached']);
    assert.equal(cached.status, 1);
    assert.match(cached.stderr, /git diff --cached changes nothing/);
});

// git writes a diff as its settings say; the review reads it the same.
test('the review finds the same under any git setting, for any file name', function () {
    const dir = repository_make('settings', {'a.js': A_JS}, {'a.js': A_JS_CHANGED, 'my dir/b c.js': B_JS, 'ü.js': B_JS, 'q"t.js': B_JS});
    for (const [key, value] of [['diff.noprefix', 'true'], ['diff.mnemonicPrefix', 'true'], ['color.diff', 'always'], ['diff.suppressBlankEmpty', 'true'], ['diff.external', 'false'], ['core.quotePath', 'true']]) {
        git(['config', key, value], dir);
        const result = review([], dir);
        git(['config', '--unset', key], dir);
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, /^## ESLint on the added lines: 4 findings$/m, key);
        assert.match(result.stdout, /^- a\.js:8 .* `@stylistic\/indent`/m, key);
        assert.match(result.stdout, /^- my dir\/b c\.js:3 /m, key);
        assert.match(result.stdout, /^- q"t\.js:3 /m, key);
        assert.match(result.stdout, /^- ü\.js:3 /m, key);
    }
});

// A file that does not parse was read by no rule, so its error is no
// finding of an unchanged line.
test('a change that breaks a file\'s syntax is a finding, wherever the parser stops', function () {
    const dir = repository_make('syntax', {'a.js': A_JS}, {'a.js': A_JS.replace('    return 1;\n', '    if (main) {\n    return 1;\n')});
    const result = review([], dir);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^## ESLint on the added lines: 1 finding$/m);
    assert.match(result.stdout, /^- a\.js:11 Parsing error: .* `parse`$/m);
});

test('the review lints the text on the diff\'s right side: --cached the staged one', function () {
    const dir = repository_make('cached', {'a.js': A_JS}, {'a.js': A_JS_CHANGED});
    git(['add', 'a.js'], dir);
    fs.writeFileSync(path.join(dir, 'a.js'), `// one\n// two\n${A_JS_CHANGED}`);
    const cached = review(['--cached'], dir);
    assert.equal(cached.status, 0, cached.stderr);
    assert.match(cached.stdout, /^## ESLint on the added lines: 1 finding$/m);
    assert.match(cached.stdout, /^- a\.js:8 /m);
    const worktree = review([], dir);
    assert.match(worktree.stdout, /^- a\.js:10 /m);
});

test('the review names the changed files ESLint did not read', function () {
    const dir = repository_make('unread', {'a.js': A_JS}, {'a.js': A_JS_CHANGED, 'README.md': 'A note.\n'});
    const result = review([], dir);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^ESLint read 1 of 2 changed files; left to the review: README\.md\.$/m);
});

test('the review reads a node script with no extension, and leaves another to the reader', function () {
    const script = '#!/usr/bin/env node\nfunction main()\n{\n    return 1;\n}\n';
    const dir = repository_make('scripts', {'bin/build': script, 'bin/test': '#!/bin/bash\n'}, {'bin/build': script.replace('    return', '  return'), 'bin/test': '#!/bin/bash\nls\n'});
    const result = review([], dir);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^- bin\/build:4 .* `@stylistic\/indent`: FMT-01, FMT-10$/m);
    assert.match(result.stdout, /^ESLint read 1 of 2 changed files; left to the review: bin\/test\.$/m);
});

// FMT-38 is for new lines: a comment that stood under a statement before
// the change is no finding, and the lint, which reads whole files, is
// silent on both.
test('the review names an added comment glued under a statement, not one that was there', function () {
    const a_js = 'function main()\n{\n    a();\n    // there before\n    b();\n}\n';
    const dir = repository_make('comments', {'a.js': a_js}, {'a.js': a_js.replace('    b();\n', '    b();\n    // added\n    c();\n')});
    const result = review([], dir);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^## ESLint on the added lines: 1 finding$/m);
    assert.match(result.stdout, /^- a\.js:6 .* `rules\/comment-blank-line`: FMT-38$/m);
    const lint = child_process.spawnSync(path.join(root_dir, 'bin/lint'), ['a.js'], {cwd: dir, encoding: 'utf8'});
    assert.equal(lint.status, 0, lint.stdout);
});

function git(args, cwd = project_dir)
{
    child_process.execFileSync('git', args, {cwd});
}

function review(args, cwd = project_dir)
{
    return child_process.spawnSync(path.join(root_dir, 'bin/review'), args, {cwd, encoding: 'utf8'});
}

// A repository of its own: the committed files, then the files of the
// working tree written over them.
function repository_make(name, committed, changed)
{
    const out = path.join(repositories_dir, name);
    fs.mkdirSync(out);
    git(['init', '-q'], out);
    files_write(out, committed);
    git(['add', '.'], out);
    git(['-c', 'user.name=user', '-c', 'user.email=user@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'init'], out);
    files_write(out, changed);
    return out;
}

function files_write(dir, files)
{
    for (const [file, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), {recursive: true});
        fs.writeFileSync(path.join(dir, file), text);
    }
}
