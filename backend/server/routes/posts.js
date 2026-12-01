// 旅行記録（投稿）のAPI：一覧・詳細・登録・編集・削除。 URLの先頭は /api/posts。
// すべてログイン必須。しかも「自分の記録だけ」を操作できるよう、毎回 user_id で絞り込む。
import { Router } from "express";
import pool from "../db.js";
import { httpError, wrap, requireAuth } from "../middleware.js";

const router = Router();
router.use(requireAuth); // このファイルの全APIにログインチェックをかける

// SELECTで取り出す列（使い回すので定数にしておく）
const COLUMNS =
  "id, title, body, place_name, latitude, longitude, visited_on, created_at";

// DBの行（snake_case）を、フロントで使う形（camelCase）に変換する
function toPost(row) {
  return {
    id: String(row.id),
    title: row.title,
    body: row.body || "",
    placeName: row.place_name || "",
    latitude: row.latitude === null ? null : Number(row.latitude), // DECIMALは文字列で届くので数値に直す
    longitude: row.longitude === null ? null : Number(row.longitude),
    visitedOn: String(row.visited_on).slice(0, 10),
    createdAt: row.created_at,
  };
}

// URLの :id が正しい数字か確認する
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1)
    throw httpError(404, "記録が見つかりません。");
  return id;
}

// 自分の記録を1件取得する。無ければ404（他人の記録も「無い」扱いにして存在を隠す）
async function findPost(id, userId) {
  const [rows] = await pool.execute(
    `SELECT ${COLUMNS} FROM posts WHERE id = ? AND user_id = ? LIMIT 1`,
    [id, userId],
  );
  if (!rows.length) throw httpError(404, "記録が見つかりません。");
  return toPost(rows[0]);
}

// 登録・編集で送られてきた内容を検証し、DBに入れる形に整える
function validatePost(body) {
  const title = String(body.title || "").trim();
  const text = String(body.body || "").trim();
  const placeName = String(body.placeName || "").trim();
  const visitedOn = String(body.visitedOn || "");

  if (!title || title.length > 120)
    throw httpError(400, "タイトルは1〜120文字で入力してください。");
  if (text.length > 5000)
    throw httpError(400, "メモは5000文字以内で入力してください。");
  if (placeName.length > 160)
    throw httpError(400, "場所の名前は160文字以内で入力してください。");
  // 形式(YYYY-MM-DD)に加え、実在する日付かも確認する（"2026-02-31" や "2026-13-01" を弾く）
  const date = new Date(`${visitedOn}T00:00:00Z`);
  const isRealDate =
    /^\d{4}-\d{2}-\d{2}$/.test(visitedOn) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === visitedOn;
  if (!isRealDate) throw httpError(400, "日付を正しく入力してください。");

  // 地図のピン：緯度と経度は「両方ある」か「両方ない」のどちらか
  const hasLat =
    body.latitude !== null &&
    body.latitude !== undefined &&
    body.latitude !== "";
  const hasLng =
    body.longitude !== null &&
    body.longitude !== undefined &&
    body.longitude !== "";
  if (hasLat !== hasLng)
    throw httpError(400, "地図の位置情報が正しくありません。");

  let latitude = null;
  let longitude = null;
  if (hasLat) {
    latitude = Number(body.latitude);
    longitude = Number(body.longitude);
    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw httpError(400, "地図の位置情報が正しくありません。");
    }
    // DBの DECIMAL(10,7) に合わせて小数7桁に丸める
    latitude = Number(latitude.toFixed(7));
    longitude = Number(longitude.toFixed(7));
  }
  return { title, text, placeName, latitude, longitude, visitedOn };
}

// GET /api/posts ：自分の記録の一覧（旅行した日が新しい順）
router.get(
  "/",
  wrap(async (req, res) => {
    const [rows] = await pool.execute(
      `SELECT ${COLUMNS} FROM posts WHERE user_id = ? ORDER BY visited_on DESC, id DESC`,
      [req.user.id],
    );
    res.json({ posts: rows.map(toPost) });
  }),
);

// GET /api/posts/:id ：記録の詳細
router.get(
  "/:id",
  wrap(async (req, res) => {
    res.json({ post: await findPost(parseId(req.params.id), req.user.id) });
  }),
);

// POST /api/posts ：記録を新規登録
router.post(
  "/",
  wrap(async (req, res) => {
    const p = validatePost(req.body);
    const [result] = await pool.execute(
      "INSERT INTO posts (user_id, title, body, place_name, latitude, longitude, visited_on) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        req.user.id,
        p.title,
        p.text,
        p.placeName,
        p.latitude,
        p.longitude,
        p.visitedOn,
      ],
    );
    res
      .status(201)
      .json({ post: await findPost(result.insertId, req.user.id) });
  }),
);

// PUT /api/posts/:id ：記録を編集
router.put(
  "/:id",
  wrap(async (req, res) => {
    const id = parseId(req.params.id);
    await findPost(id, req.user.id); // 自分の記録か確認（違えば404）
    const p = validatePost(req.body);
    await pool.execute(
      "UPDATE posts SET title = ?, body = ?, place_name = ?, latitude = ?, longitude = ?, visited_on = ? WHERE id = ? AND user_id = ?",
      [
        p.title,
        p.text,
        p.placeName,
        p.latitude,
        p.longitude,
        p.visitedOn,
        id,
        req.user.id,
      ],
    );
    res.json({ post: await findPost(id, req.user.id) });
  }),
);

// DELETE /api/posts/:id ：記録を削除
router.delete(
  "/:id",
  wrap(async (req, res) => {
    const [result] = await pool.execute(
      "DELETE FROM posts WHERE id = ? AND user_id = ?",
      [parseId(req.params.id), req.user.id],
    );
    if (result.affectedRows === 0)
      throw httpError(404, "記録が見つかりません。");
    res.json({ message: "削除しました。" });
  }),
);

export default router;
