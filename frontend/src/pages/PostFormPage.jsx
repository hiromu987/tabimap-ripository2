// 投稿の「作成」と「編集」を1つの画面で兼ねる。
//   /posts/new       → 作成（空のフォーム）
//   /posts/:id/edit  → 編集（既存の内容をフォームに入れる）
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import Header from "../components/Header.jsx";
import PostMap from "../components/PostMap.jsx";
import Screen from "../components/Screen.jsx";
import { todayString } from "../format.js";
import { errorClass, inputClass, primaryButton } from "../ui.js";

export default function PostFormPage() {
  const { id } = useParams(); // 編集のときだけURLに id が入る
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    body: "",
    placeName: "",
    visitedOn: todayString(),
  });
  const [point, setPoint] = useState(null); // 地図のピン { latitude, longitude } or null
  const [loading, setLoading] = useState(isEdit); // 編集時は既存データの取得が終わるまで待つ
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // 編集時：既存の記録を取得してフォームに入れる
  useEffect(() => {
    if (!isEdit) return;
    api(`/posts/${id}`)
      .then(({ post }) => {
        setForm({
          title: post.title,
          body: post.body,
          placeName: post.placeName,
          visitedOn: post.visitedOn,
        });
        setPoint(
          post.latitude === null
            ? null
            : { latitude: post.latitude, longitude: post.longitude },
        );
      })
      .catch((cause) => setError(cause.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // 入力欄の変更を form に反映する（update("title") のように項目名を渡して使う）
  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  // 保存：作成なら POST、編集なら PUT。成功したら詳細画面へ移動する
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = {
        ...form,
        latitude: point?.latitude ?? null,
        longitude: point?.longitude ?? null,
      };
      const data = isEdit
        ? await api(`/posts/${id}`, { method: "PUT", body })
        : await api("/posts", { method: "POST", body });
      navigate(`/posts/${data.post.id}`, { replace: true });
    } catch (cause) {
      setError(cause.message);
      setSaving(false);
    }
  }

  const back = isEdit ? `/posts/${id}` : "/";
  const title = isEdit ? "記録を編集" : "記録を作成";

  if (loading) {
    return (
      <Screen>
        <Header title={title} back={back} />
        <p className="p-10 text-center text-sm text-sub">読み込み中...</p>
      </Screen>
    );
  }
  // 編集対象が取得できなかった（存在しない・他人の記録など）
  if (isEdit && error && !form.title) {
    return (
      <Screen>
        <Header title={title} back={back} />
        <p className={`${errorClass} m-4`}>{error}</p>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title={title} back={back} />
      <form onSubmit={submit} className="space-y-5 p-4">
        <div>
          <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
            タイトル <span className="text-brand">*</span>
          </label>
          <input
            id="title"
            className={inputClass}
            value={form.title}
            onChange={update("title")}
            maxLength={120}
            required
            placeholder="例：中尊寺へ紅葉を見に行った"
          />
        </div>

        <div>
          <label
            htmlFor="visitedOn"
            className="mb-1.5 block text-sm font-medium"
          >
            旅行した日 <span className="text-brand">*</span>
          </label>
          <input
            id="visitedOn"
            type="date"
            className={inputClass}
            value={form.visitedOn}
            onChange={update("visitedOn")}
            required
          />
        </div>

        <div>
          <label
            htmlFor="placeName"
            className="mb-1.5 block text-sm font-medium"
          >
            場所の名前
          </label>
          <input
            id="placeName"
            className={inputClass}
            value={form.placeName}
            onChange={update("placeName")}
            maxLength={160}
            placeholder="例：中尊寺"
          />
        </div>

        <div>
          <label htmlFor="body" className="mb-1.5 block text-sm font-medium">
            思い出メモ
          </label>
          <textarea
            id="body"
            rows={5}
            className={inputClass}
            value={form.body}
            onChange={update("body")}
            maxLength={5000}
            placeholder="見たもの、食べたもの、感じたことなど"
          />
        </div>

        {/* 地図：タップした場所にピンを置く（任意） */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-medium">地図に残す（任意）</span>
            {point && (
              <button
                type="button"
                onClick={() => setPoint(null)}
                className="text-sm font-medium text-sub"
              >
                ピンを消す
              </button>
            )}
          </div>
          <PostMap value={point} onChange={setPoint} />
          <p className="mt-1.5 text-xs text-sub">
            {point
              ? "ピンを置きました。別の場所をタップすると移動できます。"
              : "地図をタップすると、その場所にピンを置けます。"}
          </p>
        </div>

        {error && <p className={errorClass}>{error}</p>}
        <button type="submit" className={primaryButton} disabled={saving}>
          {saving ? "保存中..." : isEdit ? "変更を保存する" : "記録を保存する"}
        </button>
      </form>
    </Screen>
  );
}
