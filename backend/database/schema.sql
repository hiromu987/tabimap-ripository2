-- tabimap用データベース（MySQL互換：TiDB Cloud / MySQL 8 どちらでも動く）
-- TiDB Cloudの「SQL Editor」、またはMySQLクライアントに貼り付けて、上から順に実行する。

CREATE DATABASE IF NOT EXISTS tabimap;
USE tabimap;

-- ① users：登録したユーザー。パスワードは平文で保存せず、ハッシュ化した文字列だけを保存する。
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(254) NOT NULL UNIQUE,   -- 同じメールアドレスの二重登録を防ぐ
  password_hash VARCHAR(200) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

-- ② sessions：ログイン状態。ブラウザに渡す合言葉(トークン)そのものではなく、そのハッシュを保存する。
CREATE TABLE IF NOT EXISTS sessions (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,                 -- この日時を過ぎるとログイン無効
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

-- ③ posts：旅行記録（投稿）。1件の記録に、地図のピン(緯度・経度)を1つ持たせられる。
CREATE TABLE IF NOT EXISTS posts (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT UNSIGNED NOT NULL,          -- 誰の記録か（users.id と関連付け）
  title      VARCHAR(120) NOT NULL,
  body       TEXT NULL,                         -- 思い出のメモ
  place_name VARCHAR(160) NOT NULL DEFAULT '',  -- 場所の名前（例：中尊寺）
  latitude   DECIMAL(10,7) NULL,                -- 緯度（ピンを置かない場合は NULL）
  longitude  DECIMAL(10,7) NULL,                -- 経度
  visited_on DATE NOT NULL,                     -- 旅行した日
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_posts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_posts_user_date (user_id, visited_on)  -- 「自分の記録を日付順」を速くする
) DEFAULT CHARSET=utf8mb4;
