const path = require('node:path');

// The rules of a change as Markdown for the one who makes it, an agent
// above all: each group with the files it takes, each rule with its words,
// its example, the checks of the linter that check it and its source.
function format_rules(groups_with_files, files)
{
    const rules_count = groups_with_files.reduce((sum, v) => sum + v.group.rules.length, 0);
    const lines = [
        `# The rules of ${format_files(files)}`,
        '',
        `${rules_count} rules in ${groups_with_files.length} groups, from https://vbarbarosh.github.io/rules/docs/rules.html`,
    ];
    for (const {group, files: group_files} of groups_with_files) {
        lines.push('', `## ${group.tag}: ${group.name}. ${group.note} (${format_files(group_files)})`);
        for (const rule of group.rules) {
            lines.push('', `### ${rule.code} ${rule.name}`);
            if (rule.text) {
                lines.push('', rule.text);
            }
            if (rule.example) {
                lines.push('', ...rule.example.split('\n').map(v => v ? `    ${v}` : ''));
            }
            const checks = rule.checks.map(v => `\`${v}\``).join(', ');
            const source = path.posix.join('docs', rule.source);
            lines.push('', rule.checks.length ? `Checked by ${checks} · ${source}` : `No check: read it · ${source}`);
        }
    }
    return `${lines.join('\n')}\n`;
}

// A few files by name; more, the first three and how many follow.
function format_files(files)
{
    if (files.length <= 4) {
        return files.join(', ');
    }
    return `${files.slice(0, 3).join(', ')} and ${files.length - 3} more`;
}

module.exports = format_rules;
