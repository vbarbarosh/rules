const is_error_callback = require('../helpers/is_error_callback');
const vocabulary_read = require('../helpers/vocabulary_read');

const VOCABULARY = vocabulary_read();

// Every name a file declares, held to glossaries/vocabulary.md: a
// function's name never starts with a word not used, a variable or a
// parameter is never one, and two names of one scope never make a pair not
// used. Error parameters and catch bindings are error-name's; an import
// keeps its library's name.
function vocabulary(context)
{
    return {
        'Program:exit': function () {
            for (const scope of context.sourceCode.scopeManager.scopes) {
                scope_check(context, scope);
            }
        },
    };
}

function scope_check(context, scope)
{
    const names = [];
    for (const variable of scope.variables) {
        const def = variable.defs[0];
        if (!def || (def.type === 'ImportBinding') || (def.type === 'ImplicitGlobalVariable') || is_require_def(def)) {
            continue;
        }
        const name = {text: variable.name, words: words_from_name(variable.name), node: def.name};
        names.push(name);
        if (is_function_def(def)) {
            const term = VOCABULARY.function_words.find(v => v.words[0] === name.words[0]);
            if (term) {
                context.report({node: def.name, messageId: 'function_word', data: {name: name.text, word: term.term, codes: term.codes.join(', '), definition: term.definition}});
            }
        }
        else if ((def.type === 'Variable') || ((def.type === 'Parameter') && !is_error_callback(def.node))) {
            const term = VOCABULARY.names.find(v => v.term === name.text);
            if (term) {
                context.report({node: def.name, messageId: 'name', data: {name: name.text, codes: term.codes.join(', '), definition: term.definition}});
            }
        }
    }
    names.sort((a, b) => a.node.range[0] - b.node.range[0]);
    for (const [index, name] of names.entries()) {
        for (const other of names.slice(0, index)) {
            const term = pair_term_of(name.words, other.words);
            if (term) {
                context.report({node: name.node, messageId: 'pair', data: {name: name.text, other: other.text, pair: term.term, codes: term.codes.join(', '), definition: term.definition}});
            }
        }
    }
}

// A function's name: a declaration's, or a variable's that holds one.
function is_function_def(def)
{
    if (def.type === 'FunctionName') {
        return true;
    }
    const init = (def.type === 'Variable') ? def.node.init : null;
    return Boolean(init) && ['FunctionExpression', 'ArrowFunctionExpression'].includes(init.type);
}

// const util = require('node:util'), or require('x').member: an import,
// named as its module is.
function is_require_def(def)
{
    let init = (def.type === 'Variable') ? def.node.init : null;
    while (init && (init.type === 'MemberExpression')) {
        init = init.object;
    }
    return Boolean(init) && (init.type === 'CallExpression') && (init.callee.type === 'Identifier') && (init.callee.name === 'require');
}

// The pair not used two names make: the same words but one, that one
// the pair's two words, in either order.
function pair_term_of(words, other_words)
{
    if (words.length !== other_words.length) {
        return null;
    }
    const positions = [];
    for (let i = 0, end = words.length; i < end; ++i) {
        if (words[i] !== other_words[i]) {
            positions.push(i);
        }
    }
    if (positions.length !== 1) {
        return null;
    }
    const pair = [other_words[positions[0]], words[positions[0]]];
    return VOCABULARY.pairs.find(v => v.words.includes(pair[0]) && v.words.includes(pair[1])) ?? null;
}

// time0, items_sort_by_time, handleClick: the words of a name, lower
// case, its leading and trailing marks left out.
function words_from_name(name)
{
    return name.replace(/^[_$]+|[_$]+$/g, '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[_$]+/).filter(v => v);
}

module.exports = {
    meta: {
        type: 'suggestion',
        docs: {codes: ['CORE-04', 'NAME-17', 'VAR-06', 'VAR-07', 'VAR-15']},
        schema: [],
        messages: {
            function_word: '"{{name}}" starts with "{{word}}", a word not used ({{codes}}): {{definition}}.',
            name: '"{{name}}" is a name not used ({{codes}}): {{definition}}.',
            pair: '"{{name}}" pairs with "{{other}}" as {{pair}}, a pair not used ({{codes}}): {{definition}}.',
        },
    },
    create: vocabulary,
};
