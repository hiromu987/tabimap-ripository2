// 手元のPCで開発するときだけ使う起動ファイル（npm run dev から呼ばれる）。
// Vercelでは使われない。
import app from "./app.js";

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`tabimap API: http://localhost:${PORT}`));
