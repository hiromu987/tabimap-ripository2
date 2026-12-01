// 認証まわりのAPI：ユーザー登録・ログイン・ログアウト・自分の情報・名前の変更。
// URLの先頭は /api/auth （app.js で設定）。
import { Router } from "express";
import pool from "../db.js";
import {
  hashPassword,
  verifyPassword,
  createToken,
  hashToken,
} from "../security.js";
import { httpError, wrap, requireAuth } from "../middleware.js";

const router = Router();

// ログイン用トークンを作って sessions テーブルに保存し、ブラウザに渡す値を返す（有効期間30日）
async function issueSession(userId) {
  const token = createToken();
  await pool.execute(
    "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))",
    [userId, hashToken(token)],
  );
  return token;
}

// POST /api/auth/register ：ユーザー登録（登録後そのままログイン状態にする）
router.post(
  "/register",
  wrap(async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    // 入力チェック（フロントでもチェックするが、サーバー側でも必ず行う）
    if (!name || name.length > 80)
      throw httpError(400, "名前は1〜80文字で入力してください。");
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254)
      throw httpError(400, "メールアドレスの形式が正しくありません。");
    if (password.length < 8 || password.length > 100)
      throw httpError(400, "パスワードは8〜100文字で入力してください。");

    try {
      const passwordHash = await hashPassword(password);
      const [result] = await pool.execute(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
        [name, email, passwordHash],
      );
      const token = await issueSession(result.insertId);
      res
        .status(201)
        .json({ user: { id: String(result.insertId), name, email }, token });
    } catch (error) {
      // emailのUNIQUE制約に引っかかった＝すでに登録済み
      if (error.code === "ER_DUP_ENTRY")
        throw httpError(409, "このメールアドレスはすでに登録されています。");
      throw error;
    }
  }),
);

// POST /api/auth/login ：メールアドレスとパスワードでログイン
router.post(
  "/login",
  wrap(async (req, res) => {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password)
      throw httpError(400, "メールアドレスとパスワードを入力してください。");

    const [rows] = await pool.execute(
      "SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    // 「メールが無い」と「パスワードが違う」を区別せず、同じメッセージにする（アカウントの有無を教えない）
    if (
      !rows.length ||
      !(await verifyPassword(password, rows[0].password_hash))
    ) {
      throw httpError(401, "メールアドレスまたはパスワードが違います。");
    }
    const token = await issueSession(rows[0].id);
    res.json({
      user: {
        id: String(rows[0].id),
        name: rows[0].name,
        email: rows[0].email,
      },
      token,
    });
  }),
);

// GET /api/auth/me ：トークンから「いまログインしている人」を返す（ページを開き直したときの確認用）
router.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));

// POST /api/auth/logout ：このブラウザのログイン状態（セッション）を削除する
router.post(
  "/logout",
  requireAuth,
  wrap(async (req, res) => {
    await pool.execute("DELETE FROM sessions WHERE token_hash = ?", [
      req.tokenHash,
    ]);
    res.json({ message: "ログアウトしました。" });
  }),
);

// PUT /api/auth/profile ：名前を変更する（マイページの「プロフィールを保存」）
router.put(
  "/profile",
  requireAuth,
  wrap(async (req, res) => {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 80)
      throw httpError(400, "名前は1〜80文字で入力してください。");
    await pool.execute("UPDATE users SET name = ? WHERE id = ?", [
      name,
      req.user.id,
    ]);
    res.json({ user: { ...req.user, name } });
  }),
);

export default router;
