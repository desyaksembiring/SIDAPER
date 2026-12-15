import { defineConfig } from "vite";

// Membuat sw.js berisi daftar semua file hasil build, supaya aplikasi
// tetap bisa dibuka tanpa sinyal setelah dibuka sekali.
function serviceWorker() {
  return {
    name: "sidaper-service-worker",
    apply: "build",
    generateBundle(_, bundle) {
      const files = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"]
        .concat(Object.keys(bundle).map(f => "./" + f));
      const versi = Date.now().toString(36);
      const code = `const CACHE = "sidaper-${versi}";
const FILES = ${JSON.stringify(files)};
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    const salin = res.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); return res;
  }).catch(() => caches.match("./index.html"))));
});`;
      this.emitFile({ type: "asset", fileName: "sw.js", source: code });
    }
  };
}

export default defineConfig({
  base: "./",
  plugins: [serviceWorker()],
  build: { chunkSizeWarningLimit: 1500 }
});
