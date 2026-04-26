import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger(), VitePWA({
    registerType: "autoUpdate",
    devOptions: { enabled: false },
    workbox: {
      maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      navigateFallbackDenylist: [/^\/~oauth/, /^\/src\//, /^\/node_modules\//],
      runtimeCaching: [
        {
          urlPattern: ({ request, url }) => request.destination === "audio" || url.hostname.includes("archive.org") || url.hostname.includes("mp3quran.net"),
          handler: "NetworkOnly",
          options: { cacheName: "online-audio-only" },
        },
      ],
    },
    includeAssets: ["favicon.ico", "robots.txt"],
    manifest: {
      name: "أُمَّة اقرأ",
      short_name: "اقرأ",
      description: "تطبيق إسلامي للقرآن والأذكار والقبلة والتقويم يعمل بدون إنترنت، والصوت يحتاج إنترنت.",
      theme_color: "#062018",
      background_color: "#03140f",
      display: "standalone",
      dir: "rtl",
      lang: "ar",
      start_url: "/",
      scope: "/",
      icons: [
        { src: "/pwa-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
        { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
      ]
    }
  })].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
