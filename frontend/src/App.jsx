// 画面（ページ）とURLの対応表。ログインが必要な画面は <Protected> で包む。
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Screen from "./components/Screen.jsx";
import { primaryButton } from "./ui.js";
import LoginPage from "./pages/LoginPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import PostFormPage from "./pages/PostFormPage.jsx";
import PostDetailPage from "./pages/PostDetailPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

// ログイン必須の画面を守る。未ログインならログイン画面へ移動させる。
function Protected({ children }) {
  const { user, status, retry } = useAuth();

  if (status === "loading") {
    return (
      <Screen>
        <p className="p-10 text-center text-sub">読み込み中...</p>
      </Screen>
    );
  }
  if (status === "error") {
    return (
      <Screen>
        <div className="space-y-4 p-10 text-center">
          <p className="text-sub">サーバーに接続できませんでした。</p>
          <button type="button" className={primaryButton} onClick={retry}>
            再読み込み
          </button>
        </div>
      </Screen>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <HomePage />
          </Protected>
        }
      />
      <Route
        path="/posts/new"
        element={
          <Protected>
            <PostFormPage />
          </Protected>
        }
      />
      <Route
        path="/posts/:id"
        element={
          <Protected>
            <PostDetailPage />
          </Protected>
        }
      />
      <Route
        path="/posts/:id/edit"
        element={
          <Protected>
            <PostFormPage />
          </Protected>
        }
      />
      <Route
        path="/profile"
        element={
          <Protected>
            <ProfilePage />
          </Protected>
        }
      />
      {/* 上のどれにも当てはまらないURLはホームへ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
