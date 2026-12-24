// Uzantıyı gerçek Chromium'a yükler. Çalıştırma: node tests/extension.mjs (playwright gerekir)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = createRequire(process.env.PW_FROM ?? import.meta.url)('playwright');
const html = fs.readFileSync(path.join(root, 'demo/filmkutusu-kosullar.html'), 'utf8').replace(/<script.*?<\/script>/g, '');
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(html); }).listen(0);
const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ta-')), { channel: 'chromium', headless: true, viewport: { width: 1280, height: 760 }, args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`] });
let code = 1;
try {
  const page = await ctx.newPage(), base = `http://localhost:${srv.address().port}`;
  await page.goto(`${base}/kullanim-kosullari`);
  await page.locator('#tuzak-avcisi-panel .n').waitFor({ timeout: 8000 });
  const t = await page.locator('#tuzak-avcisi-panel .p').innerText();
  if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
  await page.goto(`${base}/haberler`); await page.waitForTimeout(800);
  const none = await page.locator('#tuzak-avcisi-panel').count();
  if (!/Hukuki tavsiye değildir/.test(t) || !/gizlenmiş/.test(t) || none) throw new Error('beklenmeyen panel');
  console.log('uzantı: sözleşme sayfasında açıldı, diğer sayfada açılmadı'); code = 0;
} finally { await ctx.close(); srv.close(); }
process.exit(code);
