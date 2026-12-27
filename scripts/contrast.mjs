import { readFileSync } from 'node:fs';
const base = JSON.parse(readFileSync('packages/tokens/tokens.json', 'utf8'));
const skins = JSON.parse(readFileSync('packages/tokens/skins.json', 'utf8'));

const hex = (h) => {
  const s = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const l1 = lum(hex(a)), l2 = lum(hex(b));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};

function resolve(skin) {
  const merged = { ...base.color, ...(skin?.color ?? {}) };
  const dark = { ...base.dark, ...(skin?.dark ?? {}) };
  const pick = (mode, key) => {
    const [group, step] = key.split('.');
    const map = mode === 'dark' ? dark : merged;
    const v = map[group];
    const value = step ? v?.[step] : typeof v === 'string' ? v : undefined;
    if (value) return value;
    if (mode === 'dark') {
      const fallback = merged[group];
      return step ? fallback?.[step] : typeof fallback === 'string' ? fallback : undefined;
    }
    return undefined;
  };
  return { light: (k) => pick('light', k), dark: (k) => pick('dark', k) };
}

const cases = [
  ['body text', 'text', 'bg', 4.5],
  ['secondary text', 'text-secondary', 'bg', 4.5],
  ['muted text', 'text-muted', 'bg-subtle', 4.5],
  ['muted text on surface', 'text-muted', 'surface', 4.5],
  ['primary button label', 'accent-contrast', 'accent.600', 4.5],
  ['danger button label', 'danger-contrast', 'danger.600', 4.5],
  ['accent badge text', 'accent.700', 'accent.50', 4.5],
  ['success badge text', 'success.700', 'success.50', 4.5],
  ['warning badge text', 'warning.700', 'warning.50', 4.5],
  ['focus ring vs bg', 'focus', 'bg', 3],
  ['border-strong vs bg', 'border-strong', 'bg', 1.4],
];

const targets = [['strand (current)', null], ...Object.entries(skins).map(([k, v]) => [k, v])];
let fails = 0;
for (const [name, skin] of targets) {
  const r = resolve(skin);
  for (const mode of ['light', 'dark']) {
    const out = [];
    for (const [label, fgKey, bgKey, min] of cases) {
      const fg = r[mode](fgKey);
      const bg = r[mode](bgKey);
      if (!fg || !bg) { out.push(`${label}: MISSING`); fails++; continue; }
      const value = ratio(fg, bg);
      const ok = value >= min;
      if (!ok) fails++;
      out.push(`${ok ? 'ok ' : 'FAIL'} ${label} ${value.toFixed(2)} (${fg} on ${bg})`);
    }
    console.log(`\n${name} / ${mode}`);
    out.forEach((line) => console.log('  ' + line));
  }
}
console.log(`\n${fails} failures`);
