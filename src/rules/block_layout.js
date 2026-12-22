const is_catch_noop = require('../helpers/is_catch_noop');

function block_layout(context)
{
    const source = context.sourceCode;
    function check_gap(before, after, newline) {
        const same = before.loc.end.line === after.loc.start.line;
        if (same !== newline) {
            return;
        }
        const gap = source.text.slice(before.range[1], after.range[0]);
        context.report({
            loc: after.loc,
            messageId: newline ? 'newline' : 'same',
            fix: /^\s*$/.test(gap) ? function (fixer) {
                const indent = source.lines[after.loc.start.line - 1].match(/^\s*/)[0];
                return fixer.replaceTextRange([before.range[1], after.range[0]], newline ? `\n${indent}` : ' ');
            } : null,
        });
    }
    function check_block(node) {
        // An arrow's {} body is reported by tiny-arrows; laying it out would
        // "fix" it into another arrow that should not exist.
        if (node.parent?.type === 'ArrowFunctionExpression') {
            return;
        }
        // Nor is an empty function given to .catch() laid out: catch-ignore
        // reports it, and `ignore` takes its place.
        if (is_catch_noop(node.parent)) {
            return;
        }
        const open = source.getFirstToken(node);
        const close = source.getLastToken(node);
        const parent = node.parent;
        if (parent && (parent.type !== 'Program') && (parent.type !== 'BlockStatement')) {
            const ancestors = source.getAncestors(parent);
            const top = (parent.type === 'FunctionDeclaration') && !ancestors.some(v => /Function/.test(v.type));
            check_gap(source.getTokenBefore(open), open, top);
        }
        // An empty function expression is a no-op, as `ignore` is: `function () {}`.
        if (is_noop(node)) {
            if (open.range[1] !== close.range[0]) {
                context.report({
                    loc: close.loc,
                    messageId: 'noop',
                    fix: v => v.removeRange([open.range[1], close.range[0]]),
                });
            }
            return;
        }
        if (source.getTokenAfter(open) !== close) {
            check_gap(open, source.getTokenAfter(open), true);
        }
        check_gap(source.getTokenBefore(close), close, true);
    }
    function is_noop(node) {
        const parent = node.parent;
        if ((parent?.type !== 'FunctionExpression') || (node.body.length > 0) || (source.getCommentsInside(node).length > 0)) {
            return false;
        }
        return (parent.parent.type !== 'MethodDefinition') && !parent.parent.method;
    }
    return {
        BlockStatement: check_block,
        SwitchStatement: function (node) {
            const open = source.getTokenAfter(node.discriminant, v => v.value === '{');
            const close = source.getLastToken(node);
            check_gap(source.getTokenBefore(open), open, false);
            if (source.getTokenAfter(open) !== close) {
                check_gap(open, source.getTokenAfter(open), true);
            }
            check_gap(source.getTokenBefore(close), close, true);
        },
        'Program:exit': function () {
            for (const token of source.ast.tokens) {
                if (['else', 'catch', 'finally'].includes(token.value)) {
                    const previous = source.getTokenBefore(token);
                    if (previous?.value === '}') {
                        check_gap(previous, token, true);
                    }
                }
            }
        },
    };
}

module.exports = {
    meta: {
        type: 'layout',
        docs: {codes: ['FMT-02', 'FMT-03', 'FMT-04', 'FMT-08', 'FMT-09', 'FMT-32']},
        fixable: 'whitespace',
        schema: [],
        messages: {newline: 'Start this token on a new line.', same: 'Keep this opening brace on the declaration line.', noop: 'An empty function is a no-op: write its body as {} on one line.'},
    },
    create: block_layout,
};
