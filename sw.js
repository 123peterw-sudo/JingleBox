const CACHE_NAME = 'bocholt-jingleboard-v3';

const BESTANDEN = [
    './',
    './index.html',
    './manifest.json',
    './icon.png',
    './icon-192.png'
];

// INSTALLATIE
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(BESTANDEN))
            .then(() => self.skipWaiting())
    );
});

// OUDE CACHES VERWIJDEREN
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key =>
                        key.startsWith('bocholt-jingleboard-') &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// OFFLINE WERKING
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    // HTML: netwerk eerst, cache als reserve
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).then(response => {
                if (response.ok) {
                    const kopie = response.clone();

                    event.waitUntil(
                        caches.open(CACHE_NAME).then(cache =>
                            cache.put(event.request, kopie)
                        )
                    );
                }

                return response;
            }).catch(() =>
                caches.match(event.request).then(response =>
                    response || caches.match('./index.html')
                )
            )
        );
        return;
    }

    // Overige bestanden: cache eerst
    event.respondWith(
        caches.match(event.request).then(response =>
            response || fetch(event.request)
        )
    );
});
