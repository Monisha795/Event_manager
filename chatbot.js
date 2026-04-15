// ==========================================
// EventFlow AI — Chatbot Component
// ==========================================

let chatHistory = [];

const BACKEND_CHAT_URL = '/api/chat';

export function initChatbot() {
  const toggle = document.getElementById('chatbot-toggle');
  const panel = document.getElementById('chatbot-panel');
  const close = document.getElementById('chatbot-close');
  const input = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('chatbot-send');
  const messagesDiv = document.getElementById('chatbot-messages');

  // Welcome message
  if (chatHistory.length === 0) {
    addBotMessage("Hey there! 👋 I'm your AI assistant. Ask me anything — I can help with general questions or any topic you choose.", false);
  } else {
    renderChatHistory();
  }

  toggle.addEventListener('click', () => {
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      input.focus();
    }
  });

  close.addEventListener('click', () => {
    panel.classList.add('hidden');
  });

  sendBtn.addEventListener('click', () => sendMessage());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    addUserMessage(text);
    input.value = '';

    // Show typing indicator
    showTyping();

    fetch(BACKEND_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: text }),
    })
      .then(async (res) => {
        removeTyping();
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(`Server Error (${res.status}): ${body.error || 'No detail provided'}`);
        }
        return res.json();
      })
      .then((data) => {
        const response = data?.text || 'Sorry, I could not get a response from the AI server.';
        addBotMessage(response);
      })
      .catch((error) => {
        const errorMsg = error.message || 'Unknown network error';
        addBotMessage(`⚠️ **Connectivity Error**\n\n${errorMsg}\n\n*Technical Details:* Please check your terminal for server logs and ensure you are using http://localhost:8000.`);
        console.error('Chatbot Error Trace:', error);
      });
  }

  function addUserMessage(text) {
    chatHistory.push({ role: 'user', text });
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-message user animate-in';
    msgDiv.innerHTML = `<div class="chat-bubble">${escapeHtml(text)}</div>`;
    messagesDiv.appendChild(msgDiv);
    scrollToBottom();
  }

  function addBotMessage(text, save = true) {
    if (save) chatHistory.push({ role: 'bot', text });
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-message bot animate-in';
    msgDiv.innerHTML = `
      <div class="chatbot-avatar" style="width:28px;height:28px;min-width:28px;font-size:12px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0-4 4v2h16v-2a4 4 0 0 0-4-4z"/></svg>
      </div>
      <div class="chat-bubble">${formatMarkdown(text)}</div>
    `;
    messagesDiv.appendChild(msgDiv);
    scrollToBottom();
  }

  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-message bot';
    typing.id = 'chat-typing';
    typing.innerHTML = `
      <div class="chatbot-avatar" style="width:28px;height:28px;min-width:28px;font-size:12px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0-4 4v2h16v-2a4 4 0 0 0-4-4z"/></svg>
      </div>
      <div class="chat-typing"><span></span><span></span><span></span></div>
    `;
    messagesDiv.appendChild(typing);
    scrollToBottom();
  }

  function removeTyping() {
    const typing = document.getElementById('chat-typing');
    if (typing) typing.remove();
  }

  function scrollToBottom() {
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function renderChatHistory() {
    messagesDiv.innerHTML = '';
    chatHistory.forEach(msg => {
      if (msg.role === 'user') {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-message user';
        msgDiv.innerHTML = `<div class="chat-bubble">${escapeHtml(msg.text)}</div>`;
        messagesDiv.appendChild(msgDiv);
      } else {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-message bot';
        msgDiv.innerHTML = `
          <div class="chatbot-avatar" style="width:28px;height:28px;min-width:28px;font-size:12px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0-4 4v2h16v-2a4 4 0 0 0-4-4z"/></svg>
          </div>
          <div class="chat-bubble">${formatMarkdown(msg.text)}</div>
        `;
        messagesDiv.appendChild(msgDiv);
      }
    });
    scrollToBottom();
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>')
    .replace(/• /g, '&bull; ');
}
