const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const root_dir = path.join(__dirname, '..');
let project_dir;
let engine_dir;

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
    engine_dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-clean-engine-'));
});

// A failed test may leave a folder that lets nobody write.
test.afterEach(function () {
    child_process.execFileSync('chmod', ['-R', 'u+w', project_dir]);
    fs.rmSync(project_dir, {recursive: true, force: true});
    fs.rmSync(engine_dir, {recursive: true, force: true});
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

// podman ends shop_web_1 along with shop_db_1, which it depends on, and the
// script still has its name on the list.
test('bin/clean of the page ends the containers of its checkout and tells only a real failure', function () {
    page_clean_commit();
    engine_write({
        shop_db_1: `compose ${project_dir}`,
        shop_web_1: `compose ${project_dir}`,
        other_db_1: `compose ${os.tmpdir()}\nmount ${os.tmpdir()}/data`,
        unreadable_1: 'unreadable',
    });
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.deepEqual(fs.readdirSync(path.join(engine_dir, 'containers')), ['other_db_1', 'unreadable_1']);
    assert.doesNotMatch(result.stdout, /no such container/i);
    assert.match(result.stdout, /layer not known/);
});

// Its name begins with the checkout's own, and it is no part of it.
test('bin/clean of the page ends a container started by hand, and leaves an agent its box', function () {
    page_clean_commit();
    engine_write({
        by_hand: `compose \nmount ${project_dir}/data/app`,
        compose_below: `compose ${project_dir}/docs/examples`,
        compose_with_all_of_it: `compose ${project_dir}\nmount ${project_dir}`,
        agents_box: `compose \nmount ${project_dir}/.git\nmount ${project_dir}`,
        beside_it: `compose \nmount ${project_dir}-2/data`,
        no_mounts: 'compose ',
    });
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.deepEqual(fs.readdirSync(path.join(engine_dir, 'containers')), ['agents_box', 'beside_it', 'no_mounts']);
});

// A folder that lets nobody write stands in for one of a container's user:
// git can take back nothing in it before podman's chown.
test('bin/clean of the page takes back a committed folder given to a container', function () {
    page_clean_commit();
    engine_write({});
    fs.writeFileSync(path.join(project_dir, 'data/app/.gitkeep'), 'edited\n');
    fs.chmodSync(path.join(project_dir, 'data/app'), 0o555);
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.equal(git(['status', '--short', '--ignored']), '');
    assert.equal(git(['clean', '-ndffx']), '');
});

// It becomes yours only when git writes it, and git writes no file that it
// takes for unchanged. An old time tells whether it did.
test('bin/clean of the page writes every committed file again, one of the real root too', function () {
    page_clean_commit();
    engine_write({});
    fs.utimesSync(path.join(project_dir, '.gitignore'), 1, 1);
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.ok(fs.statSync(path.join(project_dir, '.gitignore')).mtimeMs > 1000);
});

test('bin/clean of the page names a folder of the real root, takes back the edits and fails', function () {
    page_clean_commit();
    engine_write({});
    fs.chmodSync(path.join(project_dir, 'data/of-root'), 0o555);
    const result = clean([]);
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stdout, /'\.\/data\/of-root': Operation not permitted\n.*sudo chown -R \d+:\d+ \.\n/);
    assert.equal(fs.readFileSync(path.join(project_dir, 'a.txt'), 'utf8'), 'committed\n');
});

function clean(args)
{
    const env = {...process.env, PATH: `${engine_dir}:${process.env.PATH}`};
    return child_process.spawnSync(path.join(project_dir, 'bin/clean'), args, {env, encoding: 'utf8'});
}

// Commits the bin/clean of drafts/clean.md for a project with containers, its
// block in place of the git part, a folder for a container to write in, and
// one that the real root will have.
function page_clean_commit()
{
    const page = fs.readFileSync(path.join(root_dir, 'drafts/clean.md'), 'utf8');
    const [, block] = page.match(/\n## Its containers end first\n[\s\S]*?\n```bash\n([\s\S]*?)```\n/);
    const script = fs.readFileSync(path.join(root_dir, 'bin/clean'), 'utf8');
    const git_part_regex = /^\{\n {4}git reset [\s\S]*?\| part_print git\n/m;
    assert.match(script, git_part_regex);
    fs.writeFileSync(path.join(project_dir, 'bin/clean'), script.replace(git_part_regex, () => block));
    for (const dir of ['data/app', 'data/of-root']) {
        fs.mkdirSync(path.join(project_dir, dir));
        fs.writeFileSync(path.join(project_dir, dir, '.gitkeep'), '');
    }
    git(['add', 'bin/clean', 'data/app/.gitkeep', 'data/of-root/.gitkeep']);
    git(['-c', 'user.name=user', '-c', 'user.email=user@example.com', 'commit', '-qm', 'containers']);
}

// Puts stand-ins for podman, under docker's name too, and for the chown it
// runs, first in the PATH of bin/clean. A container is a file: its name, and in
// it what `docker container inspect` prints of its folders. To find, a folder
// that lets nobody write is not yours; one given back can be written in.
function engine_write(containers)
{
    fs.mkdirSync(path.join(engine_dir, 'containers'));
    for (const [name, dirs] of Object.entries(containers)) {
        fs.writeFileSync(path.join(engine_dir, 'containers', name), dirs);
    }
    fs.writeFileSync(path.join(engine_dir, 'docker'), [
        '#!/bin/bash',
        'cd `dirname $0`/containers',
        'name=${@: -1}',
        'case $1 in',
        '    --version) echo podman version 5.7.0;;',
        '    ps) ls;;',
        '    rm) rm $name; if [ $name = shop_db_1 ]; then rm shop_web_1; fi;;',
        '    container)',
        '        if [ ! -e $name ]; then echo "Error: no such container \\"$name\\"" >&2; exit 125; fi',
        '        if [ $name = unreadable_1 ]; then echo "Error: layer not known" >&2; exit 125; fi',
        '        cat $name;;',
        'esac',
    ].join('\n'), {mode: 0o755});
    fs.writeFileSync(path.join(engine_dir, 'podman'), [
        '#!/bin/bash',
        'shift',
        '"$@"',
    ].join('\n'), {mode: 0o755});
    fs.writeFileSync(path.join(engine_dir, 'find'), [
        '#!/bin/bash',
        'args=()',
        'while [ $# -gt 0 ]; do',
        '    if [ "$1" = -user ]; then args+=(-perm -200); shift; else args+=("$1"); fi',
        '    shift',
        'done',
        'exec `PATH=${PATH#*:} command -v find` "${args[@]}"',
    ].join('\n'), {mode: 0o755});
    fs.writeFileSync(path.join(engine_dir, 'chown'), [
        '#!/bin/bash',
        'code=0',
        'for dir in "${@:3}"; do',
        '    if [ $dir = ./data/of-root ]; then',
        '        echo "chown: changing ownership of \'$dir\': Operation not permitted" >&2',
        '        code=1',
        '    else',
        '        chmod -R u+w $dir',
        '    fi',
        'done',
        'exit $code',
    ].join('\n'), {mode: 0o755});
}

function git(args)
{
    return child_process.execFileSync('git', args, {cwd: project_dir, encoding: 'utf8'});
}
