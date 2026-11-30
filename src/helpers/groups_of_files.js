const is_glob_match = require('./is_glob_match');

// The groups whose For patterns take any of these files, in the order of
// the graph, each with the files it takes.
function groups_of_files(graph, files)
{
    const out = [];
    for (const group of graph.groups) {
        const group_files = files.filter(v => group.files.some(vv => is_glob_match(vv, v)));
        if (group_files.length > 0) {
            out.push({group, files: group_files});
        }
    }
    return out;
}

module.exports = groups_of_files;
