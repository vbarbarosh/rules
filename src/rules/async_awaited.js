const function_around = require('../helpers/function_around');
const property_find_by_name = require('../helpers/property_find_by_name');

// Inside one file: a call on a line of its own, of a function or a
// component's method written there as `async`, or forEach given one.
function async_awaited(context)
{
    const source = context.sourceCode;
    return {
        ExpressionStatement: function (node) {
            const call = (node.expression.type === 'ChainExpression') ? node.expression.expression : node.expression;

            // At the module's level there is no function to make async.
            if ((call.type !== 'CallExpression') || !function_around(node)) {
                return;
            }
            const given = callee_given_to_for_each(call);
            const callee = given || call.callee;
            const called = (callee.type === 'Identifier') ? value_of_identifier(source, callee) : method_of_component(source, callee);
            if (called && called.async && !called.generator) {
                context.report({node, messageId: given ? 'for_each' : 'await', data: {name: source.getText(callee)}});
            }
        },
    };
}

// What forEach calls for each item, `save` in items.forEach(save) and in
// items.forEach(v => save(v)); undefined in any other call.
function callee_given_to_for_each(call)
{
    const callback = (call.callee.property?.name === 'forEach') ? call.arguments[0] : undefined;
    return (callback?.type === 'ArrowFunctionExpression') ? callback.body.callee : callback;
}

// The function declared with this name, or the value of the const.
function value_of_identifier(source, identifier)
{
    let scope = source.getScope(identifier);
    while (scope && !scope.set.has(identifier.name)) {
        scope = scope.upper;
    }
    const definition = scope ? scope.set.get(identifier.name).defs.at(-1) : null;
    if (definition?.type === 'FunctionName') {
        return definition.node;
    }
    if ((definition?.type === 'Variable') && (definition.parent.kind === 'const') && (definition.node.id.type === 'Identifier')) {
        return definition.node.init;
    }
    return null;
}

// The method that `this.name` calls, or `_this.name` after `const _this = this`.
function method_of_component(source, callee)
{
    if ((callee.type !== 'MemberExpression') || callee.computed) {
        return null;
    }
    const object = (callee.object.type === 'Identifier') ? value_of_identifier(source, callee.object) : callee.object;
    if (object?.type !== 'ThisExpression') {
        return null;
    }
    let fn = function_around(object);
    while (fn?.type === 'ArrowFunctionExpression') {
        fn = function_around(fn);
    }

    // Up from a method, a hook or a watcher to the component; an object made
    // inside a method has a `this` of its own. A step higher at once: a call
    // may make the method, `search: debounce(function () { ... })`.
    for (let node = fn?.parent.parent; ['Property', 'ObjectExpression'].includes(node?.type); node = node.parent) {
        const methods = (node.type === 'ObjectExpression') ? property_find_by_name(node, 'methods') : null;
        if (methods?.value.type === 'ObjectExpression') {
            const method = property_find_by_name(methods.value, callee.property.name);
            return method ? method.value : null;
        }
    }
    return null;
}

module.exports = {
    meta: {
        type: 'problem',
        docs: {codes: ['FLOW-17']},
        schema: [],
        messages: {
            await: 'An async call is awaited, await {{name}}(...), and the function around it is async.',
            for_each: 'forEach awaits nothing: use for...of with await {{name}}(...), and make the function around it async.',
        },
    },
    create: async_awaited,
};
