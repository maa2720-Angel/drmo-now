/**
 * `routes/chat.js`
 * -----------------------------------------------------------------------------
 * 這裡處理「聊天」相關的 API。
 *
 * 路由：
 * - POST /api/chat
 *
 * 功能：
 * - 接收前端傳來的使用者訊息
 * - 呼叫 Google Gemini（使用 @google/genai）
 * - 把 AI 回覆以 JSON 回傳給前端
 *
 * 重要安全原則：
 * - API Key 必須從環境變數 `process.env.GEMINI_API_KEY` 讀取
 * - 絕對不要把 Key 寫死在程式碼或前端
 */

import express from "express";
import { GoogleGenAI } from "@google/genai";

// 建立 Router：server.js 會用 app.use("/api", router) 掛載
const router = express.Router();

/**
 * 注意：不要在模組載入階段就建立 AI client
 * -----------------------------------------------------------------------------
 * 在 ESM 專案中，如果 dotenv 載入順序不小心寫錯，模組載入時 `process.env`
 * 可能尚未就緒。為了避免這類問題（也方便之後做 hot-reload/部署），
 * 我們改成「每次請求時」才用環境變數建立 client。
 *
 * 成本：每次請求會 new 一個 client（通常很輕量）；未來要優化也可以做快取。
 */
function createAiClient() {
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

/**
 * POST /api/chat
 * -----------------------------------------------------------------------------
 * Request (JSON)：
 * - { "message": "使用者輸入..." }
 *
 * Response (JSON)：
 * - { ok: true, reply: "..." }
 */
router.post("/chat", async (req, res) => {
  try {
    // 從 request body 取出使用者訊息
    const { message } = req.body || {};

    // 基本驗證：沒有訊息就直接回傳錯誤，避免浪費 API 呼叫
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        ok: false,
        reply: "請輸入訊息後再送出。"
      });
    }

    /**
     * 呼叫 Gemini：
     * - model 指定為 gemini-3-flash-preview（依你的需求）
     * - contents 放入使用者訊息
     *
     * 注意：@google/genai 的回傳物件會提供 `response.text`
     */
    const ai = createAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: message
    });

    // 取得 AI 回覆文字（若為空字串，也給一個保底訊息）
    const replyText = response?.text || "（AI 沒有回覆文字）";

    return res.json({
      ok: true,
      reply: replyText
    });
  } catch (err) {
    /**
     * 錯誤處理：
     * - 可能原因：沒填 API Key、Key 無效、模型/配額問題、網路問題等
     * - 這裡不把內部錯誤細節回傳到前端（避免暴露敏感資訊）
     */
    const hasKey = Boolean(process.env.GEMINI_API_KEY);
    const friendly = hasKey
      ? "AI 服務呼叫失敗，請稍後再試（或確認配額/模型是否可用）。"
      : "尚未設定 GEMINI_API_KEY：請先在 .env 填入你的 API Key，然後重啟伺服器。";

    // 伺服器端記錄錯誤，方便你在部署時看 Zeabur logs 追查（不回傳細節給前端）
    console.error("Gemini API error:", err);

    return res.status(500).json({
      ok: false,
      reply: friendly
    });
  }
});

export default router;

