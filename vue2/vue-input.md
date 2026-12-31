# Vue • Inputs

In general, anything which takes data from an user is called **input**
and should work as a normal **INPUT** element:

1. it should take data from `value` property
2. it should emit **input** event
3. it should respect **disabled** state
4. it should respect `readonly` attribute
5. it should react to clicks on associated **LABEL** element
6. it should react to mouse hover events from associated **LABEL** element
7. it should inject and use `app_form_input_id` value
8. it should get focus using *TAB* key

Avoid generic **inputs** (those with a lot of properties like `min`,
`max`, `step`, etc).

## v-model, or v-on:input

`v-model` and `v-on:input` never stand together on one element.

    <input v-model="query" v-on:input="input_query" />   not this

Where the changes of a field have to be followed, the pair `v-bind:value` and
`v-on:input` takes the place of `v-model`, and the handler sets the value
itself:

    <input v-on:input="input_query" v-bind:value="query" />

    input_query: async function (event) {
        this.query = event.target.value;
        await this.refresh();
    },

A field that only keeps its value takes `v-model`:

    <input v-model="title" />

With both, the handler may read an old value. While a word is composed, as in
Japanese or Chinese, `v-on:input` comes at each key and `v-model` waits until
the word is done, in Vue 2 and in Vue 3: `this.query` is still what it was
before the word.

A component passes its value, not an event: `this.query = query`. A component
of Vue 3 that takes `modelValue` has the pair under other names,
`v-bind:model-value` and `v-on:update:model-value`.
