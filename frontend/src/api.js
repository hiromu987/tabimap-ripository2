// サーバー(API)との通信を1か所にまとめるファイル。
// 画面側は「await api('/posts')」のように呼ぶだけでよい。
const TOKEN_KEY = "tabimap-token"; // ログイン用トークンをブラウザに保存するときの名前

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token
    ? localStorage.setItem(TOKEN_KEY, token)
    : localStorage.removeItem(TOKEN_KEY);

// 通信エラー用のエラー型。status（HTTPの番号）を持たせて、401のときだけログアウト扱いにできるようにする
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// api("/posts")                                   → GET
// api("/posts", { method: "POST", body: {...} })  → POST（bodyは自動でJSONに変換）
export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`; // ログイン中はトークンを毎回付ける

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // ネット切断・サーバー停止など。status 0 として扱う
    throw new ApiError(
      "サーバーに接続できませんでした。通信状況を確認してください。",
      0,
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiError(
      data?.message || "エラーが発生しました。",
      response.status,
    );
  return data;
}
