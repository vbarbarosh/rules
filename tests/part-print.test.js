const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root_dir = path.join(__dirname, '..');
const part_print_code = part_print_read('bin/templ');

test('every line shows its time and its part, and the time alone closes the part', function () {
    const lines = part_print('added 183 packages\n\nno newline at the end');
    assert.deepEqual(lines, ['[time npm] added 183 packages', '[time npm] ', '[time npm] no newline at the end', '[time]']);
});

// apt needs the return at the end of a line: it sets the terminal so that a
// line without one starts where the line above it ended.
test('a line drawn over itself shows its last state, after the time', function () {
    const lines = part_print('10%\r50%\r100%\n50%\rdone\r\nplain\r\n');
    assert.deepEqual(lines, ['[time npm] 100%', '[time npm] done\r', '[time npm] plain\r', '[time]']);
});

test('every script has the part_print of bin/templ', function () {
    for (const file of ['bin/clean', 'bin/configure', 'bin/test', 'packaging/packaging.md']) {
        assert.equal(part_print_read(file), part_print_code, file);
    }
});

function part_print(input)
{
    const stdout = child_process.execFileSync('bash', ['-c', `${part_print_code}\npart_print npm`], {input, encoding: 'utf8'});
    return stdout.replace(/^\[\d\d:\d\d/gm, '[time').split('\n').slice(0, -1);
}

function part_print_read(file)
{
    const text = fs.readFileSync(path.join(root_dir, file), 'utf8');
    const [, indent, code] = text.match(/^( *)(function part_print\n[\s\S]*?\n) *\}$/m);
    return `${code}}`.replaceAll(`\n${indent}`, '\n');
}
