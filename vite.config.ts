import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// ローカル開発でAPI（/api/chat）込みで動かす場合は `vercel dev` を使う
// `npm run dev` はUIのみ（API呼び出しは失敗するがリトライUIの確認は可能）
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
