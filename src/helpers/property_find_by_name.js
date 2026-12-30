// The property of an object literal, its key written as a word or a string.
function property_find_by_name(object, name)
{
    return object.properties.find(v => (v.type === 'Property') && !v.computed && ((v.key.name === name) || (v.key.value === name)));
}

module.exports = property_find_by_name;
