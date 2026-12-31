const assert = require('node:assert/strict');
const child_process = require('node:child_process');
const codes_by_check = require('../src/codes_by_check');
const fs = require('node:fs');
const is_glob_match = require('../src/helpers/is_glob_match');
const make_rules_config = require('../src/make_rules_config');
const path = require('node:path');
const plugin = require('../src/plugin');
const rules_graph_read = require('../src/helpers/rules_graph_read');
const test = require('node:test');

const root_dir = path.join(__dirname, '..');

test('the graph holds every rule of the four indexes, each linked to its group', function () {
    const graph = JSON.parse(fs.readFileSync(path.join(root_dir, 'docs/rules.jsonld'), 'utf8'));
    const nodes = graph['@graph'];
    const group_ids = new Set(nodes.filter(v => v['@type'] === 'Group').map(v => v['@id']));
    const rules = nodes.filter(v => v['@type'] === 'Rule');
    const rows = ['rules', 'animations', 'system', 'errors'].flatMap(v => fs.readFileSync(path.join(root_dir, `docs/${v}.md`), 'utf8').match(/^\| [A-Z]+-\d+ \|/gm));
    assert.equal(rules.length, rows.length);
    for (const rule of rules) {
        assert.ok(group_ids.has(rule.group), `${rule.code}: ${rule.group}`);
        assert.ok(fs.existsSync(path.join(root_dir, 'docs', rule.source)), `${rule.code}: ${rule.source}`);
    }
    const css_12 = rules.find(v => v.code === 'CSS-12');
    assert.equal(css_12['@id'], 'rules.html#CSS-12');
    assert.equal(css_12.source, '../drafts/css_classes.md');
    assert.match(css_12.example, /^\.docs th,$/m);
    assert.equal(rules.find(v => v.code === 'CORE-03').example, '{value: <internal>, label: <display>}');

    // the sample of a rule about a blank line has the blank line, and none before or after it
    const fmt_38 = rules.find(v => v.code === 'FMT-38');
    assert.match(fmt_38.example, /✓ one thought, together\n\/\/ It opens one action alone,/);
    assert.match(fmt_38.example, /^session\.code_action = action;\n\n\/\/ Last: /m);
    assert.ok(rules.every(v => !/^\n|\n$|\n{3}/.test(v.example ?? '')));
});

test('every group of the rules and of the animations names the files it takes', function () {
    const graph = rules_graph_read();
    for (const group of graph.groups.filter(v => !['HIST', 'CMD'].includes(v.tag))) {
        assert.ok(group.files.length > 0, group.tag);
    }
    assert.deepEqual(graph.groups.find(v => v.tag === 'GIT').files, ['COMMIT_EDITMSG']);
});

test('every check of the preset names the codes it checks, and each code is a rule', function () {
    const codes = new Set(rules_graph_read().rules.map(v => v.code));
    const config = make_rules_config();
    const enabled = new Set(config.flatMap(v => Object.entries(v.rules ?? {})).filter(v => v[1] !== 'off').map(v => v[0]));
    for (const id of enabled) {
        const rule_codes = id.startsWith('rules/') ? plugin.rules[id.slice(6)].meta.docs.codes : codes_by_check[id];
        assert.ok(rule_codes && (rule_codes.length > 0), `${id} names no code`);
        for (const code of rule_codes) {
            assert.ok(codes.has(code), `${id}: ${code} is no rule`);
        }
    }
    for (const id of Object.keys(codes_by_check)) {
        assert.ok(enabled.has(id), `${id} is not in the preset`);
    }
});

test('a For pattern with no slash takes the file anywhere, one with a slash from the root', function () {
    assert.ok(is_glob_match('*.vue', 'src/components/a.vue'));
    assert.ok(is_glob_match('COMMIT_EDITMSG', '.git/COMMIT_EDITMSG'));
    assert.ok(is_glob_match('bin/*', 'bin/build'));
    assert.ok(!is_glob_match('bin/*', 'src/bin/build'));
    assert.ok(!is_glob_match('bin/*', 'bin/a/b'));
    assert.ok(is_glob_match('dist/**', 'dist/a/b.js'));
    assert.ok(!is_glob_match('*.js', 'a.json'));
    assert.ok(!is_glob_match('.env.example', 'a.envxexample'));
});

test('rules-for gives a style file its groups, each rule with its check', function () {
    const result = rules_for(['src/a.scss']);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual([...result.stdout.matchAll(/^## ([A-Z]+):/gm)].map(v => v[1]), ['CORE', 'CSS', 'UI', 'LINT', 'ANIM']);
    assert.match(result.stdout, /^### CSS-12 One selector per line\n[\s\S]*?^Checked by `rules\/style-rule-format` · drafts\/css_classes\.md$/m);
    assert.match(result.stdout, /^### CSS-11 A header aligns like its column\n[\s\S]*?^No check: read it · /m);
    assert.doesNotMatch(result.stdout, /^## (NAME|GIT|VUE):/m);
});

test('rules-for gives a commit message the six GIT rules alone', function () {
    const result = rules_for(['.git/COMMIT_EDITMSG']);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual([...result.stdout.matchAll(/^### ([A-Z]+-\d+)/gm)].map(v => v[1]), ['GIT-01', 'GIT-02', 'GIT-03', 'GIT-04', 'GIT-05', 'GIT-06']);
});

test('rules-for lists the rules no check checks, and refuses a file no group takes', function () {
    const unchecked = rules_for(['--unchecked']);
    assert.equal(unchecked.status, 0, unchecked.stderr);
    assert.match(unchecked.stdout, /^- CSS-11 /m);
    assert.doesNotMatch(unchecked.stdout, /^- CSS-12 /m);
    const none = rules_for(['notes.txt']);
    assert.equal(none.status, 1);
    assert.match(none.stderr, /no group takes notes\.txt/);
    assert.equal(rules_for([]).status, 1);
});

function rules_for(args)
{
    return child_process.spawnSync(path.join(root_dir, 'bin/rules-for'), args, {cwd: root_dir, encoding: 'utf8'});
}
