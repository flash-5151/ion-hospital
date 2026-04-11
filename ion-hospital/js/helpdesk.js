document.addEventListener("DOMContentLoaded", () => {
    const chatArea = document.getElementById("chatArea");
    const userInput = document.getElementById("userInput");
    const sendBtn = document.getElementById("sendBtn");
    const actionChips = document.querySelectorAll(".action-chip");

    // Load History on Startup
    async function loadHistory() {
        try {
            const res = await fetch('http://localhost:8000/backend/api/get_chat_history.php');
            const data = await res.json();
            if (data.success && data.data.history.length > 0) {
                chatArea.innerHTML = ""; // Clear initial greeting
                data.data.history.forEach(log => {
                    appendMessage(log.user, true, false);
                    appendMessage(log.bot, false, false);
                });
                scrollToBottom();
            }
        } catch (err) {
            console.error("Failed to load history", err);
        }
    }

    function appendMessage(text, isUser, animate = true) {
        const msgDiv = document.createElement("div");
        msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        if (!animate) msgDiv.style.animation = "none";
        msgDiv.innerHTML = text;
        
        chatArea.appendChild(msgDiv);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const indicator = document.createElement("div");
        indicator.className = "message bot-message typing-container";
        indicator.id = "typingIndicator";
        indicator.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        chatArea.appendChild(indicator);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById("typingIndicator");
        if (indicator) indicator.remove();
    }

    function scrollToBottom() {
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    async function handleSend(customText = null) {
        const text = customText || userInput.value.trim();
        if (!text) return;

        if (!customText) userInput.value = "";

        appendMessage(text.replace(/</g, "&lt;"), true);
        showTypingIndicator();

        try {
            await new Promise(r => setTimeout(r, 600));

            const response = await fetch('http://localhost:8000/backend/api/helpdesk.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: text })
            });
            const data = await response.json();
            
            removeTypingIndicator();

            if (data.success) {
                appendMessage(data.data.reply, false);
            } else {
                appendMessage("I'm sorry, I encountered an issue. Please check if you are signed in.", false);
            }
        } catch (err) {
            removeTypingIndicator();
            appendMessage("I'm currently offline. Please try again later.", false);
        }
    }

    sendBtn.addEventListener("click", () => handleSend());
    userInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleSend();
    });

    actionChips.forEach(chip => {
        chip.addEventListener("click", () => {
            handleSend(chip.getAttribute("data-query"));
        });
    });

    userInput.focus();
    loadHistory();
});
