const make_rules_config = require('./src/make_rules_config');

// The node scripts of bin/ have no extension, and the preset's rule block
// takes files by extension: they are named here to get its rules.
const NODE_SCRIPTS = ['bin/build', 'bin/build-search', 'bin/lint', 'bin/review', 'bin/rules-for'];

module.exports = [
    ...make_rules_config(),
    {...make_rules_config().find(v => v.files?.includes('**/*.{js,cjs,mjs,vue}')), files: NODE_SCRIPTS},
    {files: ['**/*.js', ...NODE_SCRIPTS], languageOptions: {sourceType: 'commonjs'}},
];
