// 全画面共通の「スマホ幅の枠」。PCで開いても中央に細い画面として表示される。
// withNav=true の画面は、下のナビゲーションに隠れないよう下に余白を取る。
export default function Screen({ children, withNav = false }) {
  return (
    <div
      className={`mx-auto min-h-dvh w-full max-w-[430px] bg-white shadow-xl shadow-brand/10 ${withNav ? "pb-24" : "pb-8"}`}
    >
      {children}
    </div>
  );
}
