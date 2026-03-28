document.addEventListener("DOMContentLoaded", () => {
    const chatArea = document.getElementById("chatArea");
    const userInput = document.getElementById("userInput");
    const sendBtn = document.getElementById("sendBtn");

    const responses = {
        "token": "You can get a digital token from the 'Get Token' button in the navigation bar.",
        "doctor": "Please visit the Doctors page to see all our available specialists.",
        "queue": "Open the Live Queue page to check the waiting time and current token numbers.",
        "hello": "Hello! How can I assist you with ION Hospital today?",
        "hi": "Hi there! How can I help you?",
        "default": "I am a simple assistant. Please try asking about 'token', 'doctor', or 'queue'."
    };

    function getReply(message) {
        message = message.toLowerCase();

        for (const [key, reply] of Object.entries(responses)) {
            if (key !== "default" && message.includes(key)) {
                return reply;
            }
        }
        return responses.default;
    }

    function appendMessage(text, isUser) {
        const msgDiv = document.createElement("div");
        msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        msgDiv.innerHTML = text; // simple text, securely append
        
        chatArea.appendChild(msgDiv);
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;

        // User message
        appendMessage(text.replace(/</g, "&lt;"), true); // Basic output sanitization
        userInput.value = "";

        // Simulated bot thinking delay
        setTimeout(() => {
            const reply = getReply(text);
            appendMessage(reply, false);
        }, 600);
    }

    sendBtn.addEventListener("click", handleSend);

    userInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            handleSend();
        }
    });

    // Make input focused on load
    userInput.focus();
});
