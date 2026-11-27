// Guarda o app no celular para funcionar sem internet.
// Ao publicar uma nova versão, aumente o número abaixo.
const VERSAO = 'vistoria-v6';
const ARQUIVOS = ['./', 'index.html', 'exceljs.min.js', 'modelo.xlsx', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'opr.xlsx'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonte = url.host.includes('fonts.googleapis.com') || url.host.includes('fonts.gstatic.com');
  if (url.origin !== location.origin && !fonte) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/senha.js')) {
    // página: tenta a internet (pega atualizações), sem sinal usa a cópia guardada
    const alvo = req.mode === 'navigate' ? 'index.html' : 'senha.js';
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(x => x.put(alvo, c)); } return r; })
      .catch(() => caches.match(alvo)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); }
    return r;
  })));
});
