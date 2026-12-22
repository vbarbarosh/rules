const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('the documented Vue px helper returns strings for dimensions and empty values', function () {
    const methods = mixin_methods_read();
    for (const value of [0, null, undefined, false, '', NaN]) {
        assert.equal(methods.px(value), '0');
    }
    for (const [value, expected] of [[10, '10px'], [-1, '-1px'], [1.5, '1.5px']]) {
        assert.equal(methods.px(value), expected);
    }
});

test('the documented ids are one per name in a component and distinct across components', function () {
    const methods = mixin_methods_read();
    assert.equal(methods.render_dom_id.call({_uid: 1}, 'email'), 'c1_email');
    assert.equal(methods.render_dom_id.call({_uid: 1}, 'email'), 'c1_email');
    assert.equal(methods.render_dom_id.call({_uid: 2}, 'email'), 'c2_email');
    assert.equal(methods.render_dom_id.call({_uid: 1}), 'c1');
});

test('the documented mixin leaves id and uid to the components', function () {
    const names = Object.keys(mixin_methods_read());
    assert.ok(names.includes('render_dom_id'));
    assert.deepEqual(names.filter(v => ['id', 'uid'].includes(v)), []);
});

function mixin_methods_read()
{
    let methods;

    const markdown = fs.readFileSync(path.join(__dirname, '../vue2/vue-globals.md'), 'utf8');
    const source = markdown.match(/```\n([\s\S]*?)\n```/)[1];
    vm.runInNewContext(source, {Vue: {mixin}});
    return methods;

    function mixin(options) {
        methods = options.methods;
    }
}
