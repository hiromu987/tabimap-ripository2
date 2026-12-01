// Reactアプリの起動ファイル。index.html の <div id="root"> に画面を描画する。
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // URLに応じて画面を切り替える仕組み
import "leaflet/dist/leaflet.css"; // 地図ライブラリのスタイル（これが無いと地図が崩れる）
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./AuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
