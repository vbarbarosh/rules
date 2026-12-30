const async_awaited = require('./rules/async_awaited');
const block_layout = require('./rules/block_layout');
const catch_ignore = require('./rules/catch_ignore');
const comment_blank_line = require('./rules/comment_blank_line');
const error_name = require('./rules/error_name');
const imports_sorted = require('./rules/imports_sorted');
const name_grammar = require('./rules/name_grammar');
const operator_spacing = require('./rules/operator_spacing');
const page_processor = require('./page_processor');
const return_out = require('./rules/return_out');
const style_processor = require('./style_processor');
const style_rule_format = require('./rules/style_rule_format');
const tiny_arrows = require('./rules/tiny_arrows');
const vocabulary = require('./rules/vocabulary');
const vue_class_order = require('./rules/vue_class_order');
const vue_handler_return = require('./rules/vue_handler_return');
const vue_hashtag_syntax = require('./rules/vue_hashtag_syntax');
const vue_layout_classes = require('./rules/vue_layout_classes');
const vue_local_class_style = require('./rules/vue_local_class_style');
const vue_public_method = require('./rules/vue_public_method');
const vue_style_conventions = require('./rules/vue_style_conventions');

const plugin = {
    meta: {name: '@vbarbarosh/rules', version: '0.1.0'},
    processors: {pages: page_processor, styles: style_processor},
    rules: {
        'async-awaited': async_awaited,
        'block-layout': block_layout,
        'catch-ignore': catch_ignore,
        'comment-blank-line': comment_blank_line,
        'error-name': error_name,
        'imports-sorted': imports_sorted,
        'name-grammar': name_grammar,
        'operator-spacing': operator_spacing,
        'return-out': return_out,
        'style-rule-format': style_rule_format,
        'tiny-arrows': tiny_arrows,
        'vocabulary': vocabulary,
        'vue-class-order': vue_class_order,
        'vue-handler-return': vue_handler_return,
        'vue-hashtag-syntax': vue_hashtag_syntax,
        'vue-layout-classes': vue_layout_classes,
        'vue-local-class-style': vue_local_class_style,
        'vue-public-method': vue_public_method,
        'vue-style-conventions': vue_style_conventions,
    },
};

module.exports = plugin;
