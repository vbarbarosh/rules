const name_parse = require('../helpers/name_parse');

// The naming grammar checked on every name a file declares or calls, as
// name_parse takes it apart: a data name is never called, nor given to a
// function; _indexed_by_ does not exist; _grouped_by_ is for invariant
// plurals; _to_ is no part of a data name. An import keeps its module's
// name.
function name_grammar(context)
{
    return {
        'Program:exit': function () {
            for (const scope of context.sourceCode.scopeManager.scopes) {
                for (const variable of scope.variables) {
                    variable_check(context, variable);
                }
            }
        },
        CallExpression: function (node) {
            call_check(context, node);
        },
    };
}

function variable_check(context, variable)
{
    const def = variable.defs[0];
    if (!def || is_import_def(def) || (def.type === 'ImplicitGlobalVariable')) {
        return;
    }
    const name = name_parse(variable.name);
    const head = name.head.join('_');
    const tail = name.tail.join('_');
    if (name.marker === '_indexed_by_') {
        context.report({node: def.name, messageId: 'indexed', data: {name: variable.name}});
    }
    else if (is_function_def(def) && (name.kind === 'data')) {
        const verb = name.verb ? `, as ${head}_${name.verb}_${tail}()` : '';
        context.report({node: def.name, messageId: 'function', data: {name: variable.name, shape: name.shape, code: name.code, verb}});
    }
    else if (is_function_def(def)) {
        return;
    }
    else if ((name.marker === '_grouped_by_') && !name.invariant) {
        context.report({node: def.name, messageId: 'grouped', data: {name: variable.name, fixed: `${head}_by_${tail}`}});
    }
    else if (name.marker === '_to_') {
        context.report({node: def.name, messageId: 'to', data: {name: variable.name, head, tail}});
    }
}

// A call of a name that is data: a function the file declares is reported
// where it is declared; an import keeps its module's name.
function call_check(context, node)
{
    const callee = node.callee;
    const identifier = (callee.type === 'MemberExpression') && !callee.computed ? callee.property : callee;
    if (identifier.type !== 'Identifier') {
        return;
    }
    const name = name_parse(identifier.name);
    if (name.kind !== 'data') {
        return;
    }
    const variable = (callee.type === 'Identifier') ? variable_of(context.sourceCode.getScope(node), identifier.name) : null;
    const def = variable ? variable.defs[0] : null;
    if (def && (is_function_def(def) || is_import_def(def))) {
        return;
    }
    context.report({node: identifier, messageId: 'called', data: {name: identifier.name, shape: name.shape, code: name.code, read: name.read}});
}

function variable_of(scope, name)
{
    for (let current = scope; current; current = current.upper) {
        const variable = current.set.get(name);
        if (variable) {
            return variable;
        }
    }
    return null;
}

// import x from 'x', const x = require('x'), or require('x').member: named
// as its module is.
function is_import_def(def)
{
    let init = (def.type === 'Variable') ? def.node.init : null;
    while (init && (init.type === 'MemberExpression')) {
        init = init.object;
    }
    const is_require = Boolean(init) && (init.type === 'CallExpression') && (init.callee.type === 'Identifier') && (init.callee.name === 'require');
    return (def.type === 'ImportBinding') || is_require;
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

module.exports = {
    meta: {
        type: 'suggestion',
        docs: {codes: ['NAME-02', 'NAME-03', 'NAME-05', 'NAME-11', 'NAME-12', 'NAME-13']},
        schema: [],
        messages: {
            called: '"{{name}}" is data, {{shape}} ({{code}}): read it {{read}}, never call it.',
            function: '"{{name}}" names data, {{shape}}, never a function ({{code}}); a function\'s name says its verb{{verb}}.',
            indexed: '"{{name}}": "_indexed_by_" does not exist (NAME-12); a bare "_by_" names that shape, its first word singular for one value a key (NAME-04).',
            grouped: '"{{name}}": "_grouped_by_" is for an invariant plural alone, fish or data (NAME-13); the plural says it: {{fixed}}.',
            to: '"{{name}}" holds data, and "_to_" is no part of a data name (NAME-11): a map from {{head}} to {{tail}} is {{tail}}_by_{{head}}.',
        },
    },
    create: name_grammar,
};
