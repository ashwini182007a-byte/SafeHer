
const CACHE_NAME = "safeher-offline-v6";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icons/safeher-192.png",
    "./icons/safeher-512.png"
];

// Save website files
self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                return cache.addAll(FILES_TO_CACHE);
            })
    );

    self.skipWaiting();
});

// Remove older SafeHer caches
self.addEventListener("activate", function(event) {
    event.waitUntil(
        caches.keys().then(function(names) {
            return Promise.all(
                names
                    .filter(function(name) {
                        return name.startsWith("safeher-") &&
                               name !== CACHE_NAME;
                    })
                    .map(function(name) {
                        return caches.delete(name);
                    })
            );
        })
    );

    self.clients.claim();
});

// Load saved files when offline
self.addEventListener("fetch", function(event) {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        caches.match(request).then(function(savedFile) {
            if (savedFile) return savedFile;

            return fetch(request).then(function(response) {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(function(cache) {
                        cache.put(request, copy);
                    });
                }

                return response;
            }).catch(function() {
                if (request.mode === "navigate") {
                    return caches.match("./index.html");
                }

                return new Response("You are offline.", {
                    status: 503,
                    headers: {
                        "Content-Type": "text/plain"
                    }
                });
            });
        })
    );
});
