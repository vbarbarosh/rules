function imports_sorted(context)
{
    const source = context.sourceCode;
    return {
        Program: function (node) {
            let previous = null;
            let closed = false;
            for (const statement of node.body) {
                if (!statement_is_import(statement)) {
                    closed = true;
                    continue;
                }
                if (closed) {
                    context.report({node: statement, messageId: 'first'});
                }
                if (statement.loc.start.line !== statement.loc.end.line) {
                    context.report({node: statement, messageId: 'single'});
                }
                if (source.getAllComments().some(v => (v.loc.start.line <= statement.loc.end.line) && (v.loc.end.line >= statement.loc.start.line))) {
                    context.report({node: statement, messageId: 'comments'});
                }
                if (previous) {
                    // Up to three blocks, in this order: side-effect imports,
                    // in the order they run; the sorted default imports; and,
                    // optionally set apart, the sorted named imports
                    // ({foo, bar}). One blank line may separate the blocks.
                    const kind = kind_of_statement(statement);
                    const kind_previous = kind_of_statement(previous);
                    const boundary = kind_previous < kind;
                    if (kind < kind_previous) {
                        context.report({node: statement, messageId: (kind === 0) ? 'anonymous' : 'destructured'});
                    }
                    const gap = statement.loc.start.line - previous.loc.end.line;
                    if ((gap !== 1) && !(boundary && (gap === 2))) {
                        context.report({node: statement, messageId: 'contiguous'});
                    }
                    const before = Buffer.from(source.lines[previous.loc.start.line - 1]);
                    const after = Buffer.from(source.lines[statement.loc.start.line - 1]);
                    if ((kind > 0) && (kind === kind_previous) && (Buffer.compare(before, after) > 0)) {
                        context.report({node: statement, messageId: 'order'});
                    }
                    const comments = source.getCommentsAfter(previous);
                    if (comments.some(v => (v.loc.start.line > previous.loc.end.line) && (v.range[0] < statement.range[0]))) {
                        context.report({node: statement, messageId: 'comments'});
                    }
                }
                previous = statement;
            }
        },
    };
}

function statement_is_import(node)
{
    if (node.type === 'ImportDeclaration') {
        return true;
    }
    if (node.type === 'ExpressionStatement') {
        return expression_is_require(node.expression);
    }
    return (node.type === 'VariableDeclaration') && node.declarations.every(v => expression_is_require(v.init));
}

// 0: import './x'; or require('x'); — nothing is bound.
// 1: import x from 'x'; or const x = require('x');
// 2: import {a, b} from 'x'; or const {a, b} = require('x');
function kind_of_statement(node)
{
    if (node.type === 'ImportDeclaration') {
        if (node.specifiers.length === 0) {
            return 0;
        }
        return node.specifiers.every(v => v.type === 'ImportSpecifier') ? 2 : 1;
    }
    if (node.type === 'ExpressionStatement') {
        return 0;
    }
    return node.declarations.every(v => v.id.type === 'ObjectPattern') ? 2 : 1;
}

function expression_is_require(node)
{
    if (node?.type === 'MemberExpression') {
        return expression_is_require(node.object);
    }
    return (node?.type === 'CallExpression') && (node.callee.type === 'Identifier')
        && (node.callee.name === 'require') && (node.arguments.length === 1)
        && (node.arguments[0].type === 'Literal') && (typeof node.arguments[0].value === 'string');
}

module.exports = {
    meta: {
        type: 'layout',
        docs: {codes: ['FILE-08', 'FILE-09', 'FILE-10', 'FILE-11', 'LINT-06']},
        schema: [],
        messages: {
            first: 'Imports and requires must be the first statements in the file.',
            single: 'Keep each import/require statement on one line for whole-line sorting.',
            contiguous: 'Keep imports/requires contiguous, one per line, without blank lines; one blank line may separate the side-effect, default and named-import blocks.',
            anonymous: 'Side-effect imports and requires go in their own block at the top, before the named ones.',
            destructured: 'Named imports ({foo, bar}) go after the default imports; set apart, they form the last block.',
            comments: 'Move comments outside the import/require block.',
            order: 'Sort complete import/require lines in byte order (LC_ALL=C sort).',
        },
    },
    create: imports_sorted,
};
