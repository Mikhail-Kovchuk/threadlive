// Copies the stylesheet into dist/ next to the compiled JS.
//
// tsc emits only what it compiles, so a CSS file in src/ never reaches a
// consumer: the export map would point at a path that does not exist, and the
// import would fail at build time in someone else's project.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

mkdirSync(join(root, 'dist'), { recursive: true });
copyFileSync(join(root, 'src', 'styles.css'), join(root, 'dist', 'styles.css'));

// `import 'threadlive-react/styles.css'` is checked by TypeScript too
// (noUncheckedSideEffectImports, on by default from TS 6): an empty
// declaration lets it resolve, with no `declare module` in the app.
writeFileSync(join(root, 'dist', 'styles.css.d.ts'), 'export {};\n');
console.log('copied styles.css (+ styles.css.d.ts) -> dist/');
