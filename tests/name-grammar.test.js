const assert = require('node:assert/strict');
const name_parse = require('../src/helpers/name_parse');
const plugin = require('../src/plugin');
const test = require('node:test');
const {RuleTester} = require('eslint');

RuleTester.describe = test.describe;
RuleTester.it = test.it;

const tester = new RuleTester({languageOptions: {ecmaVersion: 'latest', sourceType: 'module'}});

test('a name is taken apart into its words, its marker and the kind the marker gives', function () {
    const user_by_id = name_parse('user_by_id');
    assert.deepEqual([user_by_id.head, user_by_id.marker, user_by_id.tail], [['user'], '_by_', ['id']]);
    assert.deepEqual([user_by_id.kind, user_by_id.shape, user_by_id.code], ['data', 'a map', 'NAME-03']);
    assert.deepEqual(['items_sorted_by_time', 'users_group_by_role', 'user_from_token', 'clicks_per_visit'].map(v => name_parse(v).marker), ['_sorted_by_', '_group_by_', '_from_', '_per_']);
    assert.deepEqual(['items_sorted_by_time', 'users_index_by_id', 'user_from_token', 'descendants_of_node'].map(v => name_parse(v).kind), ['data', 'function', 'function', 'function']);
    assert.equal(name_parse('fish_grouped_by_tank').invariant, true);
    assert.equal(name_parse('USER_BY_ID').kind, 'data');
    assert.equal(name_parse('items_filter_by_type').marker, null, 'a verb before "by" makes an operation');
    assert.equal(name_parse('userById').marker, null, 'camelCase is a library\'s shape');
    assert.equal(name_parse('by_id').marker, null);
    assert.deepEqual([name_parse('lines_added_by_file_from_diff').marker, name_parse('lines_added_by_file_from_diff').kind], ['_from_', 'function'], 'a conversion\'s result comes before its _from_');
    assert.equal(name_parse('selector_has_one_per_line').kind, null, '"per" in a function\'s phrase');
});

tester.run('name-grammar', plugin.rules['name-grammar'], {
    valid: [
        'const user_by_id = users_index_by_id(users);\nconst user = user_by_id[id];',
        'const user = user_by_id.get(id);',
        'const users_by_role = users_group_by_role(users);',
        'const items_sorted_by_time = items_sort_by_time(items);',
        'for (const item of items_sorted_by_time) {}',
        'const json = tree.to_json();',
        'const json = json_from_tree(tree);',
        'const fish_grouped_by_tank = fish_group_by_tank(fish);',
        'const user = users_find_by_id(users, id);',
        'import user_by_id from \'./user_by_id\';',
        'import user_by_id from \'./user_by_id\';\nuser_by_id(id);',
        'const str_camel_to_snake = require(\'./str_camel_to_snake\');\nconst user_by_id = require(\'./x\').user_by_id;\nuser_by_id(id);',
        'const users = descendants_of(node);',
        'function selector_has_one_per_line(rule) {}',
        'const clicks_per_visit = clicks/visits;',
        'const userById = new Map();\nuserById.get(id);',
    ],
    invalid: [
        {code: 'const user = user_by_id(id);', errors: [{messageId: 'called', data: {name: 'user_by_id', shape: 'a map', code: 'NAME-03', read: 'with brackets, [key], or with .get(key) when it is a Map'}}]},
        {code: 'const user = this.user_by_id(id);', errors: [{messageId: 'called'}]},
        {code: 'const latest = items_sorted_by_time();', errors: [{messageId: 'called', data: {name: 'items_sorted_by_time', shape: 'the same list, reordered', code: 'NAME-05', read: 'as the list it is'}}]},
        {code: 'function user_by_id(id) {}\nuser_by_id(1);', errors: [{messageId: 'function', line: 1, data: {name: 'user_by_id', shape: 'a map', code: 'NAME-03', verb: ', as user_index_by_id()'}}]},
        {code: 'const items_sorted_by_time = function (items) {};', errors: [{messageId: 'function'}]},
        {code: 'const users_indexed_by_id = {};', errors: [{messageId: 'indexed'}]},
        {code: 'function users_indexed_by_id(users) {}', errors: [{messageId: 'indexed'}]},
        {code: 'const users_grouped_by_role = {};', errors: [{messageId: 'grouped', data: {name: 'users_grouped_by_role', fixed: 'users_by_role'}}]},
        {code: 'const id_to_name = {};', errors: [{messageId: 'to', data: {name: 'id_to_name', head: 'id', tail: 'name'}}]},
        {code: 'function names_print(id_to_name) {}', errors: [{messageId: 'to'}]},
    ],
});
