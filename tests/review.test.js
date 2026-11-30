const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const root_dir = path.join(__dirname, '..');
let project_dir;

test.before(function () {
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

function git(args)
{
    child_process.execFileSync('git', args, {cwd: project_dir});
}

function review(args)
{
    return child_process.spawnSync(path.join(root_dir, 'bin/review'), args, {cwd: project_dir, encoding: 'utf8'});
}
