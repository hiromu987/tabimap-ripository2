// Vercel用の入口ファイル。
// Vercelは /api フォルダのファイルを「サーバーレス関数」として動かす。
// Expressアプリをそのままエクスポートすれば、すべての /api/... のリクエストを処理できる。
import app from "../server/app.js";

export default app;
