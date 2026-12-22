# Vue • Global methods

Each Vue component will be provided with the following methods:

* `px(value)` for formatting pixel values
* `render_dom_id([name])` for ids unique across components (i.e. when two components call `render_dom_id('foo')` they will get two distinct ids, each the same one at every call)
* `emit_input(value)` for returning value from input

```
Vue.mixin({
    methods: {
        px: function (value) {
            return value ? `${value}px` : '0';
        },
        // Generated ids are bound to current element. They are
        // necessary for `id` and `label[for]` attributes: the same
        // name gives the same id at every call, so a label finds its
        // input. The method is not named `id`, an attribute which
        // naturally can be specified for each element, nor `uid`: a
        // component which takes a record's `uid` would lose it to
        // the method.
        // https://github.com/vuejs/vue/issues/5886
        // https://github.com/vuejs/vue/issues/4958
        // `_uid` is a private Vue 2 internal; Vue 3 has no such field.
        render_dom_id: function (name) {
            return name ? `c${this._uid}_${name}` : `c${this._uid}`;
        },
        // for inputs
        emit_input: function (value) {
            this.$emit('input', value);
        },
    },
});
```

A project whose mixin still names this method `uid` renames it and its calls
in one change. Until then its templates call `uid()`, and none of its
components has a prop or data named `uid`: the two would meet, and one would
be lost.
