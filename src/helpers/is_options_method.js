// A function written straight into a literal `methods: {...}` table.
function is_options_method(node)
{
    const property = node.parent;
    const table = property?.parent;
    const option = table?.parent;
    if ((property?.type !== 'Property') || (property.value !== node) || (table?.type !== 'ObjectExpression') || (option?.type !== 'Property') || (option.value !== table)) {
        return false;
    }
    if (option.key.type === 'Identifier') {
        return !option.computed && (option.key.name === 'methods');
    }
    if (option.key.type === 'TemplateLiteral') {
        return (option.key.expressions.length === 0) && (option.key.quasis[0].value.cooked === 'methods');
    }
    return (option.key.type === 'Literal') && (option.key.value === 'methods');
}

module.exports = is_options_method;
