const is_error_callback = require('./is_error_callback');

// An empty function given to .catch(), whatever its parameters and with a
// comment in it or not: a failure thrown away, written `ignore` (FMT-32).
function is_catch_noop(node)
{
    if (!is_error_callback(node) || (node.body.type !== 'BlockStatement') || (node.body.body.length > 0)) {
        return false;
    }
    const property = node.parent.callee.property;
    return (property.name ?? property.value) === 'catch';
}

module.exports = is_catch_noop;
