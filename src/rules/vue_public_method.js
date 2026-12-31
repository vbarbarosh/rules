const is_options_method = require('../helpers/is_options_method');

// The component's name, two underscores, the method's name
const PUBLIC_NAME_REGEX = /[^_]__/;

// Inside one file: a component names its public method, `card_body__refresh`,
// where it is defined and nowhere else.
function vue_public_method(context)
{
    const services = context.sourceCode.parserServices;
    if (!services.defineTemplateBodyVisitor) {
        return {};
    }

    // A call may stand above `methods`: the names are complete at the end of
    // the script, and the template is read after it.
    const names = new Set();
    const uses = [];
    const provided = new Set();
    const template_visitor = {
        VExpressionContainer: function (node) {
            for (const reference of node.references) {
                use_check(context, names, {node: reference.id, name: reference.id.name});
            }
        },
        'MemberExpression[object.type="ThisExpression"]': function (node) {
            use_check(context, names, {node, name: node.property.name});
        },
    };
    const script_visitor = {
        Property: function (node) {
            const name = node.key.name || node.key.value;
            if (PUBLIC_NAME_REGEX.test(name) && is_options_method(node.value)) {
                names.add(name);
            }
        },
        MemberExpression: function (node) {
            if ((node.object.type === 'ThisExpression') || (node.object.name === '_this')) {
                uses.push({node, name: node.property.name});
            }
        },
        // The method a watcher calls, `uid: 'card_body__refresh'`
        'Property[key.name="watch"] Literal': function (node) {
            uses.push({node, name: node.value});
        },
        // Handed by itself to the components inside, which call it:
        // `provide: function () { return {card_body__refresh: this.card_body__refresh}; }`
        'Property[key.name="provide"] Property > MemberExpression.value': function (node) {
            provided.add(node);
        },
        'Program:exit': function () {
            for (const use of uses.filter(v => !provided.has(v.node))) {
                use_check(context, names, use);
            }
        },
    };
    return services.defineTemplateBodyVisitor(template_visitor, script_visitor);
}

function use_check(context, names, {node, name})
{
    if (names.has(name)) {
        context.report({node, messageId: 'own', data: {name}});
    }
}

module.exports = {
    meta: {
        type: 'problem',
        docs: {codes: ['VUE-26']},
        schema: [],
        messages: {own: 'Only others call {{name}}: what the component needs too is a plain method, and {{name}} calls it.'},
    },
    create: vue_public_method,
};
