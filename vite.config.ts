import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const sentimentApiUrl = env.VITE_SENTIMENT_API_URL || "https://deep-learning-sentiment-production.up.railway.app";

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
      proxy: {
        "/api-sentiment": {
          target: sentimentApiUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-sentiment/, ""),
        },
        "/api": {
          target: "http://localhost:3000",
          changeOrigin: true,
        },
      },
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
    },
    build: {
      target: "es2020",
      cssCodeSplit: true,
      minify: "esbuild",
      chunkSizeWarningLimit: 600,
      // Catatan: JANGAN memakai rollupOptions.output.manualChunks untuk memecah vendor secara manual.
      // Pemecahan manual (react / recharts / radix / dll.) menciptakan dependensi sirkular antar-chunk
      // sehingga muncul "Uncaught ReferenceError: Cannot access 'X' before initialization" di browser
      // (layar berhenti di loading). Rollup sudah memecah kode otomatis lewat React.lazy & dynamic import().
    },
  };
});
