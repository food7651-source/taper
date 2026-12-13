// 앱 파일을 폰에 저장해서 인터넷 없이도 열리게 해요.
// 내용을 업데이트할 때는 VERSION 숫자를 올리세요.
const VERSION = 'eng-v1';
const FILES = ['./', 'index.html', 'words.json', 'patterns.json', 'dialogs.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // 글꼴은 한 번 받으면 저장해 두고 씀
  if (url.host.includes('fonts.g')) {
    e.respondWith(caches.open(VERSION + '-fonts').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { c.put(e.request, res.clone()); return res; }).catch(() => r))));
    return;
  }
  if (url.origin !== location.origin) return;
  // 인터넷이 되면 최신 파일, 안 되면 저장된 파일
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
