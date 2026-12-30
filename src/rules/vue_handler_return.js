const function_around = require('../helpers/function_around');
const is_options_method = require('../helpers/is_options_method');

function vue_handler_return(context)
{
    const services = context.sourceCode.parserServices;
    if (!services.defineTemplateBodyVisitor) {
        return {};
    }

    // The template is read after the script: by then every return is here.
    const returns_by_method = new Map();
    const template_visitor = {
        'VAttribute[directive=true][key.name.name="on"]': function (node) {
            for (const name of names_from_v_on(node.value?.expression)) {
                for (const statement of returns_by_method.get(name) || []) {
                    context.report({node: statement, messageId: 'value', data: {name}});
                }

                // Named twice, reported once
                returns_by_method.delete(name);
            }
        },
    };
    const script_visitor = {
        ReturnStatement: function (node) {
            const fn = function_around(node);
            if (!node.argument || !fn || !is_options_method(fn) || fn.parent.computed) {
                return;
            }
            const name = fn.parent.key.name || fn.parent.key.value;
            returns_by_method.set(name, [...(returns_by_method.get(name) || []), node]);
        },
    };
    return services.defineTemplateBodyVisitor(template_visitor, script_visitor);
}

// The methods an expression of v-on hands the event to: `click_save`,
// `click_row(row)`, `v => pick(v)`, `{click: click_save}`,
// `is_open ? close() : open()`.
function names_from_v_on(node)
{
    switch (node?.type) {
    case 'Identifier':
        return [node.name];
    case 'CallExpression':
        return names_from_v_on(node.callee);
    case 'LogicalExpression':
        return names_from_v_on(node.right);
    case 'ConditionalExpression':
        return [...names_from_v_on(node.consequent), ...names_from_v_on(node.alternate)];
    case 'ObjectExpression':
        return node.properties.flatMap(v => names_from_v_on(v.value));
    case 'ArrowFunctionExpression':
    case 'FunctionExpression':
        return names_from_v_on(node.body);
    case 'BlockStatement':
    case 'VOnExpression':
        return node.body.flatMap(v => names_from_v_on(v.expression));
    default:
        return [];
    }
}

module.exports = {
    meta: {
        type: 'problem',
        docs: {codes: ['VUE-27']},
        schema: [],
        messages: {value: 'An event handler returns nothing: {{name}} awaits what it calls, and leaves early by a bare return.'},
    },
    create: vue_handler_return,
};
