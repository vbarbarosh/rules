const codes_by_check = require('../codes_by_check');
const fs = require('node:fs');
const path = require('node:path');
const plugin = require('../plugin');

// docs/rules.jsonld, written by bin/build, read back as its groups, each
// holding its rules; a rule names the checks of the preset that check it,
// the plugin's own by their meta.docs.codes, the others by codes_by_check.
function rules_graph_read()
{
    const nodes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'rules.jsonld'), 'utf8'))['@graph'];
    const codes_by_preset_check = {...codes_by_check};
    for (const [id, rule] of Object.entries(plugin.rules)) {
        codes_by_preset_check[`rules/${id}`] = rule.meta.docs.codes;
    }
    const checks_by_code = {};
    for (const [check, codes] of Object.entries(codes_by_preset_check)) {
        for (const code of codes) {
            checks_by_code[code] = [...(checks_by_code[code] ?? []), check];
        }
    }
    const group_by_id = {};
    const groups = [];
    for (const node of nodes.filter(v => v['@type'] === 'Group')) {
        const group = {tag: node.tag, name: node.name, note: node.note, files: node.files, rules: []};
        group_by_id[node['@id']] = group;
        groups.push(group);
    }
    const rules = [];
    for (const node of nodes.filter(v => v['@type'] === 'Rule')) {
        const group = group_by_id[node.group];
        const rule = {code: node.code, name: node.name, text: node.text, example: node.example ?? '', source: node.source, group, checks: checks_by_code[node.code] ?? []};
        group.rules.push(rule);
        rules.push(rule);
    }
    return {groups, rules, codes_by_check: codes_by_preset_check};
}

module.exports = rules_graph_read;
