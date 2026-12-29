const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const root_dir = path.join(__dirname, '..');
let project_dir;

// bin/clean cleans the project it lies in, so it runs as a copy, in a
// project made for the test.
test.beforeEach(function () {
    project_dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-clean-'));
    fs.mkdirSync(path.join(project_dir, 'bin'));
    fs.copyFileSync(path.join(root_dir, 'bin/clean'), path.join(project_dir, 'bin/clean'));
    fs.writeFileSync(path.join(project_dir, '.gitignore'), 'build/\n');
    fs.writeFileSync(path.join(project_dir, 'a.txt'), 'committed\n');
    fs.writeFileSync(path.join(project_dir, 'b.txt'), 'committed\n');
    git(['init', '-q']);
    git(['add', '.']);
    git(['-c', 'user.name=user', '-c', 'user.email=user@example.com', 'commit', '-qm', 'init']);
    fs.writeFileSync(path.join(project_dir, 'a.txt'), 'edited\n');
    fs.rmSync(path.join(project_dir, 'b.txt'));
    fs.writeFileSync(path.join(project_dir, 'new.txt'), 'new\n');
    fs.mkdirSync(path.join(project_dir, 'build'));
    fs.writeFileSync(path.join(project_dir, 'build/out.txt'), 'built\n');
    fs.mkdirSync(path.join(project_dir, 'data/images'), {recursive: true});
});

test.afterEach(function () {
    fs.rmSync(project_dir, {recursive: true, force: true});
});

test('bin/clean given an argument prints its usage and deletes nothing', function () {
    const status = git(['status', '--short', '--ignored']);
    for (const arg of ['--help', '-n', 'build']) {
        const result = clean([arg]);
        assert.equal(result.status, 1, arg);
        assert.match(result.stderr, /^usage: clean /, arg);
        assert.equal(git(['status', '--short', '--ignored']), status, arg);
        assert.equal(fs.readFileSync(path.join(project_dir, 'a.txt'), 'utf8'), 'edited\n', arg);
    }
});

// git status names no empty folder, git clean no edit: it takes both.
test('bin/clean leaves what a fresh clone has', function () {
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.equal(git(['status', '--short', '--ignored']), '');
    assert.equal(git(['clean', '-ndffx']), '');
});

function clean(args)
{
    return child_process.spawnSync(path.join(project_dir, 'bin/clean'), args, {encoding: 'utf8'});
}

function git(args)
{
    return child_process.execFileSync('git', args, {cwd: project_dir, encoding: 'utf8'});
}
