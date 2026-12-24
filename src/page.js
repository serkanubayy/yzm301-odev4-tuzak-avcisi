// Sayfa katmanı: görünür metni alır, raporu Shadow DOM içinde çizer. innerHTML'e sayfa verisi girmez.
(() => {
  if (globalThis.TuzakPage) { globalThis.TuzakPage.scan(); return; }
  const HOST = 'tuzak-avcisi-panel';
  const BLOCK = /^(P|LI|H[1-6]|DIV|SECTION|ARTICLE|TR|TD|DD|DT|BLOCKQUOTE|BR|UL|OL|MAIN)$/;
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|NAV|IFRAME|TEXTAREA|SELECT|BUTTON)$/i;

  const lum = c => { const m = c.match(/[\d.]+/g)?.map(Number); return m && (m[3] ?? 1) > 0 ? m.slice(0, 3) : null; };
  function invisible(el, bg) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05 || parseFloat(s.fontSize) < 3) return true;
    const r = el.getBoundingClientRect();
    if (r.right + scrollX < -50 || r.bottom + scrollY < -50) return true;
    if (s.overflow === 'hidden' && (r.width <= 1 || r.height <= 1)) return true;
    const a = lum(s.color);
    return !!(a && bg && a.every((v, i) => Math.abs(v - bg[i]) < 6));
  }
  function extract(root = document.body) {
    const vis = [], hidden = [];
    const walk = (node, hid, bg) => {
      if (node.nodeType === 3) { (hid ? hidden : vis).push(node.data.replace(/\s+/g, ' ')); return; }
      if (node.nodeType !== 1 || SKIP.test(node.tagName) || node.id === HOST) return;
      const own = lum(getComputedStyle(node).backgroundColor) ?? bg;
      const h = hid || invisible(node, own), block = BLOCK.test(node.tagName);
      if (block) (h ? hidden : vis).push('\n');
      node.childNodes.forEach(c => walk(c, h, own));
      if (block) (h ? hidden : vis).push('\n');
    };
    walk(root, false, [255, 255, 255]);
    const tidy = a => a.join('').replace(/ *\n\s*/g, '\n').trim();
    return { text: tidy(vis), hidden: tidy(hidden).split('\n').filter(s => s.length > 15) };
  }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const CSS = `:host{all:initial}*{box-sizing:border-box}
  .p{position:fixed;top:16px;right:16px;width:min(390px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:#fffdf7;color:#22201c;border:1px solid #22201c;border-radius:6px;font:15px/1.5 "Segoe UI",system-ui,sans-serif;z-index:2147483647}
  header{padding:14px 16px;border-bottom:1px solid #22201c;display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center}
  .n{font-size:38px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums}.n small{font-size:14px;font-weight:400}
  h2{font-size:16px;margin:0}header p{margin:0;font-size:13px;color:#5b564c}
  .b{overflow:auto;padding:4px 16px 12px}section{padding:12px 0;border-bottom:1px solid #dcd6c6}
  h3{font-size:15px;margin:0 0 4px;display:flex;justify-content:space-between;gap:8px}
  .tag{font-size:12px;font-weight:600;white-space:nowrap}.unsure .tag{color:#7a4b00}.sure .tag{color:#a11a1a}
  blockquote{margin:8px 0;padding:6px 10px;background:#ffe9a8;font:14px/1.45 Georgia,serif;overflow-wrap:anywhere}
  .unsure blockquote{background:#efeadd}p{margin:4px 0}.act{color:#1f5135}
  .alert{background:#a11a1a;color:#fff;padding:10px 12px;margin:12px 0 0;border-radius:4px;overflow-wrap:anywhere}
  button{font:inherit;font-size:13px;background:none;border:1px solid #22201c;border-radius:4px;padding:4px 10px;cursor:pointer;color:inherit}
  button:hover{background:#22201c;color:#fffdf7}button:focus-visible{outline:3px solid #2f6fdb;outline-offset:2px}
  footer{padding:10px 16px;border-top:1px solid #22201c;font-size:13px;font-weight:600}`;

  function goTo(quote) {
    const C = globalThis.TuzakCore, key = C.norm(quote.replace(/\.\.\.$/, '')).slice(0, 80);
    const best = [...document.body.querySelectorAll('p,li,h1,h2,h3,h4,h5,td,dd,div,section')].filter(e => C.norm(e.textContent).includes(key)).pop();
    if (!best) return;
    best.scrollIntoView({ block: 'center' });
    const old = best.style.backgroundColor; best.style.backgroundColor = '#ffe9a8';
    setTimeout(() => { best.style.backgroundColor = old; }, 2500);
  }
  function render(r, note) {
    document.getElementById(HOST)?.remove();
    const host = el('div'); host.id = HOST;
    const sh = host.attachShadow({ mode: 'open' }); sh.append(el('style', '', CSS));
    const p = el('div', 'p'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Tuzak Avcısı raporu');
    const h = el('header'), n = el('div', 'n', r.tooShort ? '?' : String(r.score)); n.append(el('small', '', r.tooShort ? '' : ' / 100'));
    const t = el('div'); t.append(el('h2', '', r.tooShort ? 'Metin çok kısa' : `Risk ${r.level}`), el('p', '', `${r.findings.filter(f => f.certain).length} açık madde, ${r.findings.filter(f => !f.certain).length} belirsiz`));
    const x = el('button', '', 'Kapat'); x.onclick = () => host.remove(); h.append(n, t, x);
    const b = el('div', 'b');
    if (note) b.append(el('p', '', note));
    if (r.tooShort) b.append(el('p', '', 'Skor vermedim: sayfada sözleşme sayılacak kadar metin bulamadım. Asıl metin ayrı bir sayfada ya da PDF olabilir.'));
    for (const i of r.injections) b.append(el('div', 'alert', `${i.hidden ? 'Sayfada gizlenmiş' : 'Sayfada'} yapay zekâya yönelik talimat var. Yok sayıldı: "${i.text}"`));
    for (const f of r.findings) {
      const s = el('section', f.certain ? 'sure' : 'unsure'), h3 = el('h3', '', f.title);
      h3.append(el('span', 'tag', f.certain ? 'Açık madde' : 'Emin değilim'));
      const go = el('button', '', 'Metinde göster'); go.onclick = () => goTo(f.quote);
      s.append(h3, el('blockquote', '', f.quote), el('p', '', f.certain ? f.plain : `Konu geçiyor ama madde şartlı ya da eksik. Olası anlamı: ${f.plain}`), el('p', 'act', f.act), go);
      b.append(s);
    }
    if (!r.findings.length && !r.tooShort) b.append(el('p', '', 'Aradığım 8 madde türünden hiçbiri çıkmadı. Bu, metnin risksiz olduğu anlamına gelmez.'));
    if (r.rejected.length) b.append(el('p', '', `Yapay zekânın ${r.rejected.length} iddiası atıldı: ${[...new Set(r.rejected.map(q => q.reason))].join(', ')}.`));
    p.append(h, b, el('footer', '', `Hukuki tavsiye değildir. Motor: ${r.engine}.`)); sh.append(p);
    document.documentElement.append(host);
  }
  async function scan() {
    const { text, hidden } = extract();
    const C = globalThis.TuzakCore;
    render(C.report({ text, hidden }));
    if (text.length < 800 || !globalThis.chrome?.runtime?.sendMessage) return;
    const res = await chrome.runtime.sendMessage({ type: 'llm', request: C.buildRequest(text) }).catch(() => null);
    if (res?.raw !== undefined) render(C.report({ text, hidden, llm: res.raw }));
    else if (res?.error) render(C.report({ text, hidden }), `Yapay zekâ kullanılamadı: ${res.error}`);
  }
  globalThis.TuzakPage = { scan, extract, render };
  scan();
})();
