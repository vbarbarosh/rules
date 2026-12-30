const assert = require('node:assert/strict');
const plugin = require('../src/plugin');
const test = require('node:test');
const {Linter, RuleTester} = require('eslint');

RuleTester.describe = test.describe;
RuleTester.it = test.it;

const tester = new RuleTester({languageOptions: {ecmaVersion: 'latest', sourceType: 'module'}});

tester.run('imports-sorted', plugin.rules['imports-sorted'], {
    valid: [
        "import Vue from 'z';\nimport axios from 'a';\nimport {readFile} from 'fs';\n\nconst out = [];",
        "#!/usr/bin/env node\nconst $ = require('jquery');\nconst Vue = require('vue');\nconst axios = require('axios');\nconst {readFile} = require('fs');",
        "// Dependencies\nconst fs = require('node:fs');\nconst path = require('node:path');",
        "const a = require('z').a;\nconst b = require('a').b;",
        "import './sass/main.sass';\nimport './main-pre';\n\nimport Vue from 'vue';\nimport axios from 'axios';",
        "import './a';\nimport './b';\nimport Vue from 'vue';",
        "require('bootstrap-sass');\nrequire('./polyfills');\n\nconst Vue = require('vue');",
        "import './b';\nimport './a';",
        "import Vue from 'vue';\nimport axios from 'axios';\n\nimport {mapState} from 'vuex';\nimport {promisify} from 'util';",
        "const Vue = require('vue');\n\nconst {mapState} = require('vuex');\nconst {promisify} = require('util');",
        "import './a';\n\nimport Vue from 'vue';\n\nimport {mapState} from 'vuex';",
    ],
    invalid: [
        {code: "const b = require('a');\nconst a = require('z');", errors: [{messageId: 'order'}]},
        {code: "import Vue from 'vue';\nimport './a';", errors: [{messageId: 'anonymous'}]},
        {code: "import Vue from 'vue';\n\nimport './a';", errors: [{messageId: 'anonymous'}, {messageId: 'contiguous'}]},
        {code: "import './a';\n\n\nimport Vue from 'vue';", errors: [{messageId: 'contiguous'}]},
        {code: "import {mapState} from 'vuex';\n\nimport Vue from 'vue';", errors: [{messageId: 'destructured'}, {messageId: 'contiguous'}]},
        {code: "import Vue from 'vue';\n\nimport {promisify} from 'util';\nimport {mapState} from 'vuex';", errors: [{messageId: 'order'}]},
        {code: "import Vue from 'vue';\n\n\nimport {reactive} from 'vue';", errors: [{messageId: 'contiguous'}]},
        {code: "import axios from 'a';\nimport Vue from 'z';", errors: [{messageId: 'order'}]},
        {code: "import {a} from 'a';\nimport z from 'z';", errors: [{messageId: 'destructured'}]},
        {code: "const a = require('a');\n\nconst b = require('b');", errors: [{messageId: 'contiguous'}]},
        {code: "import a from 'a';\n// comment\nimport b from 'b';", errors: [{messageId: 'contiguous'}, {messageId: 'comments'}]},
        {code: "const x = 1;\nconst a = require('a');", errors: [{messageId: 'first'}]},
        {code: "import {\n    a\n} from 'a';", errors: [{messageId: 'single'}]},
        {code: "const a = require('a'); const b = require('b');", errors: [{messageId: 'contiguous'}]},
        {code: "import 𐀀 from 'a';\nimport Ａ from 'b';", errors: [{messageId: 'order'}]},
        {code: "const a = require('a'); // comment", errors: [{messageId: 'comments'}]},
    ],
});

tester.run('block-layout', plugin.rules['block-layout'], {
    valid: [
        'function main()\n{\n    function nested() {\n    }\n    return 1;\n}',
        'if (a) {\n    b();\n}\nelse {\n    c();\n}',
        'try {\n    a();\n}\ncatch (error) {\n}\nfinally {\n    b();\n}',
        'items.map(function (item) {\n    return item;\n});',
        'items.map(v => { return v; });',
        'const update = params.update || function () {};',
        'emitter.on(\'end\', function (event) {});',
        'emitter.on(\'end\', function () {\n    // ignore\n});',
        // Given to .catch() it is reported by catch-ignore, however it is laid out.
        'promise.catch(function () {/* ignore */});',
        'promise.catch(function () {\n});',
        'class Stream\n{\n    close() {\n    }\n}',
        'const options = {close() {\n}};',
    ],
    invalid: [
        {code: 'function main() {\n    return 1;\n}', output: 'function main()\n{\n    return 1;\n}', errors: [{messageId: 'newline'}]},
        {code: 'if (a)\n{\n    b();\n}', output: 'if (a) {\n    b();\n}', errors: [{messageId: 'same'}]},
        {code: 'if (a) {\n    b();\n} else {\n    c();\n}', output: 'if (a) {\n    b();\n}\nelse {\n    c();\n}', errors: [{messageId: 'newline'}]},
        {code: 'function main()\n{}', output: 'function main()\n{\n}', errors: [{messageId: 'newline'}]},
        {code: 'params.update = params.update || function () {\n};', output: 'params.update = params.update || function () {};', errors: [{messageId: 'noop'}]},
        {code: 'emitter.on(\'end\', function () {\n\n});', output: 'emitter.on(\'end\', function () {});', errors: [{messageId: 'noop'}]},
        {code: 'emitter.on(\'end\', function () {/* ignore */});', errors: [{messageId: 'newline'}]},
        {code: 'const options = {update: function () {\n}};', output: 'const options = {update: function () {}};', errors: [{messageId: 'noop'}]},
    ],
});

tester.run('tiny-arrows', plugin.rules['tiny-arrows'], {
    valid: [
        'items.map(v => v.uid);',
        'items.map(v => v.some(vv => vv.active));',
        'items.sort((a, b) => a - b);',
        'items.map(v => ({uid: v.uid}));',
        'promise.catch(e => log(e));',
        "server.on('error', e => log(e));",
        'promise.catch(() => values.map(v => v.uid));',
        'promise.catch(e => values.map(v => v.uid + e.message));',
        'items.map((v, i) => i);',
        // `vv` only when `v` is taken: empty arrows and other names take nothing.
        'expect.poll(() => page.evaluate(() => items.filter(v => v.type)));',
        'names.forEach((name, i) => items.filter(v => v.has(name, i)).map(v => v.sizes.some(vv => vv.width)));',
        'items.map((v, i) => v.parts.map(vv => vv.uid + i));',
        'const v = 1;\nitems.map(vv => vv + v);',
        'run(v => v);\nrun(v => v);',
        // Error parameters belong to error-name, including destructuring.
        'promise.catch(error => log(error));',
        'promise.catch(({message}) => log(message));',
        'hover(el, {end: () => this.hover_lock = null});',
        'const handlers = {end: () => done()};',
        "Vue.mixin({methods: {px: function (value) { return value ? `${value}px` : '0'; }}});",
        'const options = {props: {items: {default: () => []}}};',
        'const options = {methods: {uids: function () { return items.map(v => v.uid); }}};',
        'const options = {[section]: {px: v => v}};',
        'const options = {[`methods${suffix}`]: {px: v => v}};',
        'const options = {methods: {settings: {default: () => []}}};',
        "emitter.on('end', () => {});",
        'const handlers = {end: () => {}};',
        // Given to .catch() it is reported by catch-ignore, however it is written.
        'promise.catch(() => {/* ignore */});',
        'promise.catch(() => {\n});',
        'promise.catch(e => {});',
    ],
    invalid: [
        {code: "Vue.mixin({methods: {px: v => v ? `${v}px` : '0'}});", errors: [{messageId: 'method'}]},
        {code: 'const options = {"methods": {status: () => "Ready"}};', errors: [{messageId: 'method'}]},
        {code: 'const options = {["methods"]: {status: () => "Ready"}};', errors: [{messageId: 'method'}]},
        {code: 'const options = {[`methods`]: {status: () => "Ready"}};', errors: [{messageId: 'method'}]},
        {code: 'const options = {methods: {status: () => { return "Ready"; }}};', errors: [{messageId: 'method'}]},
        {code: 'const options = {methods: {status: async () => "Ready"}};', errors: [{messageId: 'method'}]},
        {code: 'items.map(v => { return v; });', errors: [{messageId: 'block'}]},
        {code: "emitter.on('end', () => {\n    // ignore\n});", errors: [{messageId: 'block'}]},
        {code: "emitter.on('end', () => {\n});", errors: [{messageId: 'tiny'}]},
        {code: 'const update = () => {};', errors: [{messageId: 'tiny'}]},
        {code: 'const options = {methods: {close: () => {}}};', errors: [{messageId: 'method'}]},
        {code: 'items.map(v =>\n    v.uid);', errors: [{messageId: 'tiny'}]},
        {code: 'const helper = v => v;', errors: [{messageId: 'tiny'}]},
        {code: 'const handlers = {end: () => { done(); }};', errors: [{messageId: 'block'}]},
        {code: 'items.map(v => {\n    return v;\n});', errors: [{messageId: 'block'}]},
        {code: 'const helper = v => { return v; };', errors: [{messageId: 'block'}]},
        {code: 'items.map(item => item.uid);', errors: [{messageId: 'name'}]},
        {code: 'items.map(v => v.map(v => v.uid));', errors: [{messageId: 'name'}]},
        {code: 'items.map(({uid}) => uid);', errors: [{messageId: 'destructured'}]},
        {code: 'rows.map(([key, value]) => key + value);', errors: [{messageId: 'destructured'}]},
        {code: 'items.map(v => v.map(({uid}) => uid));', errors: [{messageId: 'destructured', data: {expected: 'vv'}}]},
        {code: 'expect.poll(() => page.evaluate(() => items.filter(vvv => vvv.type)));', errors: [{messageId: 'name', data: {expected: 'v'}}]},
        {code: 'promise.catch(e => values.map(vv => vv.uid + e.message));', errors: [{messageId: 'name', data: {expected: 'v'}}]},
        {code: 'promise.catch(e => values.map(v => v.uid));', errors: [{messageId: 'unused', data: {name: 'e'}}]},
        {code: "el.addEventListener('click', v => run());", errors: [{messageId: 'unused', data: {name: 'v'}}]},
        {code: 'items.map((v, i) => v.uid);', errors: [{messageId: 'unused', data: {name: 'i'}}]},
        {code: 'names.forEach((name, i) => items.filter(vv => vv.has(name, i)));', errors: [{messageId: 'name', data: {expected: 'v'}}]},
        {code: 'const v = 1;\nitems.map(v => v);', errors: [{messageId: 'name', data: {expected: 'vv'}}]},
        {code: 'promise.catch(e => { report(e); });', errors: [{messageId: 'block'}]},
        {code: 'promise.catch(e =>\n    report(e));', errors: [{messageId: 'tiny'}]},
    ],
});

tester.run('error-name', plugin.rules['error-name'], {
    valid: [
        'try {} catch (error) {}',
        'try {} catch {}',
        "server.on('error', function (error) {});",
        'promise.catch(function () {});',
        'try { try {} catch (error) {} } catch (error) {}',
        'try {} catch (error) { try {} catch (error2) {} }',
        'try {} catch (error) { try {} catch (error2) { try {} catch (error3) {} } }',
        'try {} catch (error) { promise.catch(e => report(e)); }',
        'try {} catch (error) { promise.catch(function (error) {}); }',
        'promise.catch(e => retry(e).catch(e => report(e)));',
        'promise.catch(function (error) { fallback.catch(function (error) {}); });',
        'promise.catch(e => report(e));',
        "promise['catch'](e => report(e));",
        'promise.then(v => v, e => report(e));',
        "server.on('error', e => report(e));",
        "el.addEventListener('error', function (event) {});",
        "el.addEventListener('error', v => report(v));",
    ],
    invalid: [
        {code: 'try {} catch (err) {}', errors: [{messageId: 'name'}]},
        {code: 'try {} catch (error2) {}', errors: [{messageId: 'name'}]},
        {code: 'try {} catch (error) { try {} catch (error) {} }', errors: [{messageId: 'name'}]},
        {code: 'try {} catch (error) { try {} catch (error2) { try {} catch (error2) {} } }', errors: [{messageId: 'name'}]},
        {code: 'try {} catch ({message}) {}', errors: [{messageId: 'name'}]},
        {code: 'promise.catch(function (e) {});', errors: [{messageId: 'name'}]},
        {code: "server.once('error', function (ex) {});", errors: [{messageId: 'name'}]},
        {code: "promise['catch'](err => report(err));", errors: [{messageId: 'name'}]},
        {code: 'promise.catch(error => report(error));', errors: [{messageId: 'name', data: {name: 'e'}}]},
        {code: 'promise.catch(({message}) => report(message));', errors: [{messageId: 'name', data: {name: 'e'}}]},
        {code: 'promise.then(null, v => report(v));', errors: [{messageId: 'name', data: {name: 'e'}}]},
        {code: 'try {} catch (error) { promise.catch(function (error2) {}); }', errors: [{messageId: 'name', data: {name: 'error'}}]},
        {code: 'promise.catch(e => retry(e).catch(ee => report(ee)));', errors: [{messageId: 'name', data: {name: 'e'}}]},
    ],
});

tester.run('async-awaited', plugin.rules['async-awaited'], {
    valid: [
        'async function save() {}\nasync function main() { await save(); }',
        'async function save() {}\nfunction main() { return save(); }',
        'async function save() {}\nasync function main() { const saving = save(); await Promise.all([save(), saving]); }',
        'async function save() {}\nfunction main() { save().catch(ignore); }',
        // Nothing around a call at the module's level can be made async.
        'async function main() {}\nmain();',
        'function save() {}\nfunction main() { save(); }',
        "import save from './save';\nfunction main() { save(); }",
        // The same name, another function
        'async function save() {}\nfunction main(save) { save(); }',
        'async function save() {}\nfunction main() { const save = () => null; save(); }',
        'async function* pages() {}\nfunction main() { pages(); }',
        'let save = async function () {};\nsave = report;\nfunction main() { save(); }',
        'const api = {save: async function () {}, main: function () { api.save(); this.save(); }};',
        'function main() { save(); }',
        {code: 'function main() { fetch(\'/\'); }', languageOptions: {globals: {fetch: 'readonly'}}},
    ],
    invalid: [
        {code: 'async function save() {}\nfunction main() { save(); }', errors: [{messageId: 'await', data: {name: 'save'}, line: 2}]},
        {code: 'async function main() { save(); async function save() {} }', errors: 1},
        {code: 'const save = async function () {};\nconst load = async () => {};\nfunction main() { save(); load(); }', errors: 2},
        {code: "async function save() {}\nserver.on('close', function () { save(); });\nserver.on('end', () => { save(); });", errors: 2},
        {code: 'async function save() {}\nfunction main() { if (is_changed) { save(); } }', errors: 1},
        // Written twice, the last one is called
        {code: 'function save() {}\nasync function save() {}\nfunction main() { save(); }', languageOptions: {sourceType: 'script'}, errors: 1},
        {code: 'const app_save = {methods: {save: async function () {}, leave: function () { this.save(); }}};', errors: [{data: {name: 'this.save'}, messageId: 'await'}]},
    ],
});

// Without a template nothing is a handler.
tester.run('vue-handler-return', plugin.rules['vue-handler-return'], {
    valid: ['const app_save = {methods: {click_save: function () { return 1; }}};'],
    invalid: [],
});

// Read in a .vue file alone, the script together with its template.
tester.run('vue-public-method', plugin.rules['vue-public-method'], {
    valid: ['const card_body = {created: function () { this.card_body__refresh(); }, methods: {card_body__refresh: function () {}}};'],
    invalid: [],
});

tester.run('catch-ignore', plugin.rules['catch-ignore'], {
    valid: [
        'promise.catch(ignore);',
        'promise.catch(e => report(e));',
        'promise.catch(() => null);',
        'promise.catch(function (error) { report(error); });',
        // A catch block that ignores its error is FLOW-08's.
        'try { run(); } catch {}',
        // An empty function given to anything else is a no-op (FMT-32).
        "server.on('error', () => {});",
        'promise.then(null, () => {});',
        'promise.catch(report, () => {});',
        'promise.catch({fallback: () => {}});',
        'promise.catch(report || function () {});',
        'const update = params.update || function () {};',
    ],
    invalid: [
        'promise.catch(() => {});',
        'promise.catch(function () {});',
        'promise.catch(() => {/* ignore */});',
        'promise.catch(function () {/* ignore */});',
        'promise.catch(function () {\n    // ignore\n});',
        'promise.catch(e => {});',
        'promise.catch(function (error) {});',
        'promise.catch(async () => {});',
        'promise.catch(function ignore() {});',
        "promise['catch'](() => {});",
        'promise?.catch?.(() => {});',
        'promise.then(v => run(v)).catch(() => {});',
    ].map(v => ({code: v, errors: [{messageId: 'ignore'}]})),
});

tester.run('return-out', plugin.rules['return-out'], {
    valid: [
        'function f() { const out = []; out.push(1); return out; }',
        'function f(value) { return value; }',
        'function f(users) { for (const user of users) { if (user.ok) { return user; } } return null; }',
        'function f() { return {}; }',
        'const items = []; function f() { return items; }',
        'function f() { const data = fetch(); log(data); return data; }',
        'function f() { const out = {self: function () { return out; }}; return out; }',
        'function f(rows) { let out = \'\'; for (const row of rows) { out += row; } return out; }',
        'function f(rows) { const out = []; if (!rows) { return out; } out.push(1); return out; }',
        'const out = []; function f() { return out.length; }',
        'function f(tags) { const unique_tags = [...new Set(tags)]; return (unique_tags.length === tags.length) ? tags : unique_tags; }',
        // What a nested function returns, a getter's or a callback's, is its own.
        'function f(response) { const out = {page: response.page, get has_prev() { return out.page > 1; }}; return out; }',
        'function f(rows) { const out = []; each(rows, function (row) { return out.push(row); }); return out; }',
    ],
    invalid: [
        {code: 'function f() { const items = []; items.push(1); return items; }', errors: [{messageId: 'name'}]},
        {code: 'function f() { const value = new Map(); value.set(1, 2); return value; }', errors: [{messageId: 'name'}]},
        {code: 'function f() { const out = {}; return out; }', errors: [{messageId: 'direct'}]},
        {code: 'function f() { const out = fetch(); return out; }', errors: [{messageId: 'direct'}]},
        {code: 'async function f() { const out = await fetch(); return out; }', errors: [{messageId: 'direct'}]},
        {code: 'function f() { const result = 42; return result; }', errors: [{messageId: 'direct'}]},
        {code: 'function f(tags) { const out = [...new Set(tags)]; return (out.length === tags.length) ? tags : out; }', errors: [{messageId: 'shape'}]},
        {code: 'function f(rows) { const out = []; out.push(1); return out.join(\'\\n\'); }', errors: [{messageId: 'shape'}]},
        {code: 'function f(config) { const out = stringify(config); return (out === input) ? input : out; }', errors: [{messageId: 'shape'}]},
        {code: 'function f(rows) { const out = []; out.push(1); send(out); }', errors: [{messageId: 'unreturned'}]},
        {code: 'function f(rows) { const out = []; out.push(1); return {out}; }', errors: [{messageId: 'shape'}]},
        {code: 'function f() { const out = []; out.push(1); return {get items() { return out; }}; }', errors: [{messageId: 'unreturned'}]},
        {code: 'function f() { const out = {page: 1, get has_prev() { return out.page > 1; }}; return freeze(out); }', errors: [{messageId: 'shape', column: 80}]},
    ],
});

tester.run('operator-spacing', plugin.rules['operator-spacing'], {
    valid: ['const x = a*b + c/d - e**2;', 'const x = a % 2;', 'const y = Math.floor(i/width);', 'const x = a /* reason */ * b;', 'const x = a/ /x/.test(b);'],
    invalid: [
        {code: 'const x = a * b;', output: 'const x = a*b;', errors: [{messageId: 'tight', column: 13}]},
        {code: 'const x = a+b;', output: 'const x = a + b;', errors: [{messageId: 'space', column: 12}]},
        {code: 'const x = i%width;', output: 'const x = i % width;', errors: [{messageId: 'space', column: 12}]},
        {code: 'const x = a+ b;', output: 'const x = a + b;', errors: [{messageId: 'space', column: 12}]},
        {code: 'const x = a *b;', output: 'const x = a*b;', errors: [{messageId: 'tight', column: 13}]},
        {code: 'x+=2;', output: 'x += 2;', errors: [{messageId: 'space'}]},
        {code: 'const x = a+b-c;', output: 'const x = a + b - c;', errors: [{messageId: 'space', column: 12}, {messageId: 'space', column: 14}]},
    ],
});

tester.run('comment-blank-line', plugin.rules['comment-blank-line'], {
    valid: [
        'function main()\n{\n    a();\n\n    // b\n    b();\n}',
        // It opens its block, a case or the switch itself.
        'function main()\n{\n    // a\n    a();\n}',
        'switch (a) {\n// one\ncase 1:\n    // b\n    b();\n    break;\ncase 2:\n// three\ncase 3:\ndefault:\n    // c\n    c();\n}',
        // It goes on from another comment, one at the end of a line too.
        'function main()\n{\n    a();\n\n    // b,\n    // then c\n    b();\n}',
        'function main()\n{\n    a(); // a,\n         // then b\n    b();\n}',
        // It shares its line with the statement.
        'function main()\n{\n    a(); // a\n    b(); // b\n}',
        // It stands in no block, or inside one statement.
        'const a = 1;\n// b\nconst b = 2;',
        'const items = [\n    a,\n    // b\n    b,\n];',
        'const options = {\n    a: 1,\n    // b\n    b: 2,\n};',
        'class Stream\n{\n    open() {\n    }\n    // b\n    close() {\n    }\n}',
        'function main()\n{\n    if (a) {\n        b();\n    }\n    // or else\n    else {\n        c();\n    }\n}',
        'function main()\n{\n    return a\n        // b\n        && b;\n}',
    ],
    invalid: [
        {code: 'function main()\n{\n    a();\n    // b\n    b();\n}', errors: [{messageId: 'blank', line: 4}]},
        {code: 'function main()\n{\n    a();\n    /* b */\n    b();\n}', errors: [{messageId: 'blank', line: 4}]},
        {code: 'function main()\n{\n    a();\n    // b,\n    // then c\n    b();\n}', errors: [{messageId: 'blank', line: 4}]},
        {code: 'function main()\n{\n    if (a) {\n        b();\n    }\n    // c\n    c();\n}', errors: [{messageId: 'blank', line: 6}]},
        {code: 'function main()\n{\n    a();\n    // nothing left to do\n}', errors: [{messageId: 'blank', line: 4}]},
        {code: 'function main()\n{\n    a(); // a\n    // b\n    b();\n}', errors: [{messageId: 'blank', line: 4}]},
        {code: 'items.map(function (item) {\n    a(item);\n    // b\n    return b(item);\n});', errors: [{messageId: 'blank', line: 3}]},
        {code: 'class Stream\n{\n    static {\n        a();\n        // b\n        b();\n    }\n}', errors: [{messageId: 'blank', line: 5}]},
        {code: 'switch (a) {\ncase 1:\n    b();\n    // c\n    c();\n    break;\n// two\ncase 2:\n    d();\n}', errors: [{messageId: 'blank', line: 4}, {messageId: 'blank', line: 7}]},
    ],
});

test('side-effect requires keep the order they run in and are never rewritten', function () {
    const linter = new Linter();
    const source = "require('z');\nrequire('a');\n\nconst b = require('b');\nconst a = require('a');";
    const result = linter.verifyAndFix(source, [{plugins: {rules: plugin}, rules: {'rules/imports-sorted': 'error'}}]);
    assert.equal(result.output, source);
    assert.equal(result.fixed, false);
    assert.equal(result.messages.length, 1);
    assert.equal(result.messages[0].messageId, 'order');
    assert.equal(result.messages[0].line, 5);
});
