// The nearest function a node stands in, an arrow too; null at the module's
// level.
function function_around(node)
{
    let out = node.parent;
    while (out && !/Function/.test(out.type)) {
        out = out.parent;
    }
    return out;
}

module.exports = function_around;
