const fs = require('node:fs');
const path = require('node:path');

// A first line that runs node: #!/usr/bin/env node, #!/usr/bin/node,
// #!/usr/bin/env -S node --no-warnings.
const NODE_FIRST_LINE = /^#!\s*(\S*\/)?(env\s+(-\S+\s+|\w+=\S*\s+)*)?node(js)?(\s|$)/;
// As much of a first line as Linux reads to find what runs a file
const FIRST_LINE_BYTES = 256;

// A script of bin/ often has no extension (PROJ-01); its first line then
// tells the language, as it tells the system what runs it.
function is_node_script(file_path)
{
    return (path.extname(file_path) === '') && NODE_FIRST_LINE.test(first_line_of(file_path));
}

// Empty for what no interpreter could read either: a folder, a pipe, whose
// opening would wait for a writer, a dead link, a file with no permission.
function first_line_of(file_path)
{
    let fd = null;
    try {
        if (!fs.statSync(file_path).isFile()) {
            return '';
        }
        fd = fs.openSync(file_path, 'r');
        const buffer = Buffer.alloc(FIRST_LINE_BYTES);
        const length = fs.readSync(fd, buffer, 0, FIRST_LINE_BYTES, 0);
        return buffer.toString('utf8', 0, length).split('\n')[0];
    }
    catch (error) {
        if (['EACCES', 'EPERM', 'ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) {
            return '';
        }
        throw error;
    }
    finally {
        if (fd !== null) {
            fs.closeSync(fd);
        }
    }
}

module.exports = is_node_script;
