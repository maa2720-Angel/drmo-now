/**
 * `routes/api.js`
 * -----------------------------------------------------------------------------
 * 這裡專門放 API 路由（REST endpoints）。
 *
 * 目前版本目標：
 * - 前端送入任何訊息，都回覆固定字串：「API 尚未串接」
 *
 * 未來要串接 Gemini 時會在這裡：
 * - 從 `process.env` 讀取 API Key
 * - 呼叫 `@google/genai` 送出 prompt 並回傳模型回覆
 */

// 載入 Express，並取得 Router 物件，用來把路由拆成獨立模組
const express = require("express");

// 建立一個 Router（可以把它想成小型的 app，專門處理 /api 底下的路徑）
const router = express.Router();

/**
 * POST /api/chat
 * -----------------------------------------------------------------------------
 * 前端會用 fetch 送出：
 * - Content-Type: application/json
 * - Body: { "message": "使用者輸入..." }
 *
 * 我們目前不做任何 AI 串接，因此回傳固定訊息，讓前端先能跑起來。
 */
router.post("/chat", (req, res) => {
  // 從 request body 取出使用者訊息（先取出來留著，方便你之後接 API）
  const { message } = req.body || {};

  // 回傳 JSON 給前端
  res.json({
    ok: true,
    received: message ?? "",
    reply: "API 尚未串接"
  });
});

// 匯出 router，讓 server.js 可以 app.use("/api", router)
module.exports = router;

