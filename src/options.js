const $ = id => document.getElementById(id);
chrome.storage.local.get(['key', 'model']).then(v => { $('key').value = v.key ?? ''; $('model').value = v.model ?? ''; });
$('f').addEventListener('submit', async e => { e.preventDefault(); await chrome.storage.local.set({ key: $('key').value.trim(), model: $('model').value.trim() }); $('s').textContent = 'Kaydedildi'; });
