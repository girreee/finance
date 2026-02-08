/* ========================================
   AI CHAT - JavaScript Controller
   Mobile App Navigation & Interactions
======================================== */

// Global State
let currentChat = 'AI Chat';
let isListening = false;

// ========================================
// SCREEN NAVIGATION
// ========================================

function showHome() {
    document.getElementById('splashScreen').classList.remove('active');
    document.getElementById('homeScreen').classList.add('active');
}

function openChat(chatName) {
    currentChat = chatName;
    document.getElementById('chatName').textContent = chatName;

    // Switch screens
    document.getElementById('homeScreen').classList.remove('active');
    document.getElementById('chatScreen').classList.add('active');

    // Add welcome message for new chat
    const chat = document.getElementById('chat');
    chat.innerHTML = `
        <div class="message bot">
            <div class="bot-avatar">🤖</div>
            <div class="message-bubble">
                <p>${getWelcomeMessage(chatName)}</p>
                <span class="message-time">${getCurrentTime()}</span>
            </div>
        </div>
    `;
}

function goHome() {
    document.getElementById('chatScreen').classList.remove('active');
    document.getElementById('homeScreen').classList.add('active');
}

function getWelcomeMessage(chatName) {
    const messages = {
        'AI Chat': "Hi there! 👋 I'm your AI assistant. How can I help you today?",
        'Habit Tracker': "Welcome to Habit Tracker! 🎯 Try: <strong>add reading</strong>, <strong>done gym</strong>, or <strong>show</strong>",
        'Support': "Hello! I'm here to help. What do you need assistance with?",
        'ChatGPT': "Hi! I'm ready to chat about anything. What's on your mind?",
        'Midjourney': "Ready to create amazing images! Describe what you'd like to generate.",
        'Google AI': "Hello! Let's explore AI together. What would you like to know?",
        'New Chat': "New conversation started! What would you like to discuss?"
    };
    return messages[chatName] || "Hi! How can I assist you today? 😊";
}

function getCurrentTime() {
    return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

// ========================================
// CHAT FUNCTIONALITY
// ========================================

function addMessage(text, type) {
    const chat = document.getElementById('chat');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;

    if (type === 'bot') {
        messageDiv.innerHTML = `
            <div class="bot-avatar">🤖</div>
            <div class="message-bubble">
                <p>${formatMessage(text)}</p>
                <span class="message-time">${getCurrentTime()}</span>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-bubble">
                <p>${text}</p>
                <span class="message-time">${getCurrentTime()}</span>
            </div>
        `;
    }

    chat.appendChild(messageDiv);
    chat.scrollTop = chat.scrollHeight;
}

function formatMessage(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
}

function showTyping() {
    document.getElementById('typingIndicator').style.display = 'flex';
    document.getElementById('chat').scrollTop = document.getElementById('chat').scrollHeight;
}

function hideTyping() {
    document.getElementById('typingIndicator').style.display = 'none';
}

async function send() {
    const input = document.getElementById('msg');
    const text = input.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    input.value = '';

    showTyping();

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ msg: text })
        });

        const data = await response.json();

        setTimeout(() => {
            hideTyping();
            addMessage(data.reply, 'bot');
        }, 600 + Math.random() * 400);

    } catch (error) {
        hideTyping();
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        send();
    }
}

// ========================================
// VOICE INPUT
// ========================================

function toggleVoice() {
    const voiceBtn = document.getElementById('voiceBtn');
    isListening = !isListening;

    if (isListening) {
        voiceBtn.classList.add('listening');
        // Simulated voice feedback
        setTimeout(() => {
            voiceBtn.classList.remove('listening');
            isListening = false;
        }, 3000);
    } else {
        voiceBtn.classList.remove('listening');
    }
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    console.log('🤖 AI Chat App initialized');

    // Update time in status bar
    function updateTime() {
        const timeEl = document.querySelector('.time');
        if (timeEl) {
            timeEl.textContent = new Date().toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: false
            });
        }
    }

    updateTime();
    setInterval(updateTime, 60000);
});
