// ログイン画面。「ログイン」と「新規登録」を、同じ画面の中で切り替える。
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import Screen from "../components/Screen.jsx";
import { errorClass, inputClass, primaryButton } from "../ui.js";

export default function LoginPage() {
  const { user, status, login, register } = useAuth();
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // トークン確認中は何も出さない（一瞬ログイン画面が見えてしまうのを防ぐ）
  if (status === "loading") return null;
  // すでにログイン済みならホームへ
  if (user) return <Navigate to="/" replace />;

  const isRegister = mode === "register";

  // フォーム送信：成功すると user がセットされ、上の <Navigate> で自動的にホームへ移動する
  async function submit(event) {
    event.preventDefault(); // ブラウザ標準のページ再読み込みを止める
    setBusy(true);
    setError("");
    try {
      if (isRegister) await register(name.trim(), email, password);
      else await login(email, password);
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }

  // ログイン⇔新規登録の切り替え
  function switchMode() {
    setMode(isRegister ? "login" : "register");
    setError("");
  }

  return (
    <Screen>
      <div className="px-7 pb-10 pt-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-brand">
            tabimap
          </h1>
          <p className="mt-3 text-sm text-sub">旅の記録を、地図に残そう。</p>
        </div>

        <form onSubmit={submit} className="mt-10 space-y-4">
          {isRegister && (
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-medium"
              >
                名前
              </label>
              <input
                id="name"
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
                placeholder="例：たび太郎"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
              メールアドレス
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium"
            >
              パスワード
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={isRegister ? 8 : undefined}
              required
              placeholder={isRegister ? "8文字以上" : "パスワード"}
            />
          </div>

          {error && <p className={errorClass}>{error}</p>}

          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? "送信中..." : isRegister ? "登録してはじめる" : "ログイン"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-sub">
          {isRegister ? "アカウントをお持ちの方は" : "はじめての方は"}
          <button
            type="button"
            onClick={switchMode}
            className="ml-1 font-bold text-brand"
          >
            {isRegister ? "ログイン" : "新規登録"}
          </button>
        </p>
      </div>
    </Screen>
  );
}
