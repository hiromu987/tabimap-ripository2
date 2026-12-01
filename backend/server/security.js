// パスワードとログイン用トークンを安全に扱う関数をまとめたファイル。
// Node.js標準の crypto だけを使うので、追加ライブラリは不要。
import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);

// 登録時：パスワード → 「ソルト:ハッシュ」の文字列に変換（元のパスワードには戻せない）
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex"); // ユーザーごとに違うランダム文字列
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

// ログイン時：入力されたパスワードが、保存済みハッシュと一致するか確認する
export async function verifyPassword(password, saved) {
  const [salt, keyHex] = String(saved || "").split(":");
  if (!salt || !keyHex) return false;
  const savedKey = Buffer.from(keyHex, "hex");
  if (savedKey.length !== 64) return false;
  const actualKey = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(savedKey, actualKey); // 比較時間から推測されない安全な比較
}

// ログイン成功時にブラウザへ渡す、推測できない合言葉（トークン）を作る
export const createToken = () => crypto.randomBytes(32).toString("hex");

// DBにはトークンそのものではなくハッシュを保存する（DBが漏れても悪用されにくい）
export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
