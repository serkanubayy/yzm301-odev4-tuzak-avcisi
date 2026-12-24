// Anahtar yalnızca burada okunur; sayfa betiği onu görmez.
chrome.action.onClicked.addListener(async tab => {
  try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['src/core.js', 'src/page.js'] }); }
  catch { chrome.action.setBadgeText({ tabId: tab.id, text: '!' }); }
});
const WHY = { 400: 'istek ya da anahtar geçersiz', 401: 'anahtar geçersiz', 403: 'anahtarın izni yok', 404: 'model bulunamadı', 429: 'kota doldu' };
async function callLLM(request) {
  const { key, model } = await chrome.storage.local.get(['key', 'model']);
  if (!key) return {};
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-3.5-flash-lite')}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(request), signal: AbortSignal.timeout(25000) });
    if (!res.ok) return { error: WHY[res.status] ?? `servis hatası (${res.status})` };
    const body = await res.json();
    return { raw: body?.candidates?.[0]?.content?.parts?.map(p => p.text ?? '').join('') ?? '' };
  } catch (e) { return { error: e.name === 'TimeoutError' ? 'zaman aşımı' : 'bağlantı yok' }; }
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m?.type !== 'llm' || sender.id !== chrome.runtime.id) return;
  callLLM(m.request).then(reply);
  return true;
});
