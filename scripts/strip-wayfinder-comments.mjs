import fs from 'node:fs';
import path from 'node:path';

const roots = ['resources/js/routes', 'resources/js/actions'];
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx']);

const walk = (dir, files = []) => {
    if (!fs.existsSync(dir)) {
        return files;
    }

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const filePath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            walk(filePath, files);
        } else if (entry.isFile() && extensions.has(path.extname(filePath))) {
            files.push(filePath);
        }
    }

    return files;
};

const lastNonWhitespace = (value) => {
    for (let index = value.length - 1; index >= 0; index -= 1) {
        if (!/[ \t\r\n]/.test(value[index])) {
            return value[index];
        }
    }

    return '';
};

const trimOpeningBrace = (value) => {
    let index = value.length - 1;

    while (index >= 0 && /[ \t]/.test(value[index])) {
        index -= 1;
    }

    return value[index] === '{'
        ? value.slice(0, index) + value.slice(index + 1)
        : value;
};

const strip = (source) => {
    let output = '';
    let index = 0;
    let quote = null;

    while (index < source.length) {
        const current = source[index];
        const next = source[index + 1];

        if (quote) {
            output += current;

            if (current === '\\' && index + 1 < source.length) {
                output += source[++index];
            } else if (current === quote) {
                quote = null;
            }

            index += 1;
            continue;
        }

        if (current === '"' || current === "'" || current === '`') {
            quote = current;
            output += current;
            index += 1;
            continue;
        }

        if (current === '/' && next === '/') {
            const end = source.indexOf('\n', index);
            const comment = source.slice(index, end === -1 ? source.length : end);

            if (/eslint-disable/.test(comment)) {
                output += comment;
            }

            if (end === -1) {
                break;
            }

            output += '\n';
            index = end + 1;
            continue;
        }

        if (current === '/' && next === '*') {
            const end = source.indexOf('*/', index + 2);
            const comment = source.slice(index, end === -1 ? source.length : end + 2);

            if (/eslint-disable/.test(comment)) {
                output += comment;
            } else {
                const before = lastNonWhitespace(output);
                let after = end === -1 ? source.length : end + 2;

                while (after < source.length && /[ \t\r\n]/.test(source[after])) {
                    after += 1;
                }

                if (before === '{' && source[after] === '}') {
                    output = trimOpeningBrace(output);
                    index = after + 1;
                    continue;
                }

                if (/\n/.test(comment)) {
                    output += '\n';
                }
            }

            index = end === -1 ? source.length : end + 2;
            continue;
        }

        output += current;
        index += 1;
    }

    return output.replace(/[ \t]+$/gm, '');
};

let changed = 0;

for (const file of roots.flatMap((root) => walk(root))) {
    const source = fs.readFileSync(file, 'utf8');
    const next = strip(source);

    if (source !== next) {
        fs.writeFileSync(file, next, 'utf8');
        changed += 1;
    }
}
//ts
if (changed > 0) {
    console.log(`Wayfinder comments stripped from ${changed} files`);
}
