// ホーム画面の一覧に並べる「1件分のカード」。タップすると詳細画面へ移動する。
import { Link } from "react-router-dom";
import { formatDate } from "../format.js";

export default function PostCard({ post }) {
  return (
    <Link
      to={`/posts/${post.id}`}
      className="block rounded-2xl border border-line bg-white p-4 shadow-sm transition active:bg-mist"
    >
      <p className="text-xs text-sub">{formatDate(post.visitedOn)}</p>
      <h2 className="mt-1 text-base font-bold text-ink">{post.title}</h2>
      {post.placeName && (
        <p className="mt-1 text-sm text-brand">⌖ {post.placeName}</p>
      )}
      {/* line-clamp-2：メモが長くても2行で省略表示する */}
      {post.body && (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-sub">
          {post.body}
        </p>
      )}
    </Link>
  );
}
