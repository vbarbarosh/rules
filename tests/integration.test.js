const assert = require('node:assert/strict');
const fs = require('node:fs');
const make_rules_config = require('../src/make_rules_config');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const {ESLint} = require('eslint');

test('the preset keeps options methods as functions and accepts tiny factories in JavaScript and Vue', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const source = "const component = {\n    props: {items: {default: () => []}},\n    methods: {\n        px: function (value) {\n            return value ? `${value}px` : '0';\n        },\n        uids: function () {\n            return items.map(v => v.uid);\n        },\n    },\n};\nexport default component;";
    const invalid = source.replace("px: function (value) {\n            return value ? `${value}px` : '0';\n        },", "px: v => v ? `${v}px` : '0',");
    for (const file_path of ['options.js', 'options.vue']) {
        for (const [code, expected] of [[source, []], [invalid, [['rules/tiny-arrows', 'method']]]]) {
            const text = file_path.endsWith('.vue') ? `<script>\n${code.split('\n').map(v => `    ${v}`).join('\n')}\n</script>` : code;
            const [result] = await linter.lintText(text, {filePath: file_path});
            assert.deepEqual(result.messages.map(v => [v.ruleId, v.messageId]), expected, text);
        }
    }
});

test('the preset keeps a component\'s options in VUE-15\'s order, in Vue and JavaScript, and --fix sorts them', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const fixer = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config(), fix: true});
    const sorted = "{\n    name: 'card',\n    props: {},\n    data: function () {\n        return {};\n    },\n    methods: {},\n    created: function () {},\n    destroyed: function () {},\n    mounted: function () {},\n}";
    const mixed = "{\n    name: 'card',\n    props: {},\n    methods: {},\n    data: function () {\n        return {};\n    },\n    mounted: function () {},\n    created: function () {},\n    destroyed: function () {},\n}";
    // data, created and destroyed stand below an option that comes after them; a .vue file starts a line lower.
    for (const [file_path, shift] of [['card.js', 0], ['card.vue', 1]]) {
        const [sorted_text, mixed_text] = [sorted, mixed].map(v => shift ? `<script>\n    export default ${v.replaceAll('\n', '\n    ')};\n</script>\n` : `Vue.component('card', ${v});\n`);
        const [valid] = await linter.lintText(sorted_text, {filePath: file_path});
        assert.deepEqual(valid.messages, [], file_path);
        const [invalid] = await linter.lintText(mixed_text, {filePath: file_path});
        assert.deepEqual(invalid.messages.map(v => [v.ruleId, v.line]), [5, 9, 10].map(v => ['vue/order-in-components', v + shift]), file_path);
        const [fixed] = await fixer.lintText(mixed_text, {filePath: file_path});
        assert.equal(fixed.output, sorted_text, file_path);
    }
});

test('the full preset agrees on value, event and error callback names', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const sources = [
        'items.map(v => v.uid);',
        'items.sort((a, b) => a - b);',
        'promise.catch(e => report(e));',
        "promise['catch'](e => report(e));",
        'promise?.catch?.(e => report(e));',
        'promise.then(v => accept(v), e => report(e));',
        "promise['then'](null, e => report(e));",
        'promise.then(null, (e, detail) => report(e, detail));',
        'promise.catch(() => report());',
        'promise.catch(handler);',
        'promise.catch(ignore);',
        "server.on('error', () => {});",
        'promise.then(null, function () {});',
        'promise.catch(e => report(e), v => accept(v));',
        'promise.catch({fallback: v => accept(v)});',
        'items.map(v => v.some(vv => vv.active));',
        'items.map(v => v.catch(e => report(e)));',
        'promise.catch(e => values.map(v => v.uid + e.message));',
        'promise.catch(e => retry(e).catch(e => report(e)));',
        'promise.catch(function (error) {\n    fallback.catch(function (error) {\n        report(error);\n    });\n});',
        'try {\n    run();\n}\ncatch (error) {\n    promise.catch(e => report(e));\n    promise.catch(function (error) {\n        report(error);\n    });\n    try {\n        retry();\n    }\n    catch (error2) {\n        report(error2);\n    }\n}',
        "server.on('error', e => report(e));",
        "server.once('error', e => report(e));",
        "server['addListener']('error', e => report(e));",
        "server.prependListener('error', e => report(e));",
        "server.prependOnceListener('error', e => report(e));",
        "server.on('error', e => report(e), v => accept(v));",
        "server.on('data', v => accept(v));",
        "server[method]('error', v => accept(v));",
        "el.addEventListener('click', v => v.stopPropagation());",
        "el.addEventListener('error', v => report(v));",
        "el.addEventListener('error', function (event) {\n    report(event);\n});",
        "server.on('error', function (error) {\n    report(error);\n});",
        'promise.catch(function (error) {\n    report(error);\n});',
        'promise.then(null, function (error) {\n    report(error);\n});',
        'try {\n    run();\n}\ncatch (error) {\n    report(error);\n}',
        'try {\n    run();\n}\ncatch {\n    recover();\n}',
    ];
    for (const source of sources) {
        const [result] = await linter.lintText(source, {filePath: 'callback.js'});
        assert.deepEqual(result.messages, [], source);
    }
});

test('the full preset assigns each callback naming diagnostic to one rule', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const cases = [
        ['promise.catch(v => report(v));', 'error-name', 'name'],
        ['promise.catch(error => report(error));', 'error-name', 'name'],
        ["promise['catch'](error => report(error));", 'error-name', 'name'],
        ['promise.then(null, v => report(v));', 'error-name', 'name'],
        ["server.on('error', v => report(v));", 'error-name', 'name'],
        ["server.once('error', (v, detail) => report(v, detail));", 'error-name', 'name'],
        ['promise.catch(({message}) => report(message));', 'error-name', 'name'],
        ["el.addEventListener('error', e => report(e));", 'tiny-arrows', 'name'],
        ["el.addEventListener('click', event => report(event));", 'tiny-arrows', 'name'],
        ['promise.catch({fallback: e => report(e)});', 'tiny-arrows', 'name'],
        ['promise.catch(function (e) {\n    report(e);\n});', 'error-name', 'name'],
        ['promise.catch(e => { report(e); });', 'tiny-arrows', 'block'],
        ['promise.catch(e =>\n    report(e));', 'tiny-arrows', 'tiny'],
        ['promise.catch(() => {});', 'catch-ignore', 'ignore'],
        ['promise.catch(e => {});', 'catch-ignore', 'ignore'],
        ['promise.catch(() => {/* ignore */});', 'catch-ignore', 'ignore'],
        ['promise.catch(function () {});', 'catch-ignore', 'ignore'],
        ['promise.catch(function () {/* ignore */});', 'catch-ignore', 'ignore'],
        ['promise.catch(function () {\n});', 'catch-ignore', 'ignore'],
        ['promise.catch(e => retry(e).catch(ee => report(ee)));', 'error-name', 'name'],
        ['try {\n    run();\n}\ncatch (error) {\n    promise.catch(function (error2) {\n        report(error2);\n    });\n}', 'error-name', 'name'],
        ['try {\n    run();\n}\ncatch (error) {\n    try {\n        retry();\n    }\n    catch (error) {\n        report(error);\n    }\n}', 'error-name', 'name'],
    ];
    for (const [source, rule, message] of cases) {
        const [result] = await linter.lintText(source, {filePath: 'callback.js'});
        assert.deepEqual(result.messages.map(v => [v.ruleId, v.messageId]), [[`rules/${rule}`, message]], source);
    }
});

test('the preset checks JavaScript and template/style references in the same Vue file', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const source = `<template>
    <div class="flex-row-c gap5 app-shadow #-foo" />
</template>
<script>
    import a from 'a';
    import b from 'b';

    function component_make()
    {
        return {a, b};
    }

    export default component_make;
</script>
<style lang="sass">
    .#-foo
        @include app-transition(color)
        color: red
        &:hover
            color: blue
</style>`;
    const [result] = await linter.lintText(source, {filePath: 'example.vue'});
    assert.deepEqual(result.messages, []);
});

test('standalone SCSS reports positions in the original file', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('.foo {\n    transition: all 1s;\n}\n', {filePath: 'example.scss'});
    assert.equal(result.messages.length, 1);
    assert.equal(result.messages[0].ruleId, 'rules/vue-style-conventions');
    assert.equal(result.messages[0].line, 2);
    assert.equal(result.messages[0].column, 5);
});

// CSS-09's mixin is Sass: plain CSS has no way to call it, so it is not held to it.
test('standalone CSS is not held to the transition mixin', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('.foo {\n    transition: all 1s;\n}\n', {filePath: 'example.css'});
    assert.deepEqual(result.messages, []);
});

test('standalone Sass preserves includes and reports their original lines', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('.foo\n    color: red\n    @include app-border-b\n', {filePath: 'example.sass'});
    assert.equal(result.messages.length, 1);
    assert.equal(result.messages[0].messageId, 'include');
    assert.equal(result.messages[0].line, 3);
});

test('a standalone stylesheet may be assembled from sections, each led by its own @import', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('@import a\n.a\n    color: red\n\n@import b\n.b\n    color: blue\n', {filePath: 'example.sass'});
    assert.deepEqual(result.messages, []);
});

test('a standalone stylesheet may build selectors with interpolation', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('@for $i from 1 through 3\n    .gap#{$i}\n        gap: #{$i}px\n', {filePath: 'example.sass'});
    assert.deepEqual(result.messages, []);
});

test('classes are allowed, with or without a superclass', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [extended] = await linter.lintText('class Restricted extends Error\n{\n}\n\nmodule.exports = Restricted;\n', {filePath: 'Restricted.cjs'});
    assert.deepEqual(extended.messages, []);
    const [plain] = await linter.lintText('class Logger\n{\n}\n\nmodule.exports = Logger;\n', {filePath: 'Logger.cjs'});
    assert.deepEqual(plain.messages, []);
});

test('standalone SCSS supports transition mixin definitions', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('@mixin app-transition($props...) { transition: $props; }', {filePath: 'example.scss'});
    assert.deepEqual(result.messages, []);
});

test('a missing local class in a later file cannot borrow another component definition', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    await linter.lintText('<template><div class="#-foo" /></template><style>.#-foo { color: red; }</style>', {filePath: 'first.vue'});
    const [result] = await linter.lintText('<template><div class="#-foo" /></template>', {filePath: 'second.vue'});
    assert.equal(result.messages[0].messageId, 'missing');
});

test('formatting fixes converge and preserve JavaScript parsing', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config(), fix: true});
    const [result] = await linter.lintText('function main() { return 2 * 3; }\n', {filePath: 'example.js'});
    assert.equal(result.output, 'function main()\n{\n    return 2*3;\n}\n');
    assert.deepEqual(result.messages, []);
    const [again] = await linter.lintText(result.output, {filePath: 'example.js'});
    assert.equal(again.output, undefined);
    assert.deepEqual(again.messages, []);
});

test('CSS processing does not offer fixes in synthetic source coordinates', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config(), fix: true});
    const source = '.foo { transition: all 1s; }';
    const [result] = await linter.lintText(source, {filePath: 'example.scss'});
    assert.equal(result.output, undefined);
    assert.equal(result.messages.length, 1);
    assert.equal(result.messages[0].fix, undefined);
});

test('malformed Sass is reported instead of silently accepting local classes', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('<template><div class="#-foo" /></template><style lang="sass">\n.#-foo\n    color: (\n</style>', {filePath: 'example.vue'});
    assert.deepEqual(result.messages.map(v => [v.ruleId, v.messageId, v.line]), [['rules/style-rule-format', 'parse', 3]]);
});

// A block that does not parse was read by no style check, in whatever kind
// of file it stands: it is reported where its parser stopped.
test('styles that do not parse are an error at their line, in every kind of file', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const unclosed = '.a, .b {\n    color: red;\n';
    const cases = [
        ['example.css', unclosed, 1],
        ['example.scss', unclosed, 1],
        ['example.sass', '.a\n    color: red\n    }\n', 3],
        ['example.vue', `<template><div /></template>\n<style>\n${unclosed}</style>\n`, 3],
        ['example.html', `<!doctype html>\n<style>\n${unclosed}</style>\n`, 3],
    ];
    for (const [file_path, source, line] of cases) {
        const [result] = await linter.lintText(source, {filePath: file_path});
        assert.deepEqual(result.messages.map(v => [v.ruleId, v.messageId, v.line]), [['rules/style-rule-format', 'parse', line]], file_path);
    }
});

test('a standalone stylesheet may hold </style> in a comment', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const [result] = await linter.lintText('/* not </style> here */\n.a {\n    color: red;\n}\n', {filePath: 'example.css'});
    assert.deepEqual(result.messages, []);
});

test('standalone styles keep one selector a line and one blank line between rules', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const css = '.a, .b {\n    color: red;\n}\n.c {\n    color: blue;\n}\n';
    for (const [file_path, source, blank_line] of [['example.css', css, 4], ['example.scss', css, 4], ['example.sass', '.a, .b\n    color: red\n.c\n    color: blue\n', 3]]) {
        const [result] = await linter.lintText(source, {filePath: file_path});
        assert.deepEqual(result.messages.map(v => [v.ruleId, v.messageId, v.line]), [['rules/style-rule-format', 'selectors', 1], ['rules/style-rule-format', 'blank', blank_line]], file_path);
    }
});

test('a page\'s inline scripts and styles are linted at the page\'s own lines', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const source = '<!doctype html>\n<html>\n<head>\n    <style>\n        .a, .b {\n            color: red;\n        }\n    </style>\n</head>\n<body>\n    <script>\n        [1].forEach(function () {});\n    </script>\n</body>\n</html>\n';
    const [result] = await linter.lintText(source, {filePath: 'index.html'});
    assert.deepEqual(result.messages.map(v => [v.ruleId, v.line, v.column]), [['rules/style-rule-format', 5, 9], ['no-restricted-syntax', 12, 9]]);
});

test('forEach passes with a tiny callback; one with a body or an async one is a for...of', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const tiny = [
        'array.forEach(v => v.counter++);',
        'array.forEach(some_fn);',
        'array.forEach((item, i) => item_draw(item, i));',
        'array?.forEach(this.item_draw, this);',
    ];
    const not_tiny = [
        'array.forEach(function (item) {\n    item.counter++;\n});',
        'array?.forEach(function () {});',
        'array.forEach(async v => await item_save(v));',
        'array.forEach(async function (item) {\n    await item_save(item);\n});',
    ];
    for (const source of tiny) {
        const [result] = await linter.lintText(`${source}\n`, {filePath: 'example.js'});
        assert.deepEqual(result.messages, [], source);
    }
    for (const source of not_tiny) {
        const [result] = await linter.lintText(`${source}\n`, {filePath: 'example.js'});
        assert.deepEqual(result.messages.map(v => [v.ruleId, v.line, v.column]), [['no-restricted-syntax', 1, 1]], source);
    }
});

test('a page\'s external, data and commented-out scripts are left alone; a module script is linted', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const source = '<script src="x.js"></script>\n<script type="application/json">{"a": [1,2]}</script>\n<!-- <script>[1].forEach(function () {});</script> -->\n<script type="module">\n[1].forEach(function () {});\n</script>\n';
    const [result] = await linter.lintText(source, {filePath: 'index.html'});
    assert.deepEqual(result.messages.map(v => [v.ruleId, v.line, v.column]), [['no-restricted-syntax', 5, 1]]);
});

test('a page\'s Vue options out of VUE-15\'s order are reported at the page\'s lines, the line in the message too', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const source = '<body>\n<script>\nnew Vue({\n    el: \'#app\',\n    methods: {},\n    data: {},\n});\n</script>\n</body>\n';
    const [result] = await linter.lintText(source, {filePath: 'index.html'});
    assert.deepEqual(result.messages.map(v => [v.ruleId, v.line, v.message]), [['vue/order-in-components', 6, 'The "data" property should be above the "methods" property on line 5.']]);
});

test('a page\'s script indented under its tag is checked from its own base indent', async function () {
    const linter = new ESLint({overrideConfigFile: true, overrideConfig: make_rules_config()});
    const source = '<body>\n    <script>\n        function main()\n        {\n            return 1;\n        }\n    </script>\n</body>\n';
    const [result] = await linter.lintText(source, {filePath: 'index.html'});
    assert.deepEqual(result.messages, []);
});

// This repository's own lint run takes bin/ as a folder: each node script
// in it, found by its first line, gets the rules of a .js file.
test('every node script of bin/ is linted with the rules of a .js file', async function () {
    const repository_dir = path.join(__dirname, '..');
    const bin_dir = path.join(repository_dir, 'bin');
    const eslint = new ESLint({cwd: repository_dir});
    const js_rules = Object.keys((await eslint.calculateConfigForFile(path.join(repository_dir, 'src', 'plugin.js'))).rules);
    const lint_script = JSON.parse(fs.readFileSync(path.join(repository_dir, 'package.json'), 'utf8')).scripts.lint.split(' ');
    assert.ok(lint_script.includes('bin'), 'npm run lint takes bin/');
    const node_scripts = fs.readdirSync(bin_dir).filter(v => fs.readFileSync(path.join(bin_dir, v), 'utf8').startsWith('#!/usr/bin/env node\n'));
    const results = await eslint.lintFiles(['bin']);
    assert.deepEqual(results.map(v => path.basename(v.filePath)).sort(), node_scripts.sort());
    for (const name of node_scripts) {
        const config = await eslint.calculateConfigForFile(path.join(bin_dir, name));
        assert.deepEqual(Object.keys(config.rules), js_rules, `bin/${name}`);
        assert.equal(config.languageOptions.sourceType, 'commonjs', `bin/${name}`);
    }
});

// The override LINTING.md gives a CommonJS project: bin/ whole takes its
// scripts with an extension and without, and adds no file to the lint.
test('a project\'s override for bin/ reaches its scripts with no extension', async function () {
    const project_dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-override-'));
    fs.mkdirSync(path.join(project_dir, 'bin'));
    fs.writeFileSync(path.join(project_dir, 'bin', 'build'), '#!/usr/bin/env node\nreturn;\n');
    fs.writeFileSync(path.join(project_dir, 'bin', 'configure'), '#!/bin/bash\n');
    fs.writeFileSync(path.join(project_dir, 'bin', 'run.js'), 'return;\n');
    try {
        const overrides = [...make_rules_config(), {files: ['bin/**'], languageOptions: {sourceType: 'commonjs'}}];
        const eslint = new ESLint({cwd: project_dir, overrideConfigFile: true, overrideConfig: overrides});
        const results = await eslint.lintFiles(['.']);
        assert.deepEqual(results.map(v => [path.basename(v.filePath), v.messages]), [['build', []], ['run.js', []]]);
    }
    finally {
        fs.rmSync(project_dir, {recursive: true, force: true});
    }
});
