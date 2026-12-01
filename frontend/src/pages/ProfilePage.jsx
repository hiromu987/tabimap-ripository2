// マイページ：アイコン・名前・メール・実績(3つの数字)・メニュー。
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import BottomNav from "../components/BottomNav.jsx";
import Header from "../components/Header.jsx";
import Screen from "../components/Screen.jsx";
import { errorClass } from "../ui.js";

// メニュー1行分の見た目（アイコン + ラベル + ›）。button / submit どちらにも使う
const rowClass =
  "flex w-full items-center gap-4 border-b border-line px-1 py-5 text-left text-[15px] text-ink transition active:bg-mist";

export default function ProfilePage() {
  const { user, updateName, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState(""); // 「保存しました」などの通知
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // 実績の数字を出すために、自分の記録一覧を取得する
  useEffect(() => {
    api("/posts")
      .then((data) => setPosts(data.posts))
      .catch(() => {});
  }, []);

  // 3つの数字：投稿数 / 地図のピンがある記録の数 / 旅行した日数（日付の重複を除いた数）
  const postCount = posts.length;
  const placeCount = posts.filter((post) => post.latitude !== null).length;
  const dayCount = new Set(posts.map((post) => post.visitedOn)).size;

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      await updateName(name.trim());
      setMessage("プロフィールを保存しました。");
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen withNav>
      <Header title="マイページ" back="/" />
      <form onSubmit={save} className="px-6 pt-8">
        {/* アイコン：画像アップロードは今回作らないので、固定のシルエットを表示 */}
        <div className="flex flex-col items-center">
          <div className="flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full bg-neutral-200 ring-4 ring-mist">
            <svg
              viewBox="0 0 64 64"
              className="h-full w-full"
              aria-label="プロフィール画像"
            >
              <circle cx="32" cy="25" r="11" fill="#fff" />
              <path d="M10 62c0-14 10-22 22-22s22 8 22 22z" fill="#fff" />
            </svg>
          </div>
          <button
            type="button"
            onClick={() => alert("プロフィール画像の変更は今後追加予定です。")}
            className="mt-3 text-sm font-bold text-sub"
          >
            プロフィール画像を変更
          </button>
        </div>

        {/* 名前の編集 */}
        <div className="mt-6 flex items-center gap-3">
          <label htmlFor="profile-name" className="text-sm font-bold">
            名前
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            required
            className="min-w-0 flex-1 rounded-full border border-line px-5 py-3 text-center text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <p className="mt-3 break-all text-center text-xs text-sub">
          {user.email}
        </p>

        {/* 実績 */}
        <div className="mt-6 grid grid-cols-3 border-y border-line py-5 text-center">
          <div>
            <strong className="block text-2xl">{postCount}</strong>
            <small className="text-xs text-sub">投稿数</small>
          </div>
          <div>
            <strong className="block text-2xl">{placeCount}</strong>
            <small className="text-xs text-sub">訪問地点</small>
          </div>
          <div>
            <strong className="block text-2xl">{dayCount}</strong>
            <small className="text-xs text-sub">旅行日数</small>
          </div>
        </div>

        {message && (
          <p className="mt-4 rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand">
            {message}
          </p>
        )}
        {error && <p className={`${errorClass} mt-4`}>{error}</p>}

        {/* メニュー */}
        <div className="mt-4">
          <button type="submit" disabled={saving} className={rowClass}>
            <span className="w-5 text-center text-sub">✓</span>
            <span className="flex-1">
              {saving ? "保存中..." : "プロフィールを保存"}
            </span>
            <span className="text-sub">›</span>
          </button>
          <button
            type="button"
            onClick={() => alert("設定は今後追加予定です。")}
            className={rowClass}
          >
            <span className="w-5 text-center text-sub">⚙</span>
            <span className="flex-1">設定</span>
            <span className="text-sub">›</span>
          </button>
          <button type="button" onClick={logout} className={rowClass}>
            <span className="w-5 text-center text-sub">⇥</span>
            <span className="flex-1">ログアウト</span>
            <span className="text-sub">›</span>
          </button>
        </div>
      </form>
      <BottomNav />
    </Screen>
  );
}
