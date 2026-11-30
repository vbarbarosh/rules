// A For pattern of rules.md against a path from the project's root: `*`
// stays within a folder, `**` crosses them; a pattern with no slash names
// the file wherever it is, as in .gitignore.
function is_glob_match(glob, file)
{
    const source = glob.split('**').map(v => v.split('*').map(vv => vv.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*');
    const target = glob.includes('/') ? file : file.split('/').pop();
    return new RegExp(`^${source}$`).test(target);
}

module.exports = is_glob_match;
