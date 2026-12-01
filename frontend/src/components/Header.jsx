// 画面上部のヘッダー。中央にタイトル、左に戻るボタン、右に任意の操作（編集など）。
// back に遷移先のURLを渡すと「‹」ボタンが表示される。
import { Link } from "react-router-dom";

export default function Header({ title, back, right }) {
  return (
    <header className="sticky top-0 z-20 grid h-14 grid-cols-[3.5rem_1fr_3.5rem] items-center border-b border-line bg-white/95 px-2 backdrop-blur">
      <div>
        {back && (
          <Link
            to={back}
            aria-label="戻る"
            className="flex h-10 w-10 items-center justify-center text-3xl leading-none text-ink"
          >
            ‹
          </Link>
        )}
      </div>
      <h1 className="truncate text-center text-base font-bold text-ink">
        {title}
      </h1>
      <div className="text-right">{right}</div>
    </header>
  );
}
