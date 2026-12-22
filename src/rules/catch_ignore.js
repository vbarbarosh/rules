const is_catch_noop = require('../helpers/is_catch_noop');

function catch_ignore(context)
{
    return {
        ':matches(FunctionExpression, ArrowFunctionExpression)': function (node) {
            if (is_catch_noop(node)) {
                context.report({node, messageId: 'ignore'});
            }
        },
    };
}

module.exports = {
    meta: {
        type: 'suggestion',
        docs: {codes: ['FMT-32']},
        schema: [],
        messages: {ignore: 'A failure thrown away on purpose is written .catch(ignore), with ignore of @vbarbarosh/node-helpers/src/ignore.'},
    },
    create: catch_ignore,
};
