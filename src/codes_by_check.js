// The checks the preset takes from ESLint and its plugins, each with the
// codes of the rules it checks, wholly or in part; the plugin's own checks
// name theirs in meta.docs.codes.
const codes_by_check = {
    '@stylistic/indent': ['FMT-01', 'FMT-10'],
    '@stylistic/no-tabs': ['FMT-01'],
    '@stylistic/space-before-function-paren': ['LINT-02'],
    'curly': ['FMT-07'],
    'func-style': ['FMT-25'],
    'no-restricted-syntax': ['FLOW-04', 'LINT-04'],
    'vue/no-use-v-if-with-v-for': ['VUE-05'],
    'vue/order-in-components': ['VUE-15'],
    'vue/script-indent': ['LINT-12'],
    'vue/v-bind-style': ['VUE-03'],
    'vue/v-on-style': ['VUE-03'],
};

module.exports = codes_by_check;
