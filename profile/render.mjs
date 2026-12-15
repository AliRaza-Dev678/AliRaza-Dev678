import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import * as icons from 'simple-icons';
import subsetFont from 'subset-font';

const dir = new URL('./', import.meta.url);
const read = (f) => JSON.parse(readFileSync(new URL(f, dir)));
const cfg = read('config.json'), face = read('face.json'), langs = read('languages.json');
const require = createRequire(import.meta.url);
const font = (w) => readFileSync(require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`));
const fonts = { 500: font(500), 700: font(700) };

const THEMES = {
  dark: { card: '#0B1626', border: '#1E3150', text: '#F4EFE6', sub: '#93A4BC', accent: '#F2A93B', tile: '#12223A',
    sq: ['#13243D', '#4B3B22', '#8C6223', '#E0982F', '#FFC966'],
    face: ['#2A3550', '#4B3F3A', '#75552E', '#A5722A', '#D2902F', '#F2B04A', '#FFD68A'] },
  light: { card: '#FCF8F0', border: '#E5DAC4', text: '#14233B', sub: '#5C687B', accent: '#B06A0C', tile: '#F3EBDB',
    sq: ['#EEE6D6', '#F4D8A2', '#E5AE55', '#C27A14', '#85500A'],
    face: ['#4A2C06', '#74460A', '#A0620F', '#C58127', '#DCA353', '#EBC284', '#F3D9AE'] },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const sq = (x, y, s, fill, r = s * 0.22) => `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${s}" height="${s}" rx="${+r.toFixed(1)}" fill="${fill}"/>`;
const T = (x, y, size, fill, s, { bold, end, mid } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"${bold ? ' font-weight="700"' : ''}${end ? ' text-anchor="end"' : mid ? ' text-anchor="middle"' : ''}>${esc(s)}</text>`;
// Everything inside pops in after `d` seconds, once, then stays.
const pop = (d, inner) => `<g class="p" style="animation-delay:${d.toFixed(2)}s">${inner}</g>`;
const wrap = (s, n) => s.split(' ').reduce((a, w) => { const l = a.at(-1); (l + ' ' + w).trim().length <= n ? (a[a.length - 1] = (l + ' ' + w).trim()) : a.push(w); return a; }, ['']);

async function card(w, h, t, label, body, css = '') {
  const used = (b) => [...body.matchAll(/<text([^>]*)>([^<]*)/g)].filter((m) => m[1].includes('font-weight') === b).map((m) => m[2]).join('')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  let faces = '';
  for (const [weight, b] of [[500, false], [700, true]]) {
    const chars = used(b); if (!chars) continue;
    const f = await subsetFont(fonts[weight], chars, { targetFormat: 'woff2' });
    faces += `@font-face{font-family:J;font-weight:${weight};src:url(data:font/woff2;base64,${f.toString('base64')})}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><style>${faces}text{font-family:J,ui-monospace,Menlo,Consolas,monospace;font-weight:500;white-space:pre}text[font-weight="700"]{font-weight:700}.p{animation:p .45s ease-out both}@keyframes p{from{opacity:0}}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="2"/>${body}</svg>\n`;
}
const title = (t, name, cmd) => sq(36, 34, 16, t.accent) + T(64, 50, 24, t.text, name, { bold: true }) + T(64 + name.length * 14.4 + 20, 50, 20, t.sub, cmd);

const GLYPHS = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111',
  D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '11111 00100 00100 00100 00100 00100 11111',
  J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111', ' ': '00000 00000 00000 00000 00000 00000 00000',
};

function header(t) {
  let b = '';
  const diag = {};
  face.forEach((row, y) => [...row].forEach((c, x) => {
    (diag[(x + y) >> 1] ??= []).push(sq(36 + x * 9, 30 + y * 9, 7.6, c === '.' ? t.sq[0] : t.face[+c]));
  }));
  for (const k in diag) b += pop(k * 0.03, diag[k].join(''));

  const cols = 51, rows = 12, step = 15.6, s = 13.2, ox = 446, oy = 44;
  const lit = new Set();
  const start = Math.floor((cols - (cfg.headerName.length * 6 - 1)) / 2);
  [...cfg.headerName].forEach((ch, i) => GLYPHS[ch].split(' ').forEach((r, y) => [...r].forEach((v, x) => v === '1' && lit.add(`${start + i * 6 + x},${y + 2}`))));
  const r = rnd(7); let base = '', noise = ''; const on = {};
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
    const X = ox + x * step, Y = oy + y * step, q = r();
    base += sq(X, Y, s, t.sq[0]);
    if (q > 0.55) noise += sq(X, Y, s, t.sq[q > 0.9 ? 3 : q > 0.75 ? 2 : 1]);
    if (lit.has(`${x},${y}`)) (on[x] ??= []).push(sq(X, Y, s, t.sq[3]));
  }
  b += base + `<g class="n">${noise}</g>`;
  for (const x in on) b += pop(1 + x * 0.035, on[x].join(''));
  b += pop(0.4, T(446, 290, 32, t.text, cfg.role, { bold: true }));
  b += pop(0.6, T(446, 332, 22, t.sub, cfg.focus));
  b += pop(0.8, sq(446, 355, 14, t.accent) + T(470, 369, 20, t.sub, cfg.location));
  return card(1280, 420, t, `${cfg.fullName}, ${cfg.role}, ${cfg.location}`, b, '.n{opacity:0;animation:n 2.6s ease-in both}@keyframes n{0%,35%{opacity:1}to{opacity:0}}');
}

function about(t) {
  const rows = cfg.about, y0 = 106, dy = 46, h = y0 + (rows.length - 1) * dy + 44;
  const len = (rows.length - 1) * dy;
  let b = title(t, 'about', 'git log --graph');
  b += `<path class="l" d="M50 ${y0 - 7}v${len}" stroke="${t.sq[2]}" stroke-width="3" stroke-dasharray="${len}"/>`;
  rows.forEach((c, i) => {
    const y = y0 + i * dy, hash = createHash('sha1').update(c.message + c.date).digest('hex').slice(0, 7);
    const x = i ? 196 : 196 + 16 * 13.2;
    b += pop(0.2 + i * 0.22, sq(41, y - 16, 18, i ? t.accent : t.card) + (i ? '' : `<rect x="42" y="${y - 15}" width="16" height="16" rx="4" fill="${t.card}" stroke="${t.accent}" stroke-width="3"/>`)
      + T(84, y, 22, t.sub, hash) + (i ? '' : T(196, y, 22, t.accent, '(HEAD -> main)', { bold: true }))
      + T(x, y, 22, t.text, c.message) + T(1244, y, 20, t.sub, c.date, { end: true }));
  });
  return card(1280, h, t, 'About: ' + rows.map((r) => `${r.message} (${r.date})`).join('; '), b, `.l{animation:l 1.5s linear both}@keyframes l{from{stroke-dashoffset:${len}}}`);
}

const iconFor = (name) => Object.values(icons).find((i) => i.title?.toLowerCase() === name.toLowerCase());
const FALLBACK = 'M3 20V11h4v9H3Zm7 0V4h4v16h-4Zm7 0V8h4v12h-4Z'; // simple bars, for tools with no logo in simple-icons
function stack(t) {
  const w = 141, gap = 11.4, h = 128;
  let b = title(t, 'stack', 'ls ~/stack');
  cfg.stack.forEach((n, i) => {
    const x = 36 + (i % 8) * (w + gap), y = 80 + Math.floor(i / 8) * (h + 12);
    const p = iconFor(n)?.path ?? FALLBACK;
    b += pop(0.1 + i * 0.07, `<rect x="${x.toFixed(1)}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.tile}"/><path transform="translate(${(x + w / 2 - 24).toFixed(1)} ${y + 22}) scale(2)" fill="${t.accent}" d="${p}"/>` + T((x + w / 2).toFixed(1), y + 106, 18, t.text, n, { mid: true }));
  });
  return card(1280, 80 + Math.ceil(cfg.stack.length / 8) * (h + 12) + 20, t, 'Stack: ' + cfg.stack.join(', '), b);
}

function languages(t) {
  const list = Object.entries(langs).filter(([k]) => !cfg.hideLanguages.includes(k)).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const sum = list.reduce((a, [, v]) => a + v, 0);
  // Largest-remainder rounding, so the squares always add up to exactly 100.
  const parts = list.map(([k, v]) => ({ k, n: Math.floor((v / sum) * 100), f: ((v / sum) * 100) % 1 }));
  let left = 100 - parts.reduce((a, p) => a + p.n, 0);
  for (const p of [...parts].sort((a, b) => b.f - a.f)) if (left-- > 0) p.n++;
  const shown = parts.filter((p) => p.n > 0);
  const col = [t.sq[3], t.sub, t.sq[4], t.sq[2], t.sq[1]];
  let b = title(t, 'languages', `by code size, across ${cfg.projects.length} featured projects`), i = 0;
  shown.forEach((p, j) => { for (let k = 0; k < p.n; k++, i++) b += pop(0.1 + i * 0.015, sq(36 + (i % 20) * 38, 82 + Math.floor(i / 20) * 38, 32, col[j])); });
  shown.forEach((p, j) => { const y = 110 + j * 42; b += pop(0.4 + j * 0.2, sq(856, y - 18, 20, col[j]) + T(892, y, 24, t.text, p.k) + T(1244, y, 24, t.sub, p.n + '%', { end: true })); });
  return card(1280, 296, t, 'Languages by code size in featured projects: ' + shown.map((p) => `${p.k} ${p.n}%`).join(', '), b);
}

function project(t, p) {
  let b = sq(30, 34, 18, t.accent) + T(60, 52, 28, t.text, p.name, { bold: true });
  wrap(p.short, 41).forEach((l, i) => (b += T(30, 98 + i * 32, 22, t.sub, l)));
  b += sq(30, 197, 14, t.sq[4]) + T(52, 210, 20, t.text, p.language);
  let x = 600;
  for (const g of [...p.tags].reverse()) { const w = g.length * 10.8 + 22; x -= w; b += `<rect x="${x.toFixed(1)}" y="190" width="${w.toFixed(1)}" height="30" rx="8" fill="${t.tile}"/>` + T((x + w / 2).toFixed(1), 211, 18, t.sub, g, { mid: true }); x -= 8; }
  return card(630, 244, t, `${p.name}: ${p.short}`, pop(0.1, b));
}

function footer(t) {
  let b = T(36, 52, 22, t.accent, '$', { bold: true }) + T(62, 52, 22, t.text, 'git push origin main');
  for (let i = 0; i < 62; i++) b += sq(36 + i * 19.5, 76, 16, t.sq[0]) + pop(0.3 + i * 0.03, sq(36 + i * 19.5, 76, 16, t.sq[i > 46 ? 4 : i > 22 ? 3 : 2]));
  b += pop(2.3, T(36, 130, 22, t.sub, 'Everything up-to-date'));
  return card(1280, 156, t, 'git push origin main: Everything up-to-date', b);
}

mkdirSync(new URL('cards/', dir), { recursive: true });
const featured = cfg.projects.filter((p) => p.card);
const jobs = { header, about, stack, languages, footer };
featured.forEach((p, i) => (jobs[`project-${i + 1}`] = (t) => project(t, p)));
for (const [name, draw] of Object.entries(jobs)) for (const mode in THEMES) writeFileSync(new URL(`cards/${name}-${mode}.svg`, dir), await draw(THEMES[mode]));

const raw = `https://raw.githubusercontent.com/${cfg.username}/${cfg.username}/main/profile/cards`;
const pic = (n, alt, w = '100%') => `<picture><source media="(prefers-color-scheme: dark)" srcset="${raw}/${n}-dark.svg"><img src="${raw}/${n}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
const repo = (p) => `https://github.com/${cfg.username}/${p.repo}`;
const cardLink = (p, i) => `<a href="${repo(p)}">${pic(`project-${i + 1}`, `${p.name}: ${p.short}`, '49%')}</a>`;
writeFileSync(new URL('../README.md', dir), `<!-- Made by profile/render.mjs. Edit profile/config.json, not this file. -->
${pic('header', `${cfg.fullName}, ${cfg.role}`)}

# Hi, I’m ${cfg.fullName}

**${cfg.role}**

${cfg.intro.join('\n\n')}

${cfg.links.map((l) => `**[${l.label}](${l.url})**`).join(' · ')}

${pic('about', 'About me, drawn as a git log')}

## Selected projects

<p>
${featured.map(cardLink).join('\n')}
</p>

| Project | What I built |
| --- | --- |
${cfg.projects.map((p) => `| [${p.name}](${repo(p)}) | ${p.long} |`).join('\n')}

${pic('stack', 'Stack: ' + cfg.stack.join(', '))}

${pic('languages', 'Languages by code size in my featured projects')}

## What I’m working on

${cfg.outro.join('\n\n')}

${pic('footer', 'git push origin main: Everything up-to-date')}
`);
console.log(Object.keys(jobs).length * 2, 'cards and README.md written');
