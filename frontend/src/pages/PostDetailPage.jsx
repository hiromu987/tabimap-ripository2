// 記録の詳細画面：内容と地図を表示し、「編集」「削除」ができる。
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import Header from "../components/Header.jsx";
import PostMap from "../components/PostMap.jsx";
import Screen from "../components/Screen.jsx";
import { formatDate } from "../format.js";
import { dangerButton, errorClass } from "../ui.js";

export default function PostDetailPage() {
  const { id } = useParams(); // URL /posts/:id の :id
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api(`/posts/${id}`)
      .then((data) => setPost(data.post))
      .catch((cause) => setError(cause.message));
  }, [id]);

  // 削除：確認ダイアログで「OK」なら削除してホームへ戻る
  async function remove() {
    if (!window.confirm("この記録を削除します。よろしいですか？")) return;
    setDeleting(true);
    setError("");
    try {
      await api(`/posts/${id}`, { method: "DELETE" });
      navigate("/", { replace: true });
    } catch (cause) {
      setError(cause.message);
      setDeleting(false);
    }
  }

  return (
    <Screen>
      <Header
        title="記録の詳細"
        back="/"
        right={
          post && (
            <Link
              to={`/posts/${post.id}/edit`}
              className="pr-2 text-sm font-bold text-brand"
            >
              編集
            </Link>
          )
        }
      />
      <main className="space-y-5 p-4">
        {error && <p className={errorClass}>{error}</p>}
        {!post && !error && (
          <p className="py-10 text-center text-sm text-sub">読み込み中...</p>
        )}

        {post && (
          <>
            <section>
              <p className="text-xs text-sub">{formatDate(post.visitedOn)}</p>
              <h2 className="mt-1 text-xl font-bold leading-snug">
                {post.title}
              </h2>
              {post.placeName && (
                <p className="mt-2 text-sm text-brand">⌖ {post.placeName}</p>
              )}
            </section>

            {/* whitespace-pre-wrap：メモの改行をそのまま表示する */}
            {post.body && (
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                {post.body}
              </p>
            )}

            {/* ピンがある記録だけ地図を表示（onChangeを渡さない＝閲覧専用） */}
            {post.latitude !== null && (
              <PostMap
                value={{ latitude: post.latitude, longitude: post.longitude }}
                height={240}
              />
            )}

            <button
              type="button"
              className={dangerButton}
              onClick={remove}
              disabled={deleting}
            >
              {deleting ? "削除中..." : "この記録を削除する"}
            </button>
          </>
        )}
      </main>
    </Screen>
  );
}
