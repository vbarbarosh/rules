// FMT-38: inside a block, a comment on the line right under a statement
// gets a blank line above it.
function comment_blank_line(context)
{
    const source = context.sourceCode;
    function check(statement) {
        const comments = source.getCommentsAfter(statement);
        const index = comments.findIndex(v => v.loc.start.line > statement.loc.end.line);
        if (index === -1) {
            return;
        }

        // The line above ends in the statement or in a comment beside it; a
        // comment lined up under that one goes on from it.
        const comment = comments[index];
        const above = comments[index - 1] ?? statement;
        const is_going_on = (above !== statement) && (comment.loc.start.column === above.loc.start.column);
        if ((comment.loc.start.line === above.loc.end.line + 1) && !is_going_on) {
            context.report({loc: comment.loc, messageId: 'blank'});
        }
    }
    return {
        'BlockStatement > .body, StaticBlock > .body, SwitchCase > .consequent': check,
    };
}

module.exports = {
    meta: {
        type: 'layout',
        docs: {codes: ['FMT-38']},
        schema: [],
        messages: {blank: 'Leave a blank line above this comment: it stands right under a statement.'},
    },
    create: comment_blank_line,
};
