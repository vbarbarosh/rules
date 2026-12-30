function operator_spacing(context)
{
    const source = context.sourceCode;
    const services = source.parserServices;

    // The tokens are the script's, or those of a Vue component's template.
    function check(node, tokens) {
        const tight = ['*', '/', '**'].includes(node.operator);
        const token = tokens.getTokenAfter(node.left, v => v.value === node.operator);
        const before = tokens.getTokenBefore(token);
        const after = tokens.getTokenAfter(token);
        if (tokens.commentsExistBetween(before, after)) {
            return;
        }
        const gaps = [];
        for (const pair of [[before, token], [token, after]]) {
            const [left, right] = pair;
            const gap = source.text.slice(left.range[1], right.range[0]);
            // A slash touching a regular expression would start a line comment.
            if ((left.value === '/') && source.getText(right).startsWith('/')) {
                continue;
            }
            if (/\S/.test(gap) || /[\r\n]/.test(gap)) {
                continue;
            }
            if (gap !== (tight ? '' : ' ')) {
                gaps.push([left.range[1], right.range[0]]);
            }
        }
        // One problem per operator, however many of its sides are wrong.
        if (gaps.length > 0) {
            context.report({
                loc: token.loc,
                messageId: tight ? 'tight' : 'space',
                fix: function (fixer) {
                    return gaps.map(v => fixer.replaceTextRange(v, tight ? '' : ' '));
                },
            });
        }
    }
    const script_visitor = visitor_from_tokens(source);
    if (!services.defineTemplateBodyVisitor) {
        return script_visitor;
    }
    return services.defineTemplateBodyVisitor(visitor_from_tokens(services.getTemplateBodyTokenStore()), script_visitor);

    function visitor_from_tokens(tokens) {
        return {
            BinaryExpression: v => check(v, tokens),
            LogicalExpression: v => check(v, tokens),
            AssignmentExpression: v => check(v, tokens),
        };
    }
}

module.exports = {
    meta: {
        type: 'layout',
        docs: {codes: ['LINT-01']},
        fixable: 'whitespace',
        schema: [],
        messages: {tight: 'Write *, / and ** without surrounding spaces.', space: 'Use one space around this operator.'},
    },
    create: operator_spacing,
};
