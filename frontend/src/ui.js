// 入力欄・ボタンで共通して使うTailwindのクラス名をまとめたファイル。
// デザインを変えたいときは、ここを直すと全画面に反映される。
export const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-sub/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export const primaryButton =
  "inline-flex w-full items-center justify-center rounded-full bg-brand px-5 py-3.5 text-[15px] font-bold text-white transition hover:bg-brand-dark disabled:opacity-50";

export const secondaryButton =
  "inline-flex w-full items-center justify-center rounded-full border border-brand px-5 py-3.5 text-[15px] font-bold text-brand transition hover:bg-brand/5 disabled:opacity-50";

export const dangerButton =
  "inline-flex w-full items-center justify-center rounded-full border border-red-200 px-5 py-3.5 text-[15px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50";

// フォームのエラー表示用
export const errorClass = "rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600";
