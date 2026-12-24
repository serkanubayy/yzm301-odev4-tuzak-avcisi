// Gerçek sözleşmeleri indirir (eval/.cache, repoya girmez), kural motorunu elle konmuş etiketlerle karşılaştırır.
import fs from 'node:fs'; import crypto from 'node:crypto';
import '../src/core.js';
const C = globalThis.TuzakCore, dir = new URL('./.cache/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
const { belgeler } = JSON.parse(fs.readFileSync(new URL('./gold.json', import.meta.url)));
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' };
const toText = h => h.replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, '').replace(/<\/?(p|li|h\d|div|br|tr|section|ul|ol)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#(x?)([\da-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m).replace(/[ \t\u00a0]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
const S = {}, detail = [], md = [];
await Promise.all(Object.entries(belgeler).map(async ([n, b]) => {
  const f = new URL(`${n}.html`, dir);
  if (!fs.existsSync(f)) { const r = await fetch(b.url, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error(`${n}: ${r.status}`); fs.writeFileSync(f, await r.text()); }
}));
for (const [n, b] of Object.entries(belgeler)) {
  const text = toText(fs.readFileSync(new URL(`${n}.html`, dir), 'utf8')), r = C.report({ text });
  const m = S[b.set] ??= { tp: 0, fp: 0, fn: 0, tn: 0, unsure: 0 }, res = { yakalanan: [], kacan: [], yanlis: [], emin_degil: [] };
  for (const [k, g] of Object.entries(b.gold)) {
    const f = r.findings.find(x => x.category === k), name = C.CATEGORIES[k].title;
    if (f && !f.certain) { m.unsure++; res.emin_degil.push(`${name}${g === null ? '' : g ? ' (aslında var)' : ' (aslında yok)'}`); }
    if (g === null) continue;
    const hit = !!f?.certain;
    if (hit && g) { m.tp++; res.yakalanan.push(name); } else if (hit) { m.fp++; res.yanlis.push(name); } else if (g) { m.fn++; res.kacan.push(name); } else m.tn++;
    if (process.argv.includes('-v') && f) console.log(n, k, f.certain, '|', f.quote.slice(0, 170));
  }
  detail.push(`| ${n} (${b.set}) | ${r.score} | ${[res.yakalanan, res.kacan, res.yanlis, res.emin_degil].map(a => a.join(', ') || '-').join(' | ')} |`);
  md.push(`- ${n}: ${b.url}, ${text.length} karakter, SHA-256 (metin) \`${crypto.createHash('sha256').update(text).digest('hex').slice(0, 16)}\``);
}
const pct = (a, b) => b ? `%${Math.round(100 * a / b)} (${a}/${b})` : '-';
const out = `# Mini eval: ${Object.keys(belgeler).length} gerçek sözleşme, 8 madde türü

Motor: yalnız kurallar. "Emin değilim" bulguları yakalama sayılmaz.

| Set | Kesinlik | Yakalama oranı | Emin değilim |
|---|---|---|---|
${Object.entries(S).map(([k, m]) => `| ${k} | ${pct(m.tp, m.tp + m.fp)} | ${pct(m.tp, m.tp + m.fn)} | ${m.unsure} |`).join('\n')}

| Belge | Skor | Yakalanan | Kaçırılan | Yanlış alarm | Emin değilim |
|---|---|---|---|---|---|
${detail.join('\n')}

## Kaynaklar

${md.join('\n')}

Metinler telif nedeniyle repoda yok; \`npm run eval\` onları yeniden indirir.
`;
fs.writeFileSync(new URL('./RAPOR.md', import.meta.url), out); console.log(out.split('## Kaynaklar')[0]);
