# Vue • Components

Component options keep one order:

    props
    inject
    provide
    mixins
    data
    computed
    watch
    methods
    beforeCreate
    created
    beforeDestroy
    destroyed
    beforeMount
    mounted
    beforeUpdate
    updated
    activated
    deactivated
    errorCaptured

The lifecycle hooks come last, two by two: creating, destroying, mounting,
updating, activating, then `errorCaptured` at the end.

## Methods

Component methods keep one order:

    methods: {
        card_header__foo: function () {
            // ...
        },
        format_bytes,
        format_size,
        refresh: async function () {
            // ...
        },
        format_title: function () {
            // ...
        },
    },

1. On the very top, the component's [public methods](#public-methods), the
   ones called from outside it: the first lines say what it offers to
   others.
2. Then the functions the template needs that are written in other modules:
   listed by name, one after another.
3. Then `refresh`, its parts `refresh_<part>` with it.
4. Then the component's own methods.

A `format_title` written in the component stands below `refresh`, not up
with the listed `format_bytes`. The listed names are no family's run
(FILE-26): they are written elsewhere and only named here. Among the
component's own methods a family stays unbroken as everywhere.

## Public methods

A method called from outside its component is public: through `$refs`, an
injection, or a field that holds the component. Its name starts with the
component's name, then two underscores:

    <component_name>__<method_name>

    card-header.vue → card_header → card_header__foo
    card-body.vue   → card_body   → card_body__foo

In `card-header.vue`, and in the component that calls it:

    methods: {
        card_header__foo: function () {
            // ...
        },
    },

    this.$refs.header.foo();                ✗ no
    this.$refs.header.card_header__foo();   ✓ yes

`$refs.header` does not say which component stands there; the method's name
does. One search for `card_header__foo` finds the method and every call of
it, while `foo` may be a method of any component. And whoever changes
`card-header.vue` sees which of its methods are called from outside: Vue
marks none of them.

1. **Public methods stand first in `methods`,** above the listed names too.
   One below them is called in its component alone: it can be renamed, or
   its arguments changed, by reading that one file.
2. **Only others call a public method.** The component itself never does,
   neither in its script nor in its template. What it needs too is a plain
   method that does the work, and the public one is a thin wrapper over
   it. In `card-body.vue`:

       methods: {
           card_body__refresh: async function () {
               await this.refresh();
           },
           refresh: async function () {
               // ...
           },
       },
       created: async function () {
           await this.card_body__refresh();   ✗ no
           await this.refresh();              ✓ yes
       },

   The prefix says that others call the method; a plain name, that only
   this file does. Called from both sides, the name says neither. So a
   search of `card-body.vue` for `card_body__` finds the definitions of
   its public methods, and nothing else.
3. **No wrapper without need.** A public method that only others call does
   the work itself, as `card_header__foo` does. Once the component needs it
   too, the work moves into a plain method, and those who call the public
   one notice nothing.
4. **A handler keeps its name** (VUE-16), and nobody calls it from outside.
   What the parent needs too is a plain method, `approve`, which
   `click_approve` and `card_header__approve` both call.
5. **An element and a library's component keep the names they have:**
   `this.$refs.email.focus()` is right for an `<input>` and for an
   `<el-input>`. With the ref on a component of the project, it is
   `this.$refs.email.app_input_email__focus()`.
6. **A caller that cannot know which component it holds** calls one name
   that all of them have, after their kind. It stands first in `methods`
   too:

       <component v-bind:is="`input-${kind}`" ref="input" />

       this.$refs.input.input_focus();   // in every input-*.vue

   A component provided under another's key takes that one's names, for the
   same reason.

⚠️ After the component is renamed, rename its public methods.

## Event handlers

An event handler is named after the UI part it is bound to:

    <button v-on:click="click_approve">
        Approve
    </button>

    <button v-on:click="click_some_long_name_here">
        Some long name here
    </button>

For icons, after the icon:

    <button v-on:click="click_icon_archive">
        <svg-icon-archive />
    </button>

    <button v-on:click="click_icon_ai_analyze">
        <svg-icon-ai-analyze />
    </button>

⚠️ After the text or icon is changed, rename the corresponding event handler.

A handler returns nothing:

    click_refresh: function () {
        return this.refresh();   ✗ no
    },

    click_refresh: async function () {
        await this.refresh();    ✓ yes
    },

A click takes no answer, and a `return` with a value makes the reader look
for who does. An async function the handler calls is awaited (FLOW-17), so
the handler is `async`. Its error reaches Vue's `errorHandler`, the one
handler of ERR-01, just as from the `return` (Vue 2.6 and later). From the
call alone, `this.refresh();`, it goes past Vue.

1. **A bare `return;` still leaves early** (FN-15), after an awaited call
   too:

       click_row: async function (row) {
           if (this.is_selecting) {
               await this.row_toggle(row);
               return;
           }
           await this.row_open(row);
       },

2. **`return false` stops no event,** as it did in jQuery:
   `v-on:click.prevent` and `v-on:click.stop` do, in the template.

## Splitting an app into components

A piece the screen shows in more than one place is a component of its own,
used in each place. A badge is the common case: a small pill that says a
state, as In progress, No reply yet, Filing, New, Done, Draft or Pinned.

Never the same markup and classes copied into every place that shows it:

    <span class="flex-row-cl gap5 ph10 br999 fs12 nowrap #-reply #-reply-working">
        <span class="#-pulse" />
        In progress {{ detail }}
    </span>

One component, used everywhere:

    <badge-in-progress v-bind:detail="detail" />

A component is named kind first, `<kind>-<what it says>`, as icons are
`svg-icon-*`. Sorted by name, a kind sits together:

    badge-filing
    badge-in-progress
    badge-no-reply

What changes from place to place goes in as a prop: a count (`3 new`), a
time (`for 4 h`), a plan's progress (`3/6`). A variant is a suffix,
`badge-in-progress-sm`, never a second copy written by hand.

The look a kind shares comes from one Sass mixin; each component sets only
its own colours:

    .#-root
        @include app-badge
        background: var(--accent-soft)
        color: var(--accent)

⚠️ With the badge copied into eight places, a change of its mark reached some
of them and missed the others. One component per badge is one change, seen
everywhere.
