const plugin = require('../src/plugin');
const test = require('node:test');
const vue_parser = require('vue-eslint-parser');
const {RuleTester} = require('eslint');

RuleTester.describe = test.describe;
RuleTester.it = test.it;

const tester = new RuleTester({languageOptions: {parser: vue_parser, ecmaVersion: 'latest', sourceType: 'module'}});

tester.run('operator-spacing', plugin.rules['operator-spacing'], {
    valid: [
        '<template><div v-bind:style="{left: px(i*HEIGHT)}" v-bind:max="(count - 1)" v-on:click="x = a/2" /></template>',
        '<template><p>{{ a /* reason */ * b }} a * b</p></template>',
    ],
    invalid: [
        {code: '<template><div v-bind:max="(count-1)" /></template>', output: '<template><div v-bind:max="(count - 1)" /></template>', errors: [{messageId: 'space', column: 34}]},
        {code: '<template><p>{{ scale * 100 }}%</p></template>', output: '<template><p>{{ scale*100 }}%</p></template>', errors: [{messageId: 'tight', column: 23}]},
        {code: '<template><p v-on:click="x=1" /></template>\n<script>\n    const a = b / 2;\n</script>', output: '<template><p v-on:click="x = 1" /></template>\n<script>\n    const a = b/2;\n</script>', errors: [{messageId: 'space', line: 1}, {messageId: 'tight', line: 3}]},
    ],
});

tester.run('async-awaited', plugin.rules['async-awaited'], {
    valid: [
        render_component('created: async function () { await this.save(); }, methods: {save: async function () {}}'),
        render_component('methods: {save: async function () {}, both: async function () { this.saving = this.save(); await Promise.all([this.save(), this.saving]); return this.save(); }}'),
        render_component('methods: {save: async function () {}, leave: function () { this.save().catch(ignore); }}'),
        render_component('methods: {save: function () {}, leave: function () { this.save(); this.load(); }}'),
        render_component('methods: {save: async function () {}, leave: function () { this.api.save(); api.save(); this[save](); }}'),
        render_component('methods: {[save]: async function () {}, leave: function () { this.save(); }}'),
        render_component('methods: {save: async function () {}, leave: function () { const {api} = this; api.save(); }}'),
        // The object made inside a method has a `this` and a `save` of its own
        render_component('methods: {save: async function () {}, leave: function () { return {save: function () {}, done: function () { this.save(); }}; }}'),
        render_component('methods: {save: async function () {}, leave: function () { return {save: function () {}, done: once(function () { this.save(); })}; }}'),
        '<script>\nconst leave = () => { this.save(); };\nexport default {methods: {save: async function () {}}};\n</script>',
    ],
    invalid: [
        {code: render_component('methods: {save: async function () {}, leave: function () { this.save(); this.$emit(\'close\'); }}'), errors: [{messageId: 'await', data: {name: 'this.save'}}]},
        {code: render_component('created: function () { this.load(); }, watch: {uid: {immediate: true, handler: function () { this.load(); }}}, methods: {\'load\': async function () {}}'), errors: 2},
        {code: render_component('methods: {async save() {}, leave() { if (this.is_changed) { this.save?.(); } }}'), errors: 1},
        // A method made by a call is the component's too
        {code: render_component('methods: {save: async function () {}, type: debounce(function () { this.save(); }, 300)}'), errors: [{messageId: 'await', data: {name: 'this.save'}}]},
        {code: render_component('methods: {save: async function () {}, leave: function () { const _this = this; setTimeout(function () { _this.save(); }); setTimeout(() => { this.save(); }); }}'), errors: [{data: {name: '_this.save'}}, {data: {name: 'this.save'}}].map(v => ({messageId: 'await', ...v}))},
    ],
});

tester.run('vue-handler-return', plugin.rules['vue-handler-return'], {
    valid: [
        render_component('methods: {click_save: async function () { if (!this.is_changed) { return; } await this.save(); }}', 'v-on:click="click_save"'),
        render_component('methods: {click_save: function () { this.uids = this.items.filter(v => v.uid).map(function (item) { return item.uid; }); }}', 'v-on:click="click_save"'),
        render_component('methods: {title: function () { return this.name; }}', 'v-bind:title="title()" v-on:click="click_save"'),
        render_component('methods: {next_page: function (page) { return page + 1; }}', 'v-on:click="page = next_page(page)"'),
        render_component('methods: {return: function () { return 1; }}', 'v-on:click="modal.return(false)"'),
        // Asked before the handler is called, its answer is used
        render_component('methods: {can_open: function () { return this.uid; }}', 'v-on:click="can_open() && open()" v-on:keydown="can_open() ? open() : null"'),
        render_component('data: function () { return {}; }', 'v-on:click="data" v-on:input="" v-on:change'),
        render_component('methods: {[click_save]: function () { return 1; }}', 'v-on:click="click_save"'),
        // Called while the template is drawn: what it returns are the listeners
        render_component('methods: {row_listeners: function (row) { return {click: () => this.$emit(\'pick\', row)}; }}', 'v-on="row_listeners(row)"'),
        render_component('methods: {listener_of: function (row) { return () => this.$emit(\'pick\', row); }}', 'v-on="{click: listener_of(row), keydown: is_open ? listener_of(row) : null}"'),
        '<script>\nexport default {methods: {click_save: function () { return 1; }}};\n</script>',
    ],
    invalid: [
        {code: render_component('methods: {click_save: function () { return this.save(); }}', 'v-on:click="click_save"'), errors: [{messageId: 'value', data: {name: 'click_save'}, line: 3}]},
        {code: render_component('methods: {click_row: async function (row) { if (row.is_open) { return false; } return await this.open(row); }}', 'v-on:click="click_row(row)"'), errors: 2},
        {code: render_component('methods: {pick() { return this.item; }}', '@click="pick" @picked.once="pick()"'), errors: 1},
        {code: render_component('methods: {pick: function () { return 1; }}', 'v-on:picked="v => pick(v)"'), errors: 1},
        {code: render_component('methods: {pick: function () { return 1; }}', 'v-on:click="is_open = false; pick()"'), errors: 1},
        {code: render_component('methods: {pick: function () { return 1; }}', 'v-on:click="is_open && pick()"'), errors: 1},
        {code: render_component('methods: {open: function () { return 1; }, close: function () { return 2; }}', 'v-on:click="is_open ? close() : open()"'), errors: 2},
        {code: render_component('methods: {pick: function () { return 1; }, drop: function () { return 2; }}', 'v-on:click="() => { pick(); }" v-on:drop="function (event) { drop(event); }"'), errors: 2},
        {code: render_component('methods: {\'start\': function () { return 1; }, stop: function () { return 2; }}', 'v-on="{mousedown: start, mouseup: stop}"'), errors: 2},
        {code: render_component('methods: {pick: function () { return 1; }, drop: function () { return 2; }}', 'v-on="is_open ? {click: v => pick(v)} : {drop: function (event) { drop(event); }}"'), errors: 2},
        {code: '<template><b v-on:click="click_save" /></template>\n<script>\nconst app_save = {methods: {click_save: function () { return 1; }}};\nexport default app_save;\n</script>', errors: 1},
    ],
});

tester.run('vue-model-input', plugin.rules['vue-model-input'], {
    valid: [
        '<template><input v-model="title" /></template>',
        '<template><input v-on:input="input_query" v-bind:value="query" /></template>',
        '<template><input v-model="title" v-on:keydown="keydown" v-on:change="change_title" /></template>',
        // Each on an element of its own
        '<template><form v-on:input="mark_changed"><input v-model="title" /></form></template>',
        '<template><input v-model="title" v-on="listeners" v-on:[input]="input_title" /></template>',
    ],
    invalid: [
        {code: '<template><input v-model="query" v-on:input="input_query" /></template>', errors: [{messageId: 'both', column: 34}]},
        {code: '<template><textarea v-on:input.once="input_query" v-model.trim="query" /></template>', errors: 1},
        {code: '<template><app-input-string v-model="query" @input="input_query" /></template>', errors: 1},
        {code: '<template><p><input v-for="item in items" v-bind:key="item.uid" v-model="item.title" v-on:input="input_title(item)" /></p></template>', errors: 1},
    ],
});

tester.run('vue-public-method', plugin.rules['vue-public-method'], {
    valid: [
        render_component('created: async function () { await this.refresh(); }, methods: {card_body__refresh: async function () { await this.refresh(); }, refresh: async function () {}}', 'v-on:click="refresh"'),
        render_component('methods: {card_page__show: function () { this.$refs.body.card_body__refresh(); this.card_body.card_body__refresh(); }}', 'v-on:click="$refs.body.card_body__refresh()"'),
        // A tree's node calls the ones in it: others, of its own kind
        render_component('methods: {tree_node__close: function () { this.$refs.child.tree_node__close(); this.parent.tree_node__close(); }}', 'v-on:click="$refs.child.tree_node__close()"'),
        render_component('created: function () { this.__init(); }, methods: {__init: function () {}}', 'v-on:click="__init"'),
        render_component('methods: {\'card_body__refresh\': function () { this.$emit(\'card_body__refresh\'); }}'),
        // Handed to the components inside, by itself: they call it
        render_component('provide: function () { return {card_map__marker_add: this.card_map__marker_add}; }, methods: {card_map__marker_add: function () {}}'),
        render_component('provide: function () { const _this = this; return {card_map: {marker_add: _this.card_map__marker_add}}; }, methods: {card_map__marker_add: function () {}}'),
        render_component('data: function () { return {card_body__uid: null}; }, watch: {card_body__uid: \'refresh\'}, methods: {refresh: function () { this.card_body__uid = 1; }}', 'v-bind:title="card_body__uid"'),
    ],
    invalid: [
        {code: render_component('created: async function () { await this.card_body__refresh(); }, methods: {card_body__refresh: async function () {}}'), errors: [{messageId: 'own', data: {name: 'card_body__refresh'}, line: 3}]},
        {code: render_component('computed: {rows: function () { return this.card_body__rows(); }}, methods: {card_body__rows: function () { return []; }}'), errors: 1},
        {code: render_component('methods: {card_body__open: function () { this.card_body__refresh(); }, card_body__refresh: function () {}}'), errors: [{messageId: 'own', data: {name: 'card_body__refresh'}}]},
        {code: render_component('methods: {card_body__refresh: function () {}, listen: function () { const _this = this; window.addEventListener(\'focus\', this.card_body__refresh); setTimeout(function () { _this.card_body__refresh(); }); }}'), errors: 2},
        {code: render_component('methods: {card_body__refresh: function () {}, search: debounce(function () { this.card_body__refresh(); }, 300)}'), errors: 1},
        {code: render_component('watch: {uid: \'card_body__refresh\', page: {immediate: true, handler: \'card_body__refresh\'}}, methods: {card_body__refresh: function () {}}'), errors: 2},
        {code: render_component('methods: {card_body__refresh: function () {}}', 'v-on:click="card_body__refresh"'), errors: [{messageId: 'own', data: {name: 'card_body__refresh'}, line: 1, column: 26}]},
        {code: render_component('methods: {card_body__refresh: function () {}}', 'v-on:click="is_open = false; card_body__refresh()" v-on:focus="this.card_body__refresh()"'), errors: 2},
        {code: render_component('methods: {\'card_body__title\': function () { return this.title; }}', 'v-bind:title="card_body__title()"'), errors: 1},
        {code: render_component('methods: {card_body__refresh}', 'v-on:click="card_body__refresh"'), errors: 1},
        // Called there, not handed over
        {code: render_component('provide: function () { return {count: this.card_map__count(), later: once(this.card_map__count)}; }, methods: {card_map__count: function () { return 1; }}'), errors: 2},
        {code: render_component('data: function () { return {add: this.card_map__marker_add}; }, methods: {card_map__marker_add: function () {}}'), errors: 1},
    ],
});

tester.run('vue-class-order', plugin.rules['vue-class-order'], {
    valid: [
        '<template><div class="flex-row-c gap5 ph10 pv5 w100 br4 fs11 fw5 lh12 nowrap app-shadow #-foo #-active" /></template>',
        '<template><div class="rel flex-row flex-align-center gap10 mt10 ww hh oh cur-pointer uc #-foo" /></template>',
        '<template><div class="fs12 modal-hotkeys--key el-popper" /></template>',
        '<template><div class="db w80 h80 br4 fit-cover cur-pointer app-background #-preset-img" /></template>',
        '<template><div class="fluid p30 xpt app-scrollbars-light #-grid" /></template>',
        '<template><div class="abs t0 l10n w100 z2 xborder-ht white o75 ellipsis" /></template>',
        '<template><div class="flex-static w20 h20 vb-color-gray1" /></template>',
        '<template><div class="flex-noshrink xfw w150" /></template>',
        '<template><div class="fluid flex-row gap10 oa" /></template>',
        '<template><div class="flex-noshrink flex-row-center gap6 w90" /></template>',
        '<template><div class="flex-row flex-align-center gap10 mt10" /></template>',
        '<template><div class="grow hsplit" /></template>',
        '<template><div class="fw5 fs14 lh22 vm nowrap" /></template>',
        '<template><div class="w35 r" /></template>',
        '<template><div class="vb-border xborder-ht" /></template>',
        '<template><div class="xm ml5" /><div class="m5 xml" /></template>',
        '<template><div v-bind:class="[\'flex-row-c\', \'gap5\', \'app-shadow\', active ? \'#-foo\' : \'#-bar\']" /></template>',
        '<template><div v-bind:class="{\'app-shadow\': shadow, \'#-foo\': active}" /></template>',
        {code: '<template><div class="custom-shadow #-foo" /></template>', options: [{app_prefixes: ['custom-']}]},
        {code: '<template><div v-bind:class="classes" /></template>', options: [{check_dynamic: false}]},
    ],
    invalid: [
        {code: '<template><div class="#-foo app-shadow" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="flex-align-center mt10 flex-row" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="ww oh mt10" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="uc cur-pointer" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="lh22 fs14" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="mt10 z2 ph5" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="app-shadow w100" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="pv5 ph10" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="flex-row fluid gap10 oa" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="w12 h12 mr5 flex-noshrink" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div class="flex-row flex-align-center mt10 gap10" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div v-bind:class="active ? \'#-foo app-shadow\' : \'app-shadow #-bar\'" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div v-bind:class="[\'#-foo\', \'app-shadow\']" /></template>', errors: [{messageId: 'order'}]},
        {code: '<template><div v-bind:class="classes" /></template>', errors: [{messageId: 'dynamic'}]},
        {code: '<template><div v-bind:class="{[name]: enabled}" /></template>', errors: [{messageId: 'dynamic'}]},
    ],
});

tester.run('vue-layout-classes', plugin.rules['vue-layout-classes'], {
    valid: [
        '<template><div class="flex-row-c gap5 app-shadow #-foo" /></template>',
        '<template><div class="grid-foo gap5" /><div class="flex-col gap10" /></template>',
        '<template><div class="hsplit"><div class="fluid" /></div></template>',
        '<template><div class="flex-row"><template v-if="ready"><div class="flex-fluid" /></template></div></template>',
        '<template><div class="mg5" /></template>',
        {code: '<template><div class="my-layout gap5" /></template>', options: [{layout_patterns: ['^my-layout$']}]},
        '<template><div class="flex-row flex-align-center flex-justify-between gap10" /></template>',
        '<template><div class="flex-row-center flex-justify-between gap8 min-w0 nowrap" /></template>',
        '<template><div class="fluid flex-row gap10 oa" /></template>',
        '<template><div class="flex-noshrink grid-foo gap5" /></template>',
    ],
    invalid: [
        {code: '<template><div class="gap5" /></template>', errors: [{messageId: 'gap'}]},
        {code: '<template><div class="flex-row-c app-shadow gap5" /></template>', errors: [{messageId: 'gap'}]},
        {code: '<template><div class="flex-row flex-align-center mt10 gap10" /></template>', errors: [{messageId: 'gap'}]},
        {code: '<template><div class="flex-row fluid gap10 oa" /></template>', errors: [{messageId: 'gap'}]},
        {code: '<template><div class="grid-foo flex-wrap" /></template>', errors: [{messageId: 'grid_flex'}]},
        {code: '<template><div class="flex-row grid-foo gap5" /></template>', errors: [{messageId: 'grid_flex'}]},
        {code: '<template><div class="flex-align-center gap10" /></template>', errors: [{messageId: 'gap'}]},
        {code: '<template><div class="flex-col mg5 mi5" /></template>', errors: [{messageId: 'margin'}, {messageId: 'margin'}]},
        {code: '<template><div class="flex-row"><div class="fluid" /></div></template>', errors: [{messageId: 'fluid'}]},
        {code: '<template><div class="vsplit"><div class="flex-fluid" /></div></template>', errors: [{messageId: 'fluid'}]},
        {code: '<template><div v-bind:class="[ready && \'flex-row\', \'gap5\']" /></template>', errors: [{messageId: 'gap'}]},
    ],
});

tester.run('vue-hashtag-syntax', plugin.rules['vue-hashtag-syntax'], {
    valid: [
        '<template><div class="#-foo" popper-class="#-popper" card_class="#-card" /></template>',
        '<template><div v-bind:class="{\'#-foo\': ready}" /></template>',
        '<script>document.querySelector(\'.#-foo\');</script>',
    ],
    invalid: [
        {code: '<template><div class=\'#-foo\' /></template>', errors: [{messageId: 'template'}]},
        {code: '<template><div class = "#-foo" /></template>', errors: [{messageId: 'template'}]},
        {code: '<template><div class-name="#-foo" /></template>', errors: [{messageId: 'template'}]},
        {code: '<script>const cls = \'#-foo\';</script>', errors: [{messageId: 'script'}]},
        {code: '<script>document.querySelector(".#-foo");</script>', errors: [{messageId: 'script'}]},
        {code: '<script>document.querySelector(\'.#-foo .#-bar\');</script>', errors: [{messageId: 'script'}]},
        {code: '<script>const cls = `#-${state}`;</script>', errors: [{messageId: 'script'}]},
    ],
});

tester.run('vue-local-class-style', plugin.rules['vue-local-class-style'], {
    valid: [
        '<template><div class="#-foo" /></template><style>.#-foo { color: red; }</style>',
        '<template><div class="#-foo" /></template><style lang="sass">\n.#-foo\n    @include app-border-b\n</style>',
        '<template><div class="#-foo" /></template><style lang="scss">.#-foo { &:hover { color: red; } }</style>',
        '<template><div class="#-foo-bar" /></template><style lang="sass">\n.#-foo\n    &-bar\n        color: red\n</style>',
        '<template><div class="#-foo" /></template><style>@media (min-width: 1px) { .#-foo, .#-bar { color: red; } }</style>',
        '<template><div class="#-foo" /></template><style>.global { color: red; }</style><style scoped>.#-foo { color: blue; }</style>',
        '<template><div v-bind:class="{\'#-active\': active}" /></template><style>.#-active { opacity: 1; }</style>',
        '<template><div class="gap5 app-shadow" /></template>',
        '<script>document.querySelector(\'.#-foo\');</script><style>.#-foo { color: red; }</style>',
        '<template><div class="#-foo" /></template><style lang="sass">\n.#-foo\n    animation: pulse 1s\n@keyframes pulse\n    0%, 50%\n        opacity: 0\n    100%\n        opacity: 1\n</style>',
        '<template><div class="#-foo" /></template><style>.#-foo { animation: pulse 1s; } @-webkit-keyframes pulse { 0% { opacity: 0; } 100% { opacity: 1; } }</style>',
        '<template><div class="#-foo" /></template><style lang="scss">.#-foo { animation: pulse 1s; } @keyframes pulse { 0% { opacity: 0; } 100% { opacity: 1; } }</style>',
        '<template><div class="gap5" /></template><style lang="sass">\n@for $i from 1 through 3\n    .gap#{$i}\n        gap: #{$i}px\n</style>',
        '<template><div class="gap5" /></template><style src="./style.css" />',
    ],
    invalid: [
        {code: '<template><div class="#-foo" /></template>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style lang="sass">\n@for $i from 1 through 3\n    .gap#{$i}\n        gap: #{$i}px\n</style>', errors: [{messageId: 'parse'}]},
        {code: '<template><div class="#-foo" /></template><style>.#-foo { /* empty */ }</style>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style>/* .#-foo {} */ .bar { content: ".#-foo"; }</style>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style>.bar:not(.#-foo) { color: red; }</style>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style lang="scss">.#-foo { &-bar { color: red; } }</style>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style lang="sass">\n.#-foo\n    $unused: red\n</style>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style src="./style.css" />', errors: [{messageId: 'parse'}]},
        {code: '<template><div class="#-foo" /></template><style lang="less">.#-foo { color: red; }</style>', errors: [{messageId: 'parse'}]},
        {code: '<template><div class="#-foo" /></template><style>.#-foo {', errors: [{messageId: 'parse'}]},
        {code: '<script>document.querySelector(\'.#-foo\');</script>', errors: [{messageId: 'missing'}]},
        {code: '<template><div class="#-foo" /></template><style lang="scss">@mixin unused { .#-foo { color: red; } }</style>', errors: [{messageId: 'missing'}]},
    ],
});

tester.run('vue-style-conventions', plugin.rules['vue-style-conventions'], {
    valid: [
        '<style lang="sass">\n.#-foo\n    @include app-transition(color)\n    color: red\n    &:hover\n        color: blue\n</style>',
        '<style lang="scss">@import "base"; .#-foo { @include app-transition-fast(color); color: red; }</style>',
        '<style lang="scss">@mixin app-transition($props...) { transition: $props; }</style>',
        '<style lang="scss">.#-foo:hover, .#-foo.active { @include app-transition(color); }</style>',
        '<style lang="sass">\n$size: 10px\n@include smx(\'xp\')\n@include smx(\'xm\')\n</style>',
        '<style lang="sass">\n.#-foo\n    $size: 10px\n    @include app-border-b\n    width: $size\n</style>',
        '<style lang="sass">\n    .#-foo\n        @include app-transition(color)\n        color: red\n</style>',
        '<style lang="scss">@mixin app-card { color: red; @include app-border-b; }</style>',
        {code: '<style lang="scss">@mixin vb-transition($props...) { transition: $props; }</style>', options: [{app_prefixes: ['vb-']}]},
        {code: '<style lang="scss">.#-foo { @include vb-transition-fast(color); color: red; }</style>', options: [{app_prefixes: ['vb-', 'app-']}]},
    ],
    invalid: [
        {code: '<style lang="sass">\n.#-foo\n    color: red\n    @include app-transition(color)\n</style>', errors: [{messageId: 'include'}]},
        {code: '<style lang="sass">\n    .#-foo\n        color: red\n        @include app-transition(color)\n</style>', errors: [{messageId: 'include', line: 4, column: 9}]},
        {code: '<style lang="scss">.#-foo { color: red; @include app-border-b; }</style>', errors: [{messageId: 'include'}]},
        {code: '<style>.foo { transition: all 1s; }</style>', errors: [{messageId: 'transition', data: {mixin: 'app-transition'}}]},
        {code: '<style>.foo { transition: all 1s; }</style>', options: [{app_prefixes: ['vb-']}], errors: [{messageId: 'transition', data: {mixin: 'vb-transition'}}]},
        {code: '<style lang="scss">@mixin app-transition($props...) { transition: $props; }</style>', options: [{app_prefixes: ['vb-']}], errors: [{messageId: 'transition', data: {mixin: 'vb-transition'}}]},
        {code: '<style lang="scss">.#-foo { @include vb-transition(all); }</style>', options: [{app_prefixes: ['vb-']}], errors: [{messageId: 'all'}]},
        {code: '<style lang="scss">.#-foo { @include app-transition(all); }</style>', errors: [{messageId: 'all'}]},
        {code: '<style lang="scss">.foo { color: red; } @import "base";</style>', errors: [{messageId: 'import'}]},
    ],
});

tester.run('style-rule-format', plugin.rules['style-rule-format'], {
    valid: [
        '<style>\n.a,\n.b {\n    color: red;\n}\n\n.c {\n    color: blue;\n}\n</style>',
        '<style>\n.a:is(.b, .c) {\n    color: red;\n}\n\n[data-x="a, b"] {\n    color: blue;\n}\n</style>',
        '<style>\n.a {\n    color: red;\n}\n\n/* the next part */\n.b {\n    color: blue;\n}\n</style>',
        '<style>\n@media (min-width: 1px) {\n    .a {\n        color: red;\n    }\n\n    .b {\n        color: blue;\n    }\n}\n</style>',
        '<style>\n@keyframes pulse {\n    0%, 50% {\n        opacity: 0;\n    }\n    100% {\n        opacity: 1;\n    }\n}\n</style>',
        '<style lang="scss">\n.a {\n    color: red;\n    &:hover {\n        color: blue;\n    }\n}\n</style>',
        '<style lang="scss">\n.a {\n    @if $x {\n        color: red;\n    } @else {\n        color: blue;\n    }\n}\n</style>',
        '<style lang="sass">\n.a,\n.b\n    color: red\n\n.c\n    color: blue\n</style>',
        '<style lang="sass">\n@keyframes pulse\n    0%, 50%\n        opacity: 0\n    100%\n        opacity: 1\n</style>',
        '<style lang="sass">\n    .a,\n    .b\n        color: red\n\n    .c\n        color: blue\n</style>',
    ],
    invalid: [
        {code: '<style>\n.a, .b {\n    color: red;\n}\n</style>', errors: [{messageId: 'selectors', line: 2, column: 1}]},
        {code: '<style>\n.a\n, .b {\n    color: red;\n}\n</style>', errors: [{messageId: 'selectors', line: 2}]},
        {code: '<style>\n.a {\n    color: red;\n}\n.b {\n    color: blue;\n}\n</style>', errors: [{messageId: 'blank', data: {count: 'none'}, line: 5}]},
        {code: '<style>\n.a {\n    color: red;\n}\n\n\n.b {\n    color: blue;\n}\n</style>', errors: [{messageId: 'blank', data: {count: '2'}, line: 7}]},
        {code: '<style>\n.a { color: red; } .b { color: blue; }\n</style>', errors: [{messageId: 'blank', data: {count: 'none'}, line: 2}]},
        {code: '<style>\n.a {\n    color: red;\n}\n/* the next part */\n.b {\n    color: blue;\n}\n</style>', errors: [{messageId: 'blank', line: 5}]},
        {code: '<style lang="scss">\n.a {\n    &:hover {\n        color: red;\n    }\n    &:focus {\n        color: blue;\n    }\n}\n</style>', errors: [{messageId: 'blank', line: 6, column: 5}]},
        {code: '<style lang="sass">\n.a, .b\n    color: red\n.c\n    color: blue\n</style>', errors: [{messageId: 'selectors', line: 2}, {messageId: 'blank', line: 4}]},
        {code: '<style lang="sass">\n    .a, .b\n        color: red\n    .c\n        color: blue\n</style>', errors: [{messageId: 'selectors', line: 2, column: 5}, {messageId: 'blank', line: 4, column: 5}]},
    ],
});

// A component of these options, its template one element with these attributes
function render_component(options, attributes = '')
{
    return `<template><b ${attributes} /></template>\n<script>\nexport default {${options}};\n</script>`;
}
