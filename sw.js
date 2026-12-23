// Đổi số phiên bản mỗi khi sửa file để máy người dùng cập nhật
const CACHE = 'masoi-v27';
const FILES = ['./', 'index.html', 'app.js', 'dlg.js', 'tables.js', 'cards.js', 'ui.js', 'play.js', 'fx.js', 'fx.css', 'advise.js', 'roles.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'fonts/roboto-vietnamese-400-normal.woff2', 'fonts/roboto-latin-ext-400-normal.woff2', 'fonts/roboto-latin-400-normal.woff2', 'fonts/roboto-vietnamese-500-normal.woff2', 'fonts/roboto-latin-ext-500-normal.woff2', 'fonts/roboto-latin-500-normal.woff2', 'fonts/roboto-vietnamese-700-normal.woff2', 'fonts/roboto-latin-ext-700-normal.woff2', 'fonts/roboto-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('masoi-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
