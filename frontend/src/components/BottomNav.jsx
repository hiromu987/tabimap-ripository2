// 画面下のナビゲーション：ホーム / 投稿作成 / アルバム / マイページ。
// アルバムは今回「ボタンのみ」なので、押すと予告メッセージを出すだけ。
import { Link, NavLink } from "react-router-dom";

// アイコンはSVGを直接書いている（画像ファイル不要）。currentColor＝親の文字色に合わせて色が変わる。
const iconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const HomeIcon = () => (
  <svg {...iconProps}>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h14V10" />
  </svg>
);
const AlbumIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.8" />
    <path d="M21 16l-5-5-8 8" />
  </svg>
);
const UserIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
);

// ナビの1項目の見た目。選択中は青、それ以外はグレー
const itemClass = (active) =>
  `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-brand" : "text-sub"}`;

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-[430px] items-end border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <NavLink to="/" end className={({ isActive }) => itemClass(isActive)}>
        <HomeIcon />
        ホーム
      </NavLink>

      {/* 中央の投稿作成ボタン：少し浮かせて目立たせる */}
      <Link
        to="/posts/new"
        aria-label="投稿作成"
        className="flex flex-1 justify-center pb-1.5"
      >
        <span className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-3xl font-light text-white shadow-lg shadow-brand/40">
          +
        </span>
      </Link>

      <button
        type="button"
        className={itemClass(false)}
        onClick={() => alert("アルバムは今後追加予定です。")}
      >
        <AlbumIcon />
        アルバム
      </button>

      <NavLink to="/profile" className={({ isActive }) => itemClass(isActive)}>
        <UserIcon />
        マイページ
      </NavLink>
    </nav>
  );
}
