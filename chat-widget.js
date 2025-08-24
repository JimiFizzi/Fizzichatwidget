
// chat-widget.js
(function () {
  const config = window.ChatWidgetConfig || {};
  const webhookUrl = config.webhook?.url;

  if (!webhookUrl) {
    console.error("Fizziai widget: No webhook URL set in ChatWidgetConfig");
    return;
  }

  // --- Styles ---
  const style = document.createElement("style");
  style.innerHTML = `
    #fizziai-widget-button {
      position: fixed;
      bottom: 20px;
      ${config.style?.position === "left" ? "left: 20px;" : "right: 20px;"}
      background: ${config.style?.primaryColor || "#6C2CF9"};
      color: white;
      border-radius: 50%;
      width: 60px;
      height: 60px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      font-size: 28px;
      box-shadow: 0 3px 8px rgba(0,0,0,0.3);
      z-index: 99999;
    }

    #fizziai-chat-box {
      position: fixed;
      bottom: 90px;
      ${config.style?.position === "left" ? "left: 20px;" : "right: 20px;"}
      width: 320px;
      max-height: 400px;
      background: ${config.style?.backgroundColor || "#fff"};
      border: 1px solid #ccc;
      border-radius: 10px;
      display: none;
      flex-direction: column;
      box-shadow: 0 3px 12px rgba(0,0,0,0.25);
      font-family: sans-serif;
      z-index: 99999;
    }

    #fizziai-chat-header {
      background: ${config.style?.primaryColor || "#6C2CF9"};
      color: white;
      padding: 10px;
      font-weight: bold;
      border-top-left-radius: 10px;
      border-top-right-radius: 10px;
      font-size: 14px;
    }

    #fizziai-chat-messages {
      flex: 1;
      padding: 10px;
      overflow-y: auto;
      font-size: 14px;
    }

    #fizziai-chat-input {
      display: flex;
      border-top: 1px solid #ddd;
    }

    #fizziai-chat-input input {
      flex: 1;
      border: none;
      padding: 10px;
      font-size: 14px;
    }

    #fizziai-chat-input button {
      background: ${config.style?.secondaryColor || "#3B0CA6"};
      color: white;
      border: none;
      padding: 10px 15px;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  // --- Elements ---
  const button = document.createElement("div");
  button.id = "fizziai-widget-button";
  button.innerHTML = "💬";

  const chatBox = document.createElement("div");
  chatBox.id = "fizziai-chat-box";
  chatBox.innerHTML = `
    <div id="fizziai-chat-header">
      ${config.branding?.name || "Fizziai Chat"}
    </div>
    <div id="fizziai-chat-messages"></div>
    <div id="fizziai-chat-input">
      <input type="text" placeholder="Kirjoita viesti..." />
      <button>Lähetä</button>
    </div>
  `;

  document.body.appendChild(button);
  document.body.appendChild(chatBox);

  // --- Behavior ---
  const messagesDiv = chatBox.querySelector("#fizziai-chat-messages");
  const input = chatBox.querySelector("input");
  const sendBtn = chatBox.querySelector("button");

  function addMessage(sender, text) {
    const div = document.createElement("div");
    div.style.marginBottom = "8px";
    div.innerHTML = `<strong>${sender}:</strong> ${text}`;
    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    addMessage("Sinä", text);
    input.value = "";

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatInput: text, sessionId: "demo" }),
      });
      const data = await res.json();
      const reply = data.output || "🤖 Ei vastausta";
      addMessage(config.branding?.name || "Botti", reply);
    } catch (e) {
      addMessage("Botti", "⚠️ Virhe yhteydessä palvelimeen");
      console.error(e);
    }
  }

  button.onclick = () => {
    chatBox.style.display = chatBox.style.display === "flex" ? "none" : "flex";
    chatBox.style.flexDirection = "column";
  };

  sendBtn.onclick = sendMessage;
  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  // Show welcome text
  if (config.branding?.welcomeText) {
    setTimeout(() => {
      addMessage(config.branding?.name || "Botti", config.branding.welcomeText);
    }, 500);
  }
})();
