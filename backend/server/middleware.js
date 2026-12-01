// 各APIで共通して使う「部品」をまとめたファイル。
import pool from "./db.js";
import { hashToken } from "./security.js";

// ステータスコード付きのエラーを作る。例：throw httpError(400, "入力が正しくありません")
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// async関数で起きたエラーを、Expressのエラー処理（app.jsの最後）へ渡すためのラッパー。
// これを使うと、各APIで try/catch を毎回書かなくてよい。
export const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// ログイン必須のAPIの入口で使う。
// 「Authorization: Bearer トークン」を確認し、正しければ req.user に利用者情報を入れる。
export const requireAuth = wrap(async (req, res, next) => {
  const match = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!match) throw httpError(401, "ログインしてください。");

  const [rows] = await pool.execute(
    "SELECT users.id, users.name, users.email, sessions.token_hash " +
      "FROM sessions INNER JOIN users ON users.id = sessions.user_id " +
      "WHERE sessions.token_hash = ? AND sessions.expires_at > NOW() LIMIT 1",
    [hashToken(match[1])],
  );
  if (rows.length === 0)
    throw httpError(
      401,
      "ログインの有効期限が切れました。もう一度ログインしてください。",
    );

  req.user = {
    id: String(rows[0].id),
    name: rows[0].name,
    email: rows[0].email,
  };
  req.tokenHash = rows[0].token_hash; // ログアウト時にこのセッションを消すために保持
  next();
});
