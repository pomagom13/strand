// Generates CSS custom properties and typed JS exports from tokens.json.
// One source of truth: every consumer (CSS, TS, docs) reads what this emits.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(await readFile(resolve(here, 'tokens.json'), 'utf8'));
const skins = JSON.parse(await readFile(resolve(here, 'skins.json'), 'utf8'));

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const kebab = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function flatten(obj, path = [], out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const next = [...path, kebab(key)];
    if (isObj(value)) flatten(value, next, out);
    else out[next.join('-')] = value;
  }
  return out;
}

const { dark = {}, ...base } = tokens;
const vars = flatten(base);
// The dark block holds colour overrides only, so it is namespaced the same way.
const darkVars = flatten({ color: dark });

const lines = (entries, indent = '  ') =>
  entries.map(([name, value]) => `${indent}--strand-${name}: ${value};`).join('\n');

const css = `/* Generated from tokens.json by build.mjs. Do not edit by hand. */
:root {
${lines(Object.entries(vars))}
}

[data-theme="dark"] {
${lines(Object.entries(darkVars))}
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --strand-motion-duration-instant: 0ms;
    --strand-motion-duration-fast: 0ms;
    --strand-motion-duration-base: 0ms;
    --strand-motion-duration-slow: 0ms;
    --strand-motion-duration-slower: 0ms;
  }
}
`;

// Typed JS module so components can read tokens in JS when they need a value,
// not just a CSS custom property (e.g. chart colours, canvas, inline styles).
const literal = (value, depth = 1) => {
  if (isObj(value)) {
    const pad = '  '.repeat(depth);
    const body = Object.entries(value)
      .map(([k, v]) => `${pad}  ${JSON.stringify(k)}: ${literal(v, depth + 1)}`)
      .join(',\n');
    return `{\n${body}\n${'  '.repeat(depth - 1)}}`;
  }
  return JSON.stringify(value);
};

const named = Object.entries(base)
  .map(([key, value]) => `export const ${key} = ${literal(value)};`)
  .join('\n\n');
const js = `// Generated from tokens.json by build.mjs. Do not edit by hand.\n${named}\n\nexport const dark = ${literal(dark)};\n\nexport default { ${Object.keys(base).join(', ')}, dark };\n`;

const dts = `// Generated from tokens.json by build.mjs. Do not edit by hand.
${Object.entries(base)
  .map(([key, value]) => `export declare const ${key}: ${typeOf(value)};`)
  .join('\n')}
export declare const dark: ${typeOf(dark)};
declare const tokens: { ${Object.keys(base).join('; ')}; dark: typeof dark };
export default tokens;
`;

function typeOf(value) {
  if (!isObj(value)) return 'string';
  const entries = Object.entries(value)
    .map(([k, v]) => `readonly ${JSON.stringify(k)}: ${typeOf(v)}`)
    .join('; ');
  return `{ ${entries} }`;
}

// Alternative identities. Each skin is the same token contract with different
// values, so switching one attribute on <html> re-themes every component.
const skinBlocks = Object.entries(skins).map(([id, skin]) => {
  const { dark: skinDark = {}, meta = {}, ...rest } = skin;
  const lightVars = flatten(rest);
  const darkSkinVars = flatten({ color: skinDark });
  return `[data-skin="${id}"] {
${lines(Object.entries(lightVars))}
}

[data-skin="${id}"][data-theme="dark"] {
${lines(Object.entries(darkSkinVars))}
}`;
});

const skinsCss = `/* Generated from skins.json by build.mjs. Do not edit by hand. */
${skinBlocks.join('\n\n')}
`;

const skinMeta = Object.fromEntries(
  Object.entries(skins).map(([id, skin]) => [id, { id, ...(skin.meta ?? {}) }]),
);
const skinsJs = `// Generated from skins.json by build.mjs. Do not edit by hand.
export const skins = ${JSON.stringify(skinMeta, null, 2)};
export default skins;
`;
const skinsDts = `// Generated from skins.json by build.mjs. Do not edit by hand.
export interface SkinMeta {
  id: string;
  label: string;
  typeface: string;
  licence: string;
  device: string;
  note: string;
}
export declare const skins: Record<string, SkinMeta>;
export default skins;
`;

await mkdir(resolve(here, 'dist'), { recursive: true });
await writeFile(resolve(here, 'dist/tokens.css'), css);
await writeFile(resolve(here, 'dist/index.js'), js);
await writeFile(resolve(here, 'dist/index.d.ts'), dts);
await writeFile(resolve(here, 'dist/skins.css'), skinsCss);
await writeFile(resolve(here, 'dist/skins.js'), skinsJs);
await writeFile(resolve(here, 'dist/skins.d.ts'), skinsDts);
console.log(`tokens: ${Object.keys(vars).length} css variables, ${Object.keys(darkVars).length} dark overrides`);
console.log(`skins: ${Object.keys(skins).length} (${Object.keys(skins).join(', ')})`);
