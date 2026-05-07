/**
 * `server.js`
 * -----------------------------------------------------------------------------
 * 這是後端主程式（Express Server）。
 *
 * 目前版本目標：
 * - 提供 `public/` 內的靜態檔案（index.html、style.css、script.js）
 * - 提供聊天 API：POST /api/chat
 * - 串接 Google Gemini（使用 @google/genai）
 * - 伺服器預設跑在 http://localhost:3000（可用環境變數 PORT 調整）
 *
 * 注意：
 * - 使用 dotenv 讀取環境變數（例如之後會用到的 API KEY）。
 */

// -----------------------------------------------------------------------------
// 由於我們要使用 @google/genai 的 ESM import 用法，因此本專案 package.json
// 已設定 "type": "module"。這裡也改用 import 語法。
// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// 重要：dotenv 必須「最先」載入
// -----------------------------------------------------------------------------
// 在 ESM（type: module）下，模組 import 會在執行本檔案程式碼前先載入依賴。
// 如果我們先 import 其他路由檔（其中會讀取 process.env），再 config dotenv，
// 就會造成路由檔讀到的環境變數是空的。
//
// 所以這裡使用 `dotenv/config` 這種「一行啟動」的方式，並且放在最上面，
// 確保後續所有模組都能讀到正確的 process.env。
import "dotenv/config";

// 載入 Node.js 內建模組：`path` 用來處理檔案路徑
import path from "path";

// 取得目前檔案所在目錄（ESM 沒有 __dirname，需要自己建立）
import { fileURLToPath } from "url";

// 載入第三方套件：Express 是我們的後端 Web Framework
import express from "express";

// 載入我們自己寫的聊天 API 路由（會用到 process.env.GEMINI_API_KEY）
import chatRouter from "./routes/chat.js";

// 建立 Express 應用程式實例
const app = express();

// ESM 下建立 __dirname 等價物
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 設定伺服器埠號：
// - Zeabur（以及多數雲端平台）會用環境變數 PORT 指定要監聽的埠號
// - 本機開發時若沒有設定 PORT，就用 3000
// - 這裡依照部署常見寫法：const PORT = process.env.PORT || 3000;
const PORT = process.env.PORT || 3000;

/**
 * 讓 Express 解析 JSON request body。
 * 這樣前端用 fetch 送 `{ message: "..." }` 才能在後端 `req.body` 讀到內容。
 */
app.use(express.json());

/**
 * 提供靜態檔案：
 * - 把 `public/` 當成網站根目錄
 * - 使用者打開 `/` 時，會由 Express 自動回傳 `public/index.html`
 */
app.use(
  express.static(path.join(__dirname, "public"), {
    /**
     * 快取處理（重要）：
     * - 開發時我們希望每次重新整理都拿到最新的前端檔案，避免快取造成「看起來沒更新」
     * - 部署到線上後你可以把這段改回可快取的設定（搭配檔名 hash 會更理想）
     */
    setHeaders(res) {
      res.setHeader("Cache-Control", "no-store");
    }
  })
);

/**
 * 掛載 API 路由：
 * - 所有 `/api/...` 的請求都交給 `routes/chat.js` 處理
 * - 其中 POST /api/chat 會呼叫 Gemini
 */
app.use("/api", chatRouter);

/**
 * 啟動伺服器：
 * - listen 之後就可以用瀏覽器開 `http://localhost:3000`
 */
app.listen(PORT, () => {
  console.log(`✅ Server 已啟動： http://localhost:${PORT}`);
});

