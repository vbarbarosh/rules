// The naming grammar as a model (NAME-02 to NAME-14): a snake_case name
// taken apart into the words before its marker, the marker and the words
// after it, and the kind the marker gives: data or a function, and the
// shape of the data. A name with no marker, or in camelCase, a library's
// shape, has no kind here.
const MARKERS = {
    by: {kind: 'data', shape: 'a map', code: 'NAME-03', read: 'with brackets, [key], or with .get(key) when it is a Map', verb: 'index_by'},
    sorted_by: {kind: 'data', shape: 'the same list, reordered', code: 'NAME-05', read: 'as the list it is', verb: 'sort_by'},
    grouped_by: {kind: 'data', shape: 'a map of lists', code: 'NAME-13', read: 'with brackets, [key]', verb: 'group_by'},
    indexed_by: {kind: null, shape: null, code: 'NAME-12', read: null, verb: null},
    // a rate, clicks_per_visit, or a phrase of a function's name,
    // selector_has_one_per_line: no kind of its own
    per: {kind: null, shape: 'a rate', code: 'NAME-06', read: null, verb: null},
    group_by: {kind: 'function', shape: null, code: 'NAME-07', read: null, verb: null},
    sort_by: {kind: 'function', shape: null, code: 'NAME-07', read: null, verb: null},
    index_by: {kind: 'function', shape: null, code: 'NAME-07', read: null, verb: null},
    from: {kind: 'function', shape: null, code: 'NAME-08', read: null, verb: null},
    of: {kind: 'function', shape: null, code: 'NAME-14', read: null, verb: null},
    to: {kind: 'function', shape: null, code: 'NAME-10', read: null, verb: null},
};
// A verb before "by" makes the name an operation, not a bare "by"
const VERBS_BEFORE_BY = ['chunk', 'count', 'divide', 'fetch', 'filter', 'find', 'get', 'join', 'list', 'load', 'match', 'merge', 'multiply', 'order', 'partition', 'pick', 'query', 'rank', 'read', 'replace', 'round', 'scale', 'search', 'select', 'split', 'sum'];
// Plurals that cannot state cardinality by their form (NAME-13)
const INVARIANT_PLURALS = ['aircraft', 'data', 'deer', 'fish', 'offspring', 'series', 'sheep', 'species'];

function name_parse(name)
{
    const bare = name.replace(/^[_$]+|[_$]+$/g, '');
    const words = bare.toLowerCase().split('_');
    const is_one_case = (bare === bare.toLowerCase()) || (bare === bare.toUpperCase());
    const found = (is_one_case && (words.length >= 3) && words.every(v => v)) ? marker_find(words) : null;
    if (!found) {
        return {name, words, head: [], marker: null, tail: [], kind: null, shape: null, code: null, read: null, verb: null, invariant: false};
    }
    const grammar = MARKERS[found.marker];
    const invariant = INVARIANT_PLURALS.includes(found.head.at(-1));
    return {name, words, head: found.head, marker: `_${found.marker}_`, tail: found.tail, kind: grammar.kind, shape: grammar.shape, code: grammar.code, read: grammar.read, verb: grammar.verb, invariant};
}

// The marker with words before it and after it: a function's, _from_,
// _of_ or _to_, first, as what comes before it is its result
// (lines_added_by_file_from_diff); then _by_ and its kin, then _per_.
function marker_find(words)
{
    for (const markers of [['from', 'of', 'to'], ['by'], ['per']]) {
        for (let i = 1, end = words.length - 1; i < end; ++i) {
            const marker = markers.includes(words[i]) ? marker_at(words, i) : null;
            const head = marker ? words.slice(0, i - marker.split('_').length + 1) : [];
            if (head.length > 0) {
                return {marker, head, tail: words.slice(i + 1)};
            }
        }
    }
    return null;
}

// The marker that ends at the word i: "by" with the participle or the verb
// before it, or a marker word alone.
function marker_at(words, i)
{
    const word = words[i];
    if (word !== 'by') {
        return word;
    }
    const before = words[i - 1];
    if (['sorted', 'grouped', 'indexed', 'group', 'sort', 'index'].includes(before)) {
        return `${before}_by`;
    }
    return VERBS_BEFORE_BY.includes(before) ? null : 'by';
}

module.exports = name_parse;
