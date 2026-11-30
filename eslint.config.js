const make_rules_config = require('./src/make_rules_config');

module.exports = [
    ...make_rules_config(),
    {files: ['**/*.js', 'bin/build', 'bin/build-search', 'bin/lint', 'bin/review', 'bin/rules-for'], languageOptions: {sourceType: 'commonjs'}},
];
