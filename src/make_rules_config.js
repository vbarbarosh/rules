const is_node_script = require('./helpers/is_node_script');
const plugin = require('./plugin');
const stylistic = require('@stylistic/eslint-plugin');
const vue = require('eslint-plugin-vue');
const vue_parser = require('vue-eslint-parser');

// VUE-15: a component's options in this order; an option not listed may
// stand anywhere.
const VUE_OPTIONS_ORDER = [
    'props', 'inject', 'provide', 'mixins',
    'data', 'computed', 'watch', 'methods',
    'beforeCreate', 'created',
    'beforeDestroy', 'destroyed',
    'beforeMount', 'mounted',
    'beforeUpdate', 'updated',
    'activated', 'deactivated',
    'errorCaptured',
];

function make_rules_config(options = {})
{
    const app_prefixes = options.app_prefixes || ['app-', 'vb-', 'np-'];
    const config = [
        // ESLint leaves out .git/ in its own folder alone, not in one below.
        {ignores: ['**/.git/**', '**/node_modules/**', '**/dist/**', '**/build/**', '**/vendor/**']},
        {
            files: ['**/*.{js,cjs,mjs,vue}', is_node_script],
            plugins: {rules: plugin, '@stylistic': stylistic, vue},
            languageOptions: {ecmaVersion: 'latest', sourceType: 'module'},
            rules: {
                'rules/imports-sorted': 'error',
                'rules/name-grammar': 'error',
                'rules/block-layout': 'error',
                'rules/tiny-arrows': 'error',
                'rules/error-name': 'error',
                'rules/catch-ignore': 'error',
                'rules/async-awaited': 'error',
                'rules/return-out': 'error',
                'rules/operator-spacing': 'error',
                'rules/vocabulary': 'error',
                // For the lines a change adds, as bin/review reads them: older
                // code need not follow FMT-38, and lint reads whole files.
                'rules/comment-blank-line': options.added_lines ? 'error' : 'off',
                'curly': ['error', 'all'],
                'no-restricted-syntax': [
                    'error',
                    {selector: 'DoWhileStatement', message: 'Use while or for instead of do...while.'},
                    {selector: 'CallExpression[callee.type="MemberExpression"][callee.property.name="forEach"]', message: 'Use for...of instead of forEach.'},
                ],
                'func-style': ['error', 'declaration', {allowArrowFunctions: true}],
                '@stylistic/indent': ['error', 4, {SwitchCase: 0}],
                '@stylistic/no-tabs': 'error',
                '@stylistic/space-before-function-paren': ['error', {anonymous: 'always', named: 'never', asyncArrow: 'always'}],
                'vue/order-in-components': ['error', {order: VUE_OPTIONS_ORDER}],
            },
        },
        {files: ['**/*.cjs'], languageOptions: {sourceType: 'commonjs'}},
        {
            files: ['**/*.vue'],
            plugins: {rules: plugin, vue},
            languageOptions: {parser: vue_parser, sourceType: 'module'},
            rules: {
                '@stylistic/indent': 'off',
                'vue/script-indent': ['error', 4, {baseIndent: 1, switchCase: 0}],
                'vue/v-bind-style': ['error', 'longform'],
                'vue/v-on-style': ['error', 'longform'],
                'vue/no-use-v-if-with-v-for': 'error',
                'rules/vue-handler-return': 'error',
                'rules/vue-public-method': 'error',
                'rules/vue-class-order': ['error', {app_prefixes, check_dynamic: options.check_dynamic !== false}],
                'rules/vue-layout-classes': options.layout_patterns ? ['error', {layout_patterns: options.layout_patterns}] : 'error',
                'rules/vue-hashtag-syntax': 'error',
                'rules/vue-local-class-style': 'error',
                'rules/vue-style-conventions': ['error', {app_prefixes}],
                'rules/style-rule-format': 'error',
            },
        },
        {
            files: ['**/*.{scss,sass}'],
            plugins: {rules: plugin},
            languageOptions: {parser: vue_parser},
            processor: 'rules/styles',
            rules: {'rules/vue-local-class-style': 'error', 'rules/vue-style-conventions': ['error', {app_prefixes}], 'rules/style-rule-format': 'error'},
        },
        {
            files: ['**/*.css'],
            plugins: {rules: plugin},
            languageOptions: {parser: vue_parser},
            processor: 'rules/styles',
            rules: {'rules/vue-local-class-style': 'error', 'rules/style-rule-format': 'error'},
        },
        // A page's inline scripts and styles, each linted as a file of its
        // own kind at the page's own lines.
        {files: ['**/*.html'], plugins: {rules: plugin}, processor: 'rules/pages'},
    ];
    return options.checks ? config_filter_by_checks(config, options.checks) : config;
}

// The checks a project names, and no others. Unused directives are not
// reported: one may turn off a check that did not run.
function config_filter_by_checks(config, checks)
{
    // With no check to run, everything would pass.
    if (checks.length === 0) {
        throw new Error('The list of checks is empty');
    }
    const names = config.flatMap(v => Object.entries(v.rules || {})).filter(v => v[1] !== 'off').map(v => v[0]);
    const unknown = checks.filter(v => !names.includes(v));
    if (unknown.length > 0) {
        throw new Error(`No such check: ${unknown.join(', ')}`);
    }
    return config.map(function (item) {
        if (!item.rules) {
            return item;
        }
        const rules = Object.fromEntries(Object.entries(item.rules).filter(v => checks.includes(v[0])));
        return {...item, rules, linterOptions: {reportUnusedDisableDirectives: 'off'}};
    });
}

module.exports = make_rules_config;
