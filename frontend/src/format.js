// 日付まわりの小さな便利関数。

// "2026-12-01" → "2026.12.01"（画面表示用）
export function formatDate(value) {
  return value ? value.replaceAll("-", ".") : "";
}

// 今日の日付を "YYYY-MM-DD" で返す（投稿作成フォームの初期値）。
// toISOString() だとUTC基準で日本では日付がずれることがあるため、手元の時刻から組み立てる。
export function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}
