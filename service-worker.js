const CACHE = 'rent360-v1';
const LOCAL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const CDN = [
    "https://cdn.tailwindcss.com",
    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css",
    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-solid-900.woff2",
    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-regular-400.woff2",
    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-brands-400.woff2"
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then(async (c) => {
        await c.addAll(LOCAL);
        await Promise.allSettled(CDN.map(async (u) => {
            const mode = u.includes('webfonts') ? 'cors' : 'no-cors';
            await c.put(u, await fetch(u, { mode }));
        }));
    }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rent360-') && k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const save = (res) => {
        if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
    };
    if (req.mode === 'navigate') {
        // newest page when online, saved page when offline
        e.respondWith(fetch(req).then(save).catch(() => caches.match('./index.html')));
    } else {
        e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(save)));
    }
});
