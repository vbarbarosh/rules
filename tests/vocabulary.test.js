const assert = require('node:assert/strict');
const plugin = require('../src/plugin');
const test = require('node:test');
const vocabulary_read = require('../src/helpers/vocabulary_read');
const vue_parser = require('vue-eslint-parser');
const {RuleTester} = require('eslint');

RuleTester.describe = test.describe;
RuleTester.it = test.it;

const tester = new RuleTester({languageOptions: {ecmaVersion: 'latest', sourceType: 'module'}});
const vue_tester = new RuleTester({languageOptions: {parser: vue_parser, ecmaVersion: 'latest', sourceType: 'module'}});

test('the check reads its words from glossaries/vocabulary.md, each with its rules', function () {
    const vocabulary = vocabulary_read();
    assert.deepEqual(vocabulary.function_words.map(v => v.term), ['process', 'handle', 'util']);
    assert.deepEqual(vocabulary.names.map(v => v.term), ['err', 'ex', 't0']);
    assert.deepEqual(vocabulary.pairs.map(v => v.words), [['begin', 'finish'], ['start', 'end'], ['create', 'remove'], ['open', 'shut']]);
    assert.deepEqual(vocabulary.names[0].codes, ['VAR-06', 'VAR-07']);
    assert.equal(vocabulary.names[2].definition, 'time0, the start of a measurement');
});

tester.run('vocabulary', plugin.rules.vocabulary, {
    valid: [
        'function items_sort_by_time(items) {}',
        'function click_save() {}',
        'const util = require(\'node:util\');',
        'const err = require(\'./err\');\nconst open = require(\'open\');\nconst shut = require(\'./x\').shut;',
        'import process from \'node:process\';',
        'process.exit(1);',
        'items.map(v => v.handle);',
        'const handle = open_file(path);',
        'const process_count = 3;',
        'promise.catch(function (err) {});',
        'server.on(\'error\', function (err) {});',
        'try {} catch (err) {}',
        'const time0 = Date.now();',
        'const error = null;',
        'const stderr = \'\';',
        'const begin = 1;\nconst end = 2;',
        'const start = 1;\nconst finish = 2;',
        'const range_begin = 1;\nfunction f() { const range_finish = 2; }',
        'const begin_time = 1;\nconst finish_line = 2;',
        'function create_user() {}\nfunction destroy_user() {}',
        'for (let i = 0, end = items.length; i < end; ++i) {}\nconst start = 0;',
    ],
    invalid: [
        {code: 'function process(items) {}', errors: [{messageId: 'function_word', data: {name: 'process', word: 'process', codes: 'NAME-17', definition: 'a generic word: a function\'s name starts with its domain, items_sort_by_time()'}}]},
        {code: 'function process_items(items) {}', errors: [{messageId: 'function_word'}]},
        {code: 'const handleClick = function () {};', errors: [{messageId: 'function_word'}]},
        {code: 'const util_format = v => v;', errors: [{messageId: 'function_word'}]},
        {code: 'function _handle() {}', errors: [{messageId: 'function_word'}]},
        {code: 'const err = \'\';', errors: [{messageId: 'name', data: {name: 'err', codes: 'VAR-06, VAR-07', definition: 'error for an error, e in an arrow (VAR-06); stderr for what a process writes'}}]},
        {code: 'fs.readFile(file, function (err, text) {});', errors: [{messageId: 'name'}]},
        {code: 'function report(ex) {}', errors: [{messageId: 'name'}]},
        {code: 'const t0 = Date.now();', errors: [{messageId: 'name'}]},
        {code: 'const begin = 1;\nconst finish = 2;', errors: [{messageId: 'pair', line: 2, data: {name: 'finish', other: 'begin', pair: 'begin/finish', codes: 'CORE-04', definition: 'begin/end or start/finish'}}]},
        {code: 'function f(range_start, range_end) {}', errors: [{messageId: 'pair', data: {name: 'range_end', other: 'range_start', pair: 'start/end', codes: 'CORE-04', definition: 'start/finish or begin/end'}}]},
        {code: 'function user_create() {}\nfunction user_remove() {}', errors: [{messageId: 'pair'}]},
        {code: 'const shutFile = 1;\nconst openFile = 2;', errors: [{messageId: 'pair', line: 2}]},
    ],
});

vue_tester.run('vocabulary in a component', plugin.rules.vocabulary, {
    valid: [
        '<template><div /></template>\n<script>\nfunction click_save() {}\n</script>',
    ],
    invalid: [
        {code: '<template><div /></template>\n<script>\nfunction handle_save() {}\n</script>', errors: [{messageId: 'function_word'}]},
    ],
});
