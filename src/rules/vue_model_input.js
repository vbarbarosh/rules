function vue_model_input(context)
{
    const services = context.sourceCode.parserServices;
    if (!services.defineTemplateBodyVisitor) {
        return {};
    }
    return services.defineTemplateBodyVisitor({
        'VStartTag:has(> VAttribute[directive=true][key.name.name="model"]) > VAttribute[directive=true][key.name.name="on"][key.argument.name="input"]': function (node) {
            context.report({node, messageId: 'both'});
        },
    });
}

module.exports = {
    meta: {
        type: 'problem',
        docs: {codes: ['VUE-28']},
        schema: [],
        messages: {both: 'v-model and v-on:input never stand together: v-bind:value takes the place of v-model, and the handler sets the value.'},
    },
    create: vue_model_input,
};
