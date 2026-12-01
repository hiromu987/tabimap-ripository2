// MySQL(TiDB)への接続を1か所にまとめるファイル。
// 他のファイルは「import pool from './db.js'」で使い回す。
import "dotenv/config"; // .env の中身を process.env に読み込む（本番はVercelの環境変数が入る）
import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "tabimap",
  // クラウドDBは暗号化(TLS)接続が必須。DB_SSL=false のときだけ暗号化なし（自分のPCのMySQL用）
  ssl:
    process.env.DB_SSL === "false"
      ? undefined
      : { minVersion: "TLSv1.2", rejectUnauthorized: true },
  waitForConnections: true,
  connectionLimit: 3, // サーバーレスは関数ごとに接続するので、少なめにしてDBを守る
  charset: "utf8mb4",
  dateStrings: true, // DATE型を "2026-12-01" という文字列のまま受け取る（時差ズレ防止）
});

export default pool;
