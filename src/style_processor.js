const path = require('node:path');

function style_preprocess(text, filename)
{
    const lang = path.extname(filename).slice(1);
    // A stylesheet may hold </style> in a comment or a string, where it
    // would close the wrapper; one character changed keeps every offset.
    return [`<template />\n<style lang="${lang}">\n${text.replace(/<\/(?=style)/gi, '<_')}\n</style>`];
}

function style_postprocess(messages)
{
    const out = [];
    for (const message of messages[0]) {
        out.push({
            ...message,
            line: Math.max(1, message.line - 2),
            endLine: message.endLine ? Math.max(1, message.endLine - 2) : undefined,
        });
    }
    return out;
}

const style_processor = {preprocess: style_preprocess, postprocess: style_postprocess, supportsAutofix: false};

module.exports = style_processor;
