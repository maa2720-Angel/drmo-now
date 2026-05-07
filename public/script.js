/**
 * `script.js`
 * -----------------------------------------------------------------------------
 * 這是前端邏輯（純 JavaScript）。
 *
 * 目前版本目標：
 * - 讓使用者可以輸入訊息並送出
 * - 把使用者訊息顯示到畫面上
 * - 呼叫後端 `/api/chat`，取得回覆並顯示
 * - 送出時顯示「AI 思考中...」的 loading 狀態
 * - 支援 Enter 鍵送出（用 form submit 事件即可）
 * - 保留完整對話歷史 + 新訊息自動捲動到最底部
 */

// 取得 DOM 元素：訊息容器、表單、輸入框、送出按鈕
const messagesEl = document.getElementById("messages");
const chatFormEl = document.getElementById("chatForm");
const messageInputEl = document.getElementById("messageInput");
const sendBtnEl = document.getElementById("sendBtn");

/**
 * 將訊息追加到畫面上。
 * @param {"user" | "bot"} role - 訊息角色（使用者 or AI）
 * @param {string} text - 要顯示的文字
 */
function appendMessage(role, text) {
  const bubble = document.createElement("div");
  bubble.className = `msg ${role}`;
  bubble.textContent = text;
  messagesEl.appendChild(bubble);

  // 讓訊息區自動捲到最底部（每次新增訊息後都維持看到最新訊息）
  messagesEl.scrollTop = messagesEl.scrollHeight;

  // 回傳建立的元素，方便呼叫端（例如 loading）後續更新或移除
  return bubble;
}

/**
 * 呼叫後端聊天 API。
 * @param {string} message - 使用者輸入
 * @returns {Promise<string>} - 後端回覆文字
 */
async function sendToServer(message) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message })
  });

  // 伺服器不一定回 2xx：但我們仍然嘗試解析 JSON，把友善訊息顯示給使用者
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.reply || `HTTP ${res.status}`);
  }
  return data?.reply || "（沒有回覆）";
}

/**
 * 表單送出事件：
 * - 取得輸入文字
 * - 顯示使用者訊息
 * - 暫時鎖定按鈕避免連點
 * - 送到後端並顯示回覆
 */
chatFormEl.addEventListener("submit", async (e) => {
  e.preventDefault();

  const text = (messageInputEl.value || "").trim();
  if (!text) return;

  // 顯示使用者訊息
  appendMessage("user", text);

  // 清空輸入框並鎖定送出按鈕（避免請求未回來前重複送出）
  messageInputEl.value = "";
  sendBtnEl.disabled = true;

  // 顯示 loading：讓使用者知道 AI 正在處理中
  const loadingBubble = appendMessage("bot", "AI 思考中...");

  try {
    const reply = await sendToServer(text);
    // 用真正的回覆取代 loading 文案（保留同一個泡泡，畫面更穩定）
    loadingBubble.textContent = reply;
  } catch (err) {
    // 如果發生錯誤（例如伺服器沒開、網路問題），就顯示一個可理解的訊息
    loadingBubble.textContent =
      err?.message ||
      "連線失敗：請確認後端 server 是否已啟動（port 3000）";
  } finally {
    sendBtnEl.disabled = false;
    messageInputEl.focus();
  }
});

/**
 * 首次進入頁面時先放一則歡迎訊息，讓畫面不要空白。
 */
appendMessage("bot", "你好！輸入任何文字，我會先回覆「API 尚未串接」。");
messageInputEl.focus();

