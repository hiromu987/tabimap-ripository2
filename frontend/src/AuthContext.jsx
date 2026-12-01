// 「いまログインしている人」を、アプリ全体で共有するためのファイル（React Context）。
// どの画面からでも const { user, logout } = useAuth(); で取り出せる。
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, getToken, setToken } from "./api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // status: "loading"=確認中 / "ready"=確認済み / "error"=サーバーに繋がらない
  const [status, setStatus] = useState(getToken() ? "loading" : "ready");

  // アプリを開いたとき、保存済みトークンがあれば「まだ有効か」をサーバーに確認する
  const check = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setStatus("ready");
      return;
    }
    setStatus("loading");
    try {
      const data = await api("/auth/me");
      setUser(data.user);
      setStatus("ready");
    } catch (error) {
      if (error.status === 401) {
        // 期限切れ・無効なトークン → ログアウト状態にする
        setToken(null);
        setUser(null);
        setStatus("ready");
      } else {
        // 通信エラーなどでは、トークンを消さずに「再試行」を出す（勝手にログアウトさせない）
        setStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  // ログイン／登録に成功したら、トークンを保存してユーザー情報をセットする
  const finishLogin = (data) => {
    setToken(data.token);
    setUser(data.user);
  };
  const login = async (email, password) =>
    finishLogin(
      await api("/auth/login", { method: "POST", body: { email, password } }),
    );
  const register = async (name, email, password) =>
    finishLogin(
      await api("/auth/register", {
        method: "POST",
        body: { name, email, password },
      }),
    );

  const logout = async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // サーバーに繋がらなくても、このブラウザ上のログアウトは必ず行う
    }
    setToken(null);
    setUser(null);
  };

  const updateName = async (name) => {
    const data = await api("/auth/profile", { method: "PUT", body: { name } });
    setUser(data.user);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        retry: check,
        login,
        register,
        logout,
        updateName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
