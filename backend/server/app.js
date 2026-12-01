// Expressアプリ本体。ルーティング（どのURLをどのファイルが処理するか）を決める。
// ここでは app を作ってエクスポートするだけ。
//   ・手元の開発  → server/dev.js が listen して起動
//   ・Vercel本番 → api/index.js がこの app をそのまま使う
import express from "express";
import pool from "./db.js";
import authRoutes from "./routes/auth.js";
import postRoutes from "./routes/posts.js";

const app = express();

// リクエストのJSON本文を読み取れるようにする（サイズは100KBまで）
app.use(express.json({ limit: "100kb" }));

// 動作確認用：ブラウザで /api/health を開くと、DBに繋がっているか分かる
app.get("/api/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// 存在しないAPIのURLは404のJSONを返す
app.use("/api", (req, res) =>
  res.status(404).json({ message: "APIが見つかりません。" }),
);

// すべてのエラーをここでまとめて処理する（各APIの throw / next(error) の行き先）
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error(error);
  const status = Number(error.status || 500);
  // 500系は内部情報を隠し、400系（入力ミスなど）はメッセージをそのまま返す
  res
    .status(status)
    .json({
      message:
        status >= 500 ? "サーバーでエラーが発生しました。" : error.message,
    });
});

export default app;
