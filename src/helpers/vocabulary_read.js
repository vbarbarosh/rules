const fs = require('node:fs');
const path = require('node:path');

// glossaries/vocabulary.md, the words a name is not made of, as the
// vocabulary check reads them: a function's first words, whole names and
// pairs, each with what replaces it and the codes of its rules.
function vocabulary_read()
{
    const markdown = fs.readFileSync(path.join(__dirname, '..', '..', 'glossaries', 'vocabulary.md'), 'utf8');
    const terms_by_group = {NOFN: [], NONAME: [], NOPAIR: []};
    let terms = null;
    for (const line of markdown.split('\n')) {
        const group = line.match(/^\*\*.+\*\* \(([A-Z]+)\)$/);
        const item = line.match(/^- (\S+) – (.+)$/);
        if (group) {
            terms = terms_by_group[group[1]] ?? null;
        }
        else if (terms && item) {
            const codes = item[2].match(/\b[A-Z]+-\d+\b/g);
            const definition = item[2].replace(/\s*\([A-Z]+-\d+(?:, [A-Z]+-\d+)*\)$/, '').replace(/`/g, '');
            terms.push({words: item[1].split('/'), term: item[1], definition, codes});
        }
    }
    return {function_words: terms_by_group.NOFN, names: terms_by_group.NONAME, pairs: terms_by_group.NOPAIR};
}

module.exports = vocabulary_read;
