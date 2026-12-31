const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

// A machine may have no name set for git, and a commit or a merge needs one.
const AS_USER = ['-c', 'user.name=user', '-c', 'user.email=user@example.com'];

const root_dir = path.join(__dirname, '..');
let project_dir;
let tools_dir;

// bin/clean cleans the project it lies in, so it runs as a copy, in a
// project made for the test.
test.beforeEach(function () {
    project_dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-clean-'));
    tools_dir = `${project_dir}-tools`;
    file_write('bin/clean', fs.readFileSync(path.join(root_dir, 'bin/clean')));
    fs.chmodSync(path.join(project_dir, 'bin/clean'), 0o755);
    file_write('.gitignore', 'build/\ndata/*\n!data/app\n');
    file_write('a.txt', 'committed\n');
    file_write('b.txt', 'committed\n');
    file_write('data/app/settings', 'committed\n');
    git(['init', '-q', '-b', 'main']);
    git(['add', '.']);
    commit('init');
    file_write('a.txt', 'edited\n');
    fs.rmSync(path.join(project_dir, 'b.txt'));
    file_write('new.txt', 'new\n');
    file_write('build/out.txt', 'built\n');
    fs.mkdirSync(path.join(project_dir, 'cache/images'), {recursive: true});
    file_write('data/env', 'PORT=3000\n');
    file_write('data/app/settings', 'changed by the app\n');
});

// A test may leave a folder that lets nobody write.
test.afterEach(function () {
    child_process.execFileSync('chmod', ['-R', 'u+w', project_dir]);
    fs.rmSync(project_dir, {recursive: true, force: true});
    fs.rmSync(tools_dir, {recursive: true, force: true});
});

test('bin/clean given anything but its option prints its usage and deletes nothing', function () {
    const before = state('.');
    for (const args of [['--help'], ['-n'], ['build'], ['data'], ['--remove-data', 'build'], ['--remove']]) {
        const result = clean(args);
        assert.equal(result.status, 1, args.join(' '));
        assert.match(result.stderr, /^usage: clean /, args.join(' '));
        assert.equal(state('.'), before, args.join(' '));
    }
});

// git status names no empty folder, git clean no edit: it takes both.
test('bin/clean leaves what a fresh clone has, and data/ as it was', function () {
    const before = state('data');
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.equal(git(['status', '--short', '--', '.', ':!data']), '');
    assert.equal(git(['clean', '-ndffx', '-e', '/data']), '');
    assert.equal(state('data'), before);
});

test('bin/clean --remove-data leaves what a fresh clone has, data/ too', function () {
    const result = clean(['--remove-data']);
    assert.equal(result.status, 0, result.stdout);
    assert.equal(git(['status', '--short', '--ignored']), '');
    assert.equal(git(['clean', '-ndffx']), '');
    assert.equal(file_read('data/app/settings'), 'committed\n');
});

test('bin/clean keeps every folder its pattern names', function () {
    const pathname = path.join(project_dir, 'bin/clean');
    file_write('bin/clean', fs.readFileSync(pathname, 'utf8').replace('stays=data\n', "stays='data*'\n"));
    git(['add', 'bin/clean']);
    commit('data* stays');
    file_write('data-notes/note.txt', 'kept\n');
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.equal(file_read('data-notes/note.txt'), 'kept\n');
    assert.equal(file_read('data/env'), 'PORT=3000\n');
    assert.ok(!fs.existsSync(path.join(project_dir, 'build')));
});

// A folder that lets nobody write stands in for one of somebody else's.
test('bin/clean has nothing to do with whose data/ is', function () {
    fs.chmodSync(path.join(project_dir, 'data/app'), 0o555);
    const before = state('data');
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.equal(state('data'), before);
});

test('bin/clean names what is not yours to delete, does the rest and fails', function () {
    file_write('node_modules/of-root/index.js', '');
    fs.chmodSync(path.join(project_dir, 'node_modules/of-root'), 0o555);
    const result = clean([]);
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stdout, /'\.\/node_modules\/of-root\/index\.js': Permission denied/);
    assert.equal(file_read('a.txt'), 'committed\n');
    assert.ok(!fs.existsSync(path.join(project_dir, 'build')));
});

test('bin/clean deletes nothing before the first commit', function () {
    git(['update-ref', '-d', 'HEAD']);
    const before = state('.');
    const result = clean([]);
    assert.notEqual(result.status, 0, result.stdout);
    assert.equal(state('.'), before);
});

test('bin/clean ends a merge left halfway, and writes back a file hidden from git', function () {
    git(['checkout', '-q', '--', '.']);
    git(['switch', '-qc', 'other']);
    file_write('a.txt', 'other\n');
    commit('other');
    git(['switch', '-q', 'main']);
    file_write('a.txt', 'mine\n');
    commit('mine');
    assert.throws(() => git([...AS_USER, 'merge', 'other']));
    assert.ok(fs.existsSync(path.join(project_dir, '.git/MERGE_HEAD')));
    git(['update-index', '--skip-worktree', 'b.txt']);
    const result = clean([]);
    assert.equal(result.status, 0, result.stdout);
    assert.ok(!fs.existsSync(path.join(project_dir, '.git/MERGE_HEAD')));
    assert.equal(file_read('a.txt'), 'mine\n');
    assert.equal(file_read('b.txt'), 'committed\n');
});

// The two parts on docker stand on the page alone, for this repository has no
// containers. A stand-in for docker writes down each call it gets.
test('the part for Compose stops and removes the containers of this folder, then the images', function () {
    docker_part_insert(0);
    file_write('docker-compose.yaml', 'services:\n  web:\n    image: web\n  db:\n    image: used:1\n#  off:\n#    image: off\n');
    git(['add', 'docker-compose.yaml']);
    commit('compose');
    const before = state('data');
    const result = clean([], docker_make(`
        case "$*" in
            'ps -q '*) printf 'c1\\nc2\\n' ;;
            'ps -aq '*) printf 'c1\\nc2\\nc3\\n' ;;
            rmi*) echo 'used:1 is in use' >&2; exit 1 ;;
        esac
    `));
    const filter = `--filter label=com.docker.compose.project.working_dir=${fs.realpathSync(project_dir)}`;
    assert.equal(result.status, 0, result.stdout);
    assert.deepEqual(docker_calls(), [`ps -q ${filter}`, 'stop c1 c2', `ps -aq ${filter}`, 'rm -f c3', 'rm -f c2', 'rm -f c1', 'rmi web used:1']);
    assert.match(result.stdout, / docker\] used:1 is in use/);
    assert.ok(!fs.existsSync(path.join(project_dir, 'new.txt')));
    assert.equal(state('data'), before);
});

test('the part for docker run removes every tag of the image, and what runs on each', function () {
    docker_part_insert(1);
    const result = clean([], docker_make(`
        case "$*" in
            images*) printf '%s\\n' 'receipt-camera i2' 'localhost/receipt-camera i1' 'receipt-camera i2' 'other/receipt-camera i3' 'receipt-camera-dev i4' 'docker.io/receipt-camera i5' ;;
            *ancestor=i1) printf 'c1\\nc2\\n' ;;
        esac
    `));
    assert.equal(result.status, 0, result.stdout);
    assert.deepEqual(docker_calls(), ['images --format {{.Repository}} {{.ID}}', 'ps -aq --filter ancestor=i1', 'rm -f c1 c2', 'rmi -f i1', 'ps -aq --filter ancestor=i2', 'rmi -f i2', 'ps -aq --filter ancestor=i5', 'rmi -f i5']);
    assert.ok(!fs.existsSync(path.join(project_dir, 'new.txt')));
});

test('with docker switched off, or a container it cannot remove, nothing is deleted', function () {
    const cases = [
        ['echo "is docker running?" >&2; exit 1', / docker\] is docker running\?/],
        ['case $1 in ps) echo c1 ;; images) echo receipt-camera i1 ;; rm) echo "c1 stays" >&2; exit 1 ;; esac', / docker\] c1 stays/],
    ];
    for (const index of [0, 1]) {
        docker_part_insert(index);
        const before = state('.');
        for (const [lines, said] of cases) {
            const result = clean([], docker_make(lines));
            assert.notEqual(result.status, 0, result.stdout);
            assert.match(result.stdout, said);
            assert.equal(state('.'), before);
        }
    }
});

test('on a machine without docker both parts are passed over', function () {
    for (const index of [0, 1]) {
        docker_part_insert(index);
        file_write('new.txt', 'new\n');
        const result = clean([], {PATH: tools_make(['basename', 'dirname', 'find', 'git', 'realpath', 'rm'])});
        assert.equal(result.status, 0, result.stdout + result.stderr);
        assert.ok(!fs.existsSync(path.join(project_dir, 'new.txt')));
    }
});

test('drafts/clean.md shows bin/clean as it is', function () {
    const page = fs.readFileSync(path.join(root_dir, 'drafts/clean.md'), 'utf8');
    const [, block] = page.match(/\n## The script\n[\s\S]*?\n```bash\ncd \$scriptdir\/\.\.\n\n([\s\S]*?)```\n/);
    const script = fs.readFileSync(path.join(root_dir, 'bin/clean'), 'utf8');
    assert.ok(script.includes('\ncd $scriptdir/..\n'));
    assert.ok(script.includes(block), 'the lines of the page are not those of bin/clean');
});

function clean(args, env = {})
{
    return child_process.spawnSync(path.join(project_dir, 'bin/clean'), args, {encoding: 'utf8', env: {...process.env, ...env}});
}

// Puts one of the page's two parts where the page says, and commits it.
function docker_part_insert(index)
{
    const page = fs.readFileSync(path.join(root_dir, 'drafts/clean.md'), 'utf8');
    const [, section] = page.match(/\n## Its containers and images\n([\s\S]*?)\n## /);
    const parts = Array.from(section.matchAll(/```bash\n([\s\S]*?)```/g), v => v[1]);
    assert.equal(parts.length, 2);
    const script = fs.readFileSync(path.join(root_dir, 'bin/clean'), 'utf8');
    const mark = '# As if data/ were put aside';
    assert.equal(script.split(mark).length, 2);
    file_write('bin/clean', script.replace(mark, () => `${parts[index]}\n${mark}`));
    git(['add', 'bin/clean']);
    commit(`docker part ${index}`);
}

// Returns the environment in which `docker` is the given lines of bash.
function docker_make(lines)
{
    const dir = tools_make([]);
    fs.writeFileSync(path.join(dir, 'docker'), `#!/bin/bash\necho "$*" >> "$0.log"\n${lines}\n`, {mode: 0o755});
    return {PATH: `${dir}:${process.env.PATH}`};
}

function docker_calls()
{
    return fs.readFileSync(path.join(tools_dir, 'docker.log'), 'utf8').trim().split('\n');
}

// Returns a folder with links to these programs and to no other.
function tools_make(names)
{
    fs.rmSync(tools_dir, {recursive: true, force: true});
    fs.mkdirSync(tools_dir);
    for (const name of names) {
        const pathname = child_process.execFileSync('bash', ['-c', `command -v ${name}`], {encoding: 'utf8'}).trim();
        fs.symlinkSync(pathname, path.join(tools_dir, name));
    }
    return tools_dir;
}

// Every file and folder below one, with its mode, its time and what is in it;
// not .git, whose index a mere git status writes.
function state(dir)
{
    const lines = [];
    for (const name of fs.readdirSync(path.join(project_dir, dir), {recursive: true}).sort()) {
        const pathname = path.join(project_dir, dir, name);
        const stat = fs.statSync(pathname);
        if (name.split(path.sep)[0] !== '.git') {
            lines.push(`${name} ${stat.mode} ${stat.mtimeMs} ${stat.isFile() ? fs.readFileSync(pathname, 'utf8') : ''}`);
        }
    }
    return lines.join('\n');
}

function file_write(name, text)
{
    fs.mkdirSync(path.dirname(path.join(project_dir, name)), {recursive: true});
    fs.writeFileSync(path.join(project_dir, name), text);
}

function file_read(name)
{
    return fs.readFileSync(path.join(project_dir, name), 'utf8');
}

function commit(title)
{
    git([...AS_USER, 'commit', '-qam', title]);
}

function git(args)
{
    return child_process.execFileSync('git', args, {cwd: project_dir, encoding: 'utf8'});
}
