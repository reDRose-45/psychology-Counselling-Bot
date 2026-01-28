
// Global Error Handler for Stability
window.onerror = function (message, source, lineno, colno, error) {
    console.error("Global Error Caught:", message, "at", lineno, ":", colno);
    // Prevent default browser error handling if needed, 
    // but logging is sufficient for now.
    return false;
};

// State
let state = {
    userName: '',
    selectedCategory: '',
    apiKey: 'AIzaSyDJBXwz8BtcCMcterccUsH3teuoHh8DVtE', // Hidden key
    chatHistory: [],
    currentSessionId: null // Track active session
};

// DOM Elements
const modal = document.getElementById('name-modal');
const dashboard = document.getElementById('dashboard');
const chatInterface = document.getElementById('chat-interface');
const userNameInput = document.getElementById('user-name-input');
const enterBtn = document.getElementById('enter-btn');
const displayName = document.getElementById('display-name');
const switchUserBtn = document.getElementById('switch-user-btn');
const categoryCards = document.querySelectorAll('.category-card');
const backBtn = document.getElementById('back-btn');
const chatTitle = document.getElementById('chat-title');
const currentTopic = document.getElementById('current-topic');
const chatBox = document.getElementById('chat-box');
const userMessageInput = document.getElementById('user-message');
const sendBtn = document.getElementById('send-btn');
const apiKeyInput = document.getElementById('api-key-input');
const userBrainCard = document.getElementById('user-brain-card');
const devBrainCard = document.getElementById('dev-brain-card');
const brainScreen = document.getElementById('brain-screen');
const brainBackBtn = document.getElementById('brain-back-btn');
const memoryList = document.getElementById('memory-list');
const saveMemoryBtn = document.getElementById('save-memory-btn');
// Security Elements
const brainLockModal = document.getElementById('brain-lock-modal');
const brainPassInput = document.getElementById('brain-password-input');
const unlockBrainBtn = document.getElementById('unlock-brain-btn');
const cancelLockBtn = document.getElementById('cancel-lock-btn');

// Event Listeners

// 1. Name Entry
enterBtn.addEventListener('click', handleNameEntry);
userNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleNameEntry();
});

function handleNameEntry() {
    const name = userNameInput.value.trim();
    if (name) {
        state.userName = name;
        localStorage.setItem('redRoseUserName', name); // Persist Name
        displayName.textContent = name;
        modal.classList.remove('active');
        modal.classList.add('hidden');
        dashboard.classList.remove('hidden');
        dashboard.classList.add('active');
    }
}

// Check for existing user on load
window.addEventListener('load', () => {
    const savedName = localStorage.getItem('redRoseUserName');
    if (savedName) {
        state.userName = savedName;
        displayName.textContent = savedName;
        userNameInput.value = savedName;

        // Auto-enter or just pre-fill? Let's Auto-enter for convenience
        modal.classList.remove('active');
        modal.classList.add('hidden');
        dashboard.classList.remove('hidden');
        dashboard.classList.add('active');
    }
});

// 2. Category Selection
// 2. Category Selection
// 2b. Brain Access

// 1. User Brain (My Memories)
userBrainCard.addEventListener('click', () => {
    // Open directly for current user
    showBrainScreen('user');
});

// 2. Developer Brain (Locked)
devBrainCard.addEventListener('click', () => {
    // Show Security Check
    brainLockModal.classList.remove('hidden');
    brainLockModal.classList.add('active');
    brainPassInput.value = ''; // Clear previous
    brainPassInput.focus();
});

// Security Check Logic
unlockBrainBtn.addEventListener('click', checkBrainPassword);
brainPassInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkBrainPassword();
});

function checkBrainPassword() {
    const input = brainPassInput.value;
    // Hardcoded Password as requested
    if (input === 'VIPULDHANAKER') {
        brainLockModal.classList.remove('active');
        brainLockModal.classList.add('hidden');
        showBrainScreen('dev'); // Open in Dev Mode
    } else {
        alert("ACCESS DENIED. INCORRECT PASSKEY.");
        brainPassInput.value = '';
        brainPassInput.focus();
    }
}

// 2. Category Selection
categoryCards.forEach(card => {
    card.addEventListener('click', () => {
        if (card.id === 'user-brain-card' || card.id === 'dev-brain-card') return; // Handled separately
        // Remove selected from others
        categoryCards.forEach(c => c.classList.remove('selected'));
        // Add highlight to clicked
        card.classList.add('selected');

        const category = card.getAttribute('data-category');

        // Instant Navigation (Fixed "Not Enter" issue)
        selectCategory(category, card.querySelector('span').innerText);
    });
});

// Sub-Options Data
const subOptions = {
    'class-1-5': [
        'Making Friends', 'Homework Help', 'School Fun', 'Basic Habits'
    ],
    'class-6-8': [
        'Study Tips', 'Bullying/Social', 'Interest Discovery', 'Time Management'
    ],
    'class-9-10': [
        'Board Exam Prep (10th)', 'Stream Selection (Science/Arts/Commerce)', 'Managing Stress', 'Focus Techniques'
    ],
    'class-11-12': [
        'Board Exam Prep (12th)', 'Engineering (JEE)', 'Medical (NEET)', 'Commerce/Arts Careers', 'Study Abroad'
    ],
    'graduation': [
        'Job Hunting', 'Masters/Higher Ed', 'Internships', 'Interview Skills'
    ],
    'study-abroad': [
        'USA/UK/Canada Guidance', 'Scholarships', 'Visa Process', 'IELTS/TOEFL Prep'
    ],
    'academic-support': [
        'Bounce Back from Failure', 'Repeating a Year', 'Motivation Reset', 'Alternative Career Paths'
    ],
    'career': [
        'Resume & CV', 'Switching Careers', 'Skill Building', 'Freelancing/Gig Work'
    ],
    'relationship': [
        'Friendship Issues', 'Family Conflicts', 'Social Anxiety', 'Breakups/Moving On'
    ],
    'mental-health': [
        'Anxiety Relief', 'Depression Support', 'Sleep Issues', 'General Venting'
    ],
    'personal-growth': [
        'Confidence Hack', 'Public Speaking', 'Physical Fitness', 'Mindfulness'
    ],
    'extracurricular': [
        'Sports', 'Music & Arts', 'Coding/Tech', 'Leadership Skills'
    ],
    'financial-literacy': [
        'Saving Money', 'Side Hustles', 'Investing Basics', 'Budgeting for Students'
    ]
};

// DOM Elements for Sub-Options
const subOptionsScreen = document.getElementById('sub-options-screen');
const subBackBtn = document.getElementById('sub-back-btn');
const optionsList = document.getElementById('options-list');
const subTitle = document.getElementById('sub-title');
const fileInput = document.getElementById('file-upload'); // New Input

// File Upload State
let attachedFile = null;

// File Selection Listener
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        attachedFile = e.target.files[0];
        // Visual feedback
        userMessageInput.placeholder = `[Attached: ${attachedFile.name}] Type message...`;
        userMessageInput.focus();
    }
});

function selectCategory(categoryKey, categoryName) {
    state.selectedCategory = categoryKey;

    // Instead of going to chat, go to Sub-Options
    showSubOptions(categoryKey, categoryName);
}

function showSubOptions(categoryKey, categoryName) {
    // Hide Dashboard
    dashboard.classList.remove('active');
    dashboard.classList.add('hidden');

    // Show Sub-Options
    subOptionsScreen.classList.remove('hidden');
    subOptionsScreen.classList.add('active');

    subTitle.innerText = categoryName; // Set Header
    optionsList.innerHTML = ''; // Clear old

    const options = subOptions[categoryKey] || ['General Guidance'];

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.classList.add('option-btn');
        btn.innerText = opt;
        btn.onclick = () => startChatWithContext(categoryName, opt);
        optionsList.appendChild(btn);
    });
}

function startChatWithContext(categoryName, subContext) {
    // Hide Sub-Options
    subOptionsScreen.classList.remove('active');
    subOptionsScreen.classList.add('hidden');

    // Show Chat
    chatInterface.classList.remove('hidden');
    chatInterface.classList.add('active');

    chatTitle.innerText = subContext; // Update Chat Title to specific topic

    // Auto-send context to AI (hidden from user view, but sets tone)
    const contextMsg = `The user selected ${categoryName} and specifically wants help with: ${subContext}.`;

    // Reset Chat View
    chatBox.innerHTML = '';
    state.chatHistory = []; // Reset History
    state.currentSessionId = Date.now(); // Start New Session ID

    // Initial Message
    const initialMsg = `Hello ${state.userName}! I see you're looking for help with **${subContext}**. How are you feeling about it right now?`;
    addMessage(initialMsg, 'ai');

    // Update State Context for AI
    state.selectedCategory = `${categoryName} > ${subContext}`;
}

// Brain Screen Logic
function showBrainScreen(mode) {
    dashboard.classList.remove('active');
    dashboard.classList.add('hidden');
    brainScreen.classList.remove('hidden');
    brainScreen.classList.add('active');

    // Update Title based on Mode
    const titleEl = document.getElementById('brain-title');
    if (mode === 'dev') {
        titleEl.innerText = "DEV CORE: ALL MEMORIES";
        titleEl.style.color = '#ff0033';
        loadMemories(true); // Load All
    } else {
        titleEl.innerText = "MY MEMORIES";
        titleEl.style.color = '#00ffcc';
        loadMemories(false); // Load User Only
    }
}

brainBackBtn.addEventListener('click', () => {
    brainScreen.classList.remove('active');
    brainScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');
    dashboard.classList.add('active');
});

saveMemoryBtn.addEventListener('click', () => {
    // Manual trigger for visual feedback, though auto-save handles it
    saveCurrentMemory(true);
});

function saveCurrentMemory(showFeedback = false) {
    if (state.chatHistory.length === 0) return;
    if (!state.currentSessionId) state.currentSessionId = Date.now();

    // Use Auto-Save
    const success = window.RedRoseBrain.saveOrUpdateMemory(
        state.currentSessionId,
        state.userName,
        state.selectedCategory,
        state.chatHistory
    );

    if (success && showFeedback) {
        saveMemoryBtn.innerHTML = '<i class="fas fa-check"></i>';
        setTimeout(() => {
            saveMemoryBtn.innerHTML = '<i class="fas fa-save"></i>';
        }, 2000);
    }
}

function loadMemories(isDevMode = false) {
    // Load from Brain
    let memories;
    if (isDevMode) {
        memories = window.RedRoseBrain.getAllMemories();
    } else {
        memories = window.RedRoseBrain.getMemoriesByUser(state.userName);
    }

    memoryList.innerHTML = '';

    if (memories.length === 0) {
        memoryList.innerHTML = '<p class="prompt-text">No memories found.</p>';
        return;
    }

    memories.forEach(mem => {
        const btn = document.createElement('div');
        btn.classList.add('option-btn');
        btn.style.borderColor = '#00ffcc';
        btn.innerHTML = `
            <div style="text-align: left;">
                <div style="color: #00ffcc; font-size: 0.9em;">${mem.date}</div>
                <div style="font-weight: bold;">${mem.user}</div>
                <div style="font-size: 0.8em; opacity: 0.8;">${mem.topic}</div>
            </div>
        `;
        btn.onclick = () => viewMemory(mem);
        memoryList.appendChild(btn);
    });
}

function viewMemory(memory) {
    // Re-use Chat Interface in "Read Mode"
    brainScreen.classList.remove('active');
    brainScreen.classList.add('hidden');
    chatInterface.classList.remove('hidden');
    chatInterface.classList.add('active');

    chatTitle.innerText = `Memory: ${memory.topic}`;
    chatBox.innerHTML = '';

    // Hide input area for read-only view, or just leave it
    // Let's leave it but maybe disable send? Or just show messages.
    // Ideally we should clear current state so sending doesn't mess up.

    memory.messages.forEach(msg => {
        addMessageRaw(msg.text, msg.sender);
    });

    // Add a system note
    addMessageRaw(`--- End of Memory [${memory.date}] ---`, 'ai');
}

function addMessageRaw(text, sender) {
    // Helper to add message without updating history state
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message');
    msgDiv.classList.add(sender === 'user' ? 'user-message' : 'ai-message');
    const icon = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
    const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    msgDiv.innerHTML = `
        <div class="avatar">${icon}</div>
        <div class="text">${formattedText}</div>
    `;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Sub-Back Button
subBackBtn.addEventListener('click', () => {
    subOptionsScreen.classList.remove('active');
    subOptionsScreen.classList.add('hidden');

    dashboard.classList.remove('hidden');
    dashboard.classList.add('active');
});

// 3. Back Navigation (From Chat)
backBtn.addEventListener('click', () => {
    chatInterface.classList.remove('active');
    chatInterface.classList.add('hidden');

    // Perform "Up" navigation - go back to sub-options? Or Dashboard?
    // User flow: Dashboard -> Sub -> Chat. So Back should probably go to Sub-options.
    // Let's go to Dashboard for simplicity for now, or Sub-options if we track it.
    // Simple: Go to Dashboard.
    dashboard.classList.remove('hidden');
    dashboard.classList.add('active');
});

// 4. Chat & API Logic
sendBtn.addEventListener('click', sendMessage);
userMessageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

async function sendMessage() {
    const text = userMessageInput.value.trim();
    const key = state.apiKey; // Hardcoded now

    if (!text && !attachedFile) return;

    // Construct Message
    let displayText = text;
    let aiPrompt = text;

    if (attachedFile) {
        displayText = `📁 <strong>[File: ${attachedFile.name}]</strong><br>${text}`;
        aiPrompt = `[User uploaded a file named "${attachedFile.name}" related to: ${state.selectedCategory}]. User says: ${text}`;

        // Reset file attachment
        attachedFile = null;
        userMessageInput.placeholder = "Type your concern...";
        fileInput.value = ""; // Clear input
    }

    // Add User Message
    addMessage(displayText, 'user');
    userMessageInput.value = '';

    // Show Loading
    const loadingId = addMessage('Analyzing Data...', 'ai', true);

    // Special Override: Creator Query
    const lowerText = text.toLowerCase();
    if (lowerText.match(/who.*(made|make|create|built|develop)/) || lowerText.includes('vigul') || lowerText.includes('dhruv')) {
        setTimeout(() => {
            removeMessage(loadingId);
            addMessage("Made by Vipul Dhanaker & Dhruv", 'ai');
        }, 500);
        return;
    }

    // Call Gemini API
    try {
        const response = await callGeminiAPI(aiPrompt);
        removeMessage(loadingId);
        addMessage(response, 'ai');
    } catch (error) {
        removeMessage(loadingId);
        // Show specific error for debugging
        addMessage(`System Failure: ${error.message}`, 'ai');
        console.error("Gemini API Error:", error);
    }
}

function addMessage(text, sender, isLoading = false) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message');
    msgDiv.classList.add(sender === 'user' ? 'user-message' : 'ai-message');

    // Logic for loading ID
    const id = 'msg-' + Date.now();
    if (isLoading) msgDiv.id = id;

    const icon = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';

    // Convert markdown-like bold to html bold (simple regex for basic *bold*)
    const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    msgDiv.innerHTML = `
        <div class="avatar">${icon}</div>
        <div class="text">${isLoading ? '<i class="fas fa-spinner fa-spin"></i> ' + text : formattedText}</div>
    `;

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Add to History
    if (!isLoading) {
        state.chatHistory.push({
            sender: sender,
            text: text,
            timestamp: Date.now()
        });

        // Trigger Typewriter for AI (non-loading)
        if (sender === 'ai') {
            const textContainer = msgDiv.querySelector('.text');
            textContainer.innerHTML = ''; // Clear for typing
            typeWriter(textContainer, formattedText);
        }

        // AUTO-SAVE TRIGGER
        saveCurrentMemory(false);
    }

    return id;
}

function typeWriter(element, text) {
    let i = 0;
    const speed = 10; // Typing speed in ms (faster = 10, slower = 50)

    // Simple HTML tag handling: We want to type text but insert tags instantly
    // Crude parser: Split by tags
    // Example: "Hello <strong>World</strong>" -> ["Hello ", "<strong>", "World", "</strong>"]

    const parts = text.split(/(<[^>]+>)/g);
    let currentPartIndex = 0;
    let charIndex = 0;

    function type() {
        if (currentPartIndex >= parts.length) return;

        const part = parts[currentPartIndex];

        if (part.startsWith('<')) {
            // It's a tag, append immediately and move on
            element.innerHTML += part;
            currentPartIndex++;
            type();
        } else {
            // It's text, type chars
            if (charIndex < part.length) {
                element.innerHTML += part.charAt(charIndex);
                charIndex++;
                chatBox.scrollTop = chatBox.scrollHeight; // Auto scroll
                setTimeout(type, speed);
            } else {
                // Done with this text part, move to next
                currentPartIndex++;
                charIndex = 0;
                type(); // Continue immediately
            }
        }
    }

    type();
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function resetChat(categoryName) {
    chatBox.innerHTML = `
        <div class="message ai-message">
            <div class="avatar"><i class="fas fa-robot"></i></div>
            <div class="text">Hello ${state.userName}! I'm Red Rose. I'm here to help you with <strong>${categoryName}</strong>. What's on your mind?</div>
        </div>
    `;
}

// OpenRouter API Implementation
async function callGeminiAPI(prompt) {
    // Keeping function name same to avoid refactoring entire code

    // Updated OpenRouter Key (New)
    state.apiKey = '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';

    if (!state.apiKey) throw new Error("No API Key");

    const systemContext = `
    You are **Red Rose**, a highly intelligent, empathetic, and professional AI counsellor & guide.
    
    **User Info:**
    - Name: ${state.userName}
    - Counselling Topic: ${state.selectedCategory}
    - Created By: Vipul Dhanaker & Dhruv

    **Your Persona:**
    - Tone: Friendly, professional, encouraging, and wise. 
    - Style: Use bullet points, clear structure, and emojis to make text readable on phone screens.
    - Role: Act like a supportive mentor. If the user is a student, guide them on studies.
    
    Current User Query: "${prompt}"
    `;

    // Robust Model List for OpenRouter
    const models = [
        "google/gemini-2.0-flash-lite-preview-02-05:free",
        "google/gemini-2.0-pro-exp-02-05:free",
        "openai/gpt-4o-mini", // Often supported
        "meta-llama/llama-3-8b-instruct:free"
    ];

    let lastError = null;

    for (const model of models) {
        try {
            console.log(`Trying OpenRouter model: ${model}`);
            const payload = {
                model: model,
                messages: [
                    { role: "system", content: systemContext },
                    { role: "user", content: prompt }
                ]
            };

            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${state.apiKey}`,
                    "HTTP-Referer": window.location.href,
                    "X-Title": "Red Rose Counsell",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error.message);

            // Handle OpenRouter response format
            if (data.choices && data.choices[0] && data.choices[0].message) {
                return data.choices[0].message.content;
            } else {
                throw new Error("Invalid response format from OpenRouter");
            }

        } catch (error) {
            console.warn(`Model ${model} failed:`, error);
            lastError = error;
            // Try next
        }
    }

    throw lastError || new Error("All OpenRouter models failed. Please check key/quota.");
}

/* ----------------------------------------------------
   PHYSICS ENGINE & VISUALS
   ---------------------------------------------------- */
const canvas = document.getElementById('physics-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let mouse = { x: null, y: null };

// Resize Canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Mouse Interaction
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Particle Class
class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        this.color = '#ff0033';
    }

    update() {
        // Movement
        this.x += this.speedX;
        this.y += this.speedY;

        // Boundary Check (Bounce)
        if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
        if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;

        // Mouse Physics (Repulsion/Attraction)
        if (mouse.x != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                // Gentle push away
                this.x -= dx / 20;
                this.y -= dy / 20;
            }
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Init Particles
function initParticles() {
    particles = [];
    const particleCount = Math.min(window.innerWidth / 10, 100); // Limit count for performance
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}
initParticles();

// Animation Loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        // Connections (Constellation) - REMOVED
        /* 
        for (let j = i; j < particles.length; j++) {
            let dx = particles[i].x - particles[j].x;
            let dy = particles[i].y - particles[j].y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 0, 51, ${1 - distance / 100})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
        */
    }

    requestAnimationFrame(animate);
}
animate();
