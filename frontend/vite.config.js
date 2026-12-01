// Vite（開発サーバー兼ビルドツール）の設定ファイル。
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // react(): JSXを使えるようにする / tailwindcss(): Tailwind CSS v4を有効にする
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // 開発中は /api へのアクセスを、手元で動かしているExpress（ポート3000）へ転送する。
      // 本番（Vercel）では vercel.json の rewrites が同じ役割を果たす。
      "/api": "http://localhost:3000",
    },
  },
});
