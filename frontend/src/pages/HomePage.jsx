// ホーム画面：ヘッダー(タイトル) + 旅行記録の一覧 + 下のナビゲーション。
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BottomNav from "../components/BottomNav.jsx";
import Header from "../components/Header.jsx";
import PostCard from "../components/PostCard.jsx";
import Screen from "../components/Screen.jsx";
import { errorClass } from "../ui.js";

export default function HomePage() {
  const [posts, setPosts] = useState(null); // null＝読み込み中
  const [error, setError] = useState("");

  // 画面を開いたときに、自分の記録一覧をサーバーから取得する
  useEffect(() => {
    api("/posts")
      .then((data) => setPosts(data.posts))
      .catch((cause) => setError(cause.message));
  }, []);

  return (
    <Screen withNav>
      <Header title="tabimap" />
      <main className="space-y-3 p-4">
        {error && <p className={errorClass}>{error}</p>}
        {!error && posts === null && (
          <p className="py-10 text-center text-sm text-sub">読み込み中...</p>
        )}

        {/* 記録がまだ無いとき：次の行動を案内する */}
        {posts && posts.length === 0 && (
          <div className="space-y-4 py-16 text-center">
            <p className="text-sm leading-relaxed text-sub">
              まだ旅の記録がありません。
              <br />
              最初の思い出を残しましょう。
            </p>
            <Link
              to="/posts/new"
              className="inline-flex rounded-full bg-brand px-8 py-3.5 text-[15px] font-bold text-white transition hover:bg-brand-dark"
            >
              記録を作成する
            </Link>
          </div>
        )}

        {posts?.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </main>
      <BottomNav />
    </Screen>
  );
}
