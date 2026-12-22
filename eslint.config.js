const is_node_script = require('./src/helpers/is_node_script');
const make_rules_config = require('./src/make_rules_config');

module.exports = [
    ...make_rules_config(),
    {files: ['**/*.js', is_node_script], languageOptions: {sourceType: 'commonjs'}},
];
