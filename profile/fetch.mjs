// Reads language sizes for the featured repos. Any failed request stops the run,
// so the cards already published are never replaced with missing data.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('./', import.meta.url);
const cfg = JSON.parse(readFileSync(new URL('config.json', dir)));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN: keeping the saved languages.json.'); process.exit(0); }
const total = {};
for (const p of cfg.projects) {
  const r = await fetch(`https://api.github.com/repos/${cfg.username}/${p.repo}/languages`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': cfg.username },
  });
  if (!r.ok) throw new Error(`${p.repo}: GitHub answered ${r.status}`);
  for (const [k, v] of Object.entries(await r.json())) total[k] = (total[k] || 0) + v;
}
if (!Object.keys(total).length) throw new Error('No language data came back');
const sorted = Object.fromEntries(Object.entries(total).sort((a, b) => b[1] - a[1]));
writeFileSync(new URL('languages.json', dir), JSON.stringify(sorted, null, 2) + '\n');
console.log(sorted);
