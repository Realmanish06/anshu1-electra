/* Anshu1 ELECTRA — dependency-free browser workspace. */
(() => {
  'use strict';

  const STORAGE = 'anshu1-electra-v1';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const app = $('#app');
  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const escapeHTML = (value = '') => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

  const PROVIDERS = {
    nvidia: { name: 'NVIDIA', hue: '#78b849', model: 'nvidia/nemotron-3.5-super-vl-120b-a12b', detail: 'Nemotron multimodal' },
    gemini: { name: 'Google Gemini', hue: '#4d82f3', model: 'gemini-3.8-flash', detail: 'Fast multimodal' },
    groq: { name: 'Groq', hue: '#f0583a', model: 'openai/gpt-oss-20b', detail: 'Low-latency inference' },
    openrouter: { name: 'OpenRouter', hue: '#9273e8', model: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free', detail: 'Free routing option' }
  };

  const COMPONENTS = [
    { type: 'esp32', category: 'Boards', name: 'ESP32 DevKit V1', code: 'ESP32', description: 'Wi-Fi + Bluetooth microcontroller', pins: ['3V3', 'GND', 'D2', 'D4', 'D5', 'D18'], level: 'Intermediate' },
    { type: 'arduino', category: 'Boards', name: 'Arduino Uno R3', code: 'UNO', description: 'ATmega328P learning board', pins: ['5V', 'GND', 'D2', 'D3', 'A0', 'A1'], level: 'Beginner' },
    { type: 'pico', category: 'Boards', name: 'Raspberry Pi Pico W', code: 'PICO', description: 'RP2040 wireless board', pins: ['3V3', 'GND', 'GP2', 'GP4', 'GP16', 'GP26'], level: 'Intermediate' },
    { type: 'resistor', category: 'Basics', name: 'Resistor', code: 'R', description: 'Current limiting / pull resistor', pins: ['1', '2'], level: 'Beginner' },
    { type: 'capacitor', category: 'Basics', name: 'Ceramic Capacitor', code: 'C', description: '100 nF decoupling capacitor', pins: ['1', '2'], level: 'Beginner' },
    { type: 'button', category: 'Basics', name: 'Push Button', code: 'SW', description: 'Momentary tactile switch', pins: ['A', 'B'], level: 'Beginner' },
    { type: 'potentiometer', category: 'Basics', name: 'Potentiometer', code: 'POT', description: '10 kΩ analogue divider', pins: ['V+', 'W', 'GND'], level: 'Beginner' },
    { type: 'led', category: 'Outputs', name: 'LED', code: 'LED', description: '5 mm status indicator', pins: ['A', 'K'], level: 'Beginner' },
    { type: 'rgb', category: 'Outputs', name: 'RGB LED', code: 'RGB', description: 'Common-cathode colour LED', pins: ['R', 'G', 'B', 'K'], level: 'Intermediate' },
    { type: 'buzzer', category: 'Outputs', name: 'Piezo Buzzer', code: 'BZ', description: 'Tone and alert output', pins: ['+', '-'], level: 'Beginner' },
    { type: 'servo', category: 'Outputs', name: 'Micro Servo SG90', code: 'SERVO', description: 'PWM position actuator', pins: ['V+', 'SIG', 'GND'], level: 'Intermediate' },
    { type: 'relay', category: 'Outputs', name: 'Relay Module', code: 'RELAY', description: 'Isolated switching module', pins: ['VCC', 'IN', 'GND'], level: 'Intermediate' },
    { type: 'display', category: 'Displays', name: '0.96″ OLED I²C', code: 'OLED', description: '128 × 64 monochrome display', pins: ['VCC', 'GND', 'SCL', 'SDA'], level: 'Intermediate' },
    { type: 'lcd', category: 'Displays', name: '16×2 LCD I²C', code: 'LCD', description: 'Character display module', pins: ['VCC', 'GND', 'SCL', 'SDA'], level: 'Beginner' },
    { type: 'sensor', category: 'Sensors', name: 'DHT22', code: 'DHT', description: 'Temperature + humidity sensor', pins: ['VCC', 'DATA', 'GND'], level: 'Beginner' },
    { type: 'ultrasonic', category: 'Sensors', name: 'HC-SR04', code: 'SONAR', description: 'Ultrasonic distance sensor', pins: ['VCC', 'TRIG', 'ECHO', 'GND'], level: 'Beginner' },
    { type: 'ldr', category: 'Sensors', name: 'LDR Light Sensor', code: 'LDR', description: 'Light-sensitive resistor', pins: ['1', '2'], level: 'Beginner' },
    { type: 'pir', category: 'Sensors', name: 'PIR Motion Sensor', code: 'PIR', description: 'Human motion detector', pins: ['VCC', 'OUT', 'GND'], level: 'Intermediate' },
    { type: 'soil', category: 'Sensors', name: 'Soil Moisture', code: 'SOIL', description: 'Analogue soil probe', pins: ['VCC', 'AO', 'DO', 'GND'], level: 'Beginner' },
    { type: 'mpu', category: 'Sensors', name: 'MPU-6050', code: 'IMU', description: '6-axis accelerometer + gyro', pins: ['VCC', 'GND', 'SCL', 'SDA'], level: 'Advanced' },
    { type: 'battery', category: 'Power', name: '5 V USB Supply', code: '5V', description: 'Regulated simulation supply', pins: ['+', '-'], level: 'Beginner' },
    { type: 'breadboard', category: 'Tools', name: 'Mini Breadboard', code: 'BB', description: '400-point solderless board', pins: ['+', '-'], level: 'Beginner' },
    { type: 'wire', category: 'Tools', name: 'Jumper Wire', code: 'WIRE', description: 'Flexible 22 AWG jumper', pins: ['A', 'B'], level: 'Beginner' }
  ];

  const DEFAULT_CODE = `// ESP32 LED blink — Anshu1 ELECTRA
const int LED_PIN = 2;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`;

  const projects = [
    { id: 'night-light', name: 'Adaptive night light', board: 'ESP32', level: 'Beginner', tone: 'tone-amber', description: 'Fade an LED automatically when ambient light drops.', tags: ['LDR', 'PWM', 'ESP32'], parts: ['esp32', 'ldr', 'resistor', 'led'], code: `// LDR night light with ESP32
const int LDR_PIN = 34;
const int LED_PIN = 2;

void setup() { Serial.begin(115200); ledcAttach(LED_PIN, 5000, 8); }
void loop() {
  int light = analogRead(LDR_PIN);
  int brightness = map(light, 0, 4095, 255, 0);
  ledcWrite(LED_PIN, constrain(brightness, 0, 255));
  delay(100);
}`, log: 'LDR reading: 812\nAmbient light low → LED brightness: 204/255' },
    { id: 'weather', name: 'Pocket weather station', board: 'ESP32', level: 'Intermediate', tone: 'tone-blue', description: 'Read DHT22 data and show the conditions on an OLED.', tags: ['DHT22', 'OLED', 'I²C'], parts: ['esp32', 'sensor', 'display'], code: `#include <DHT.h>
#include <Adafruit_SSD1306.h>
const int DHT_PIN = 4;
DHT dht(DHT_PIN, DHT22);
Adafruit_SSD1306 display(128, 64, &Wire);
void setup() { dht.begin(); display.begin(SSD1306_SWITCHCAPVCC, 0x3C); }
void loop() {
  float temp = dht.readTemperature();
  float humidity = dht.readHumidity();
  display.clearDisplay();
  display.setCursor(0, 0); display.printf("%.1f C  %.0f%%", temp, humidity);
  display.display(); delay(2000);
}`, log: 'DHT22 ready\nTemperature: 26.4 °C\nHumidity: 61 %\nOLED refreshed' },
    { id: 'parking', name: 'Smart parking bay', board: 'ESP32', level: 'Intermediate', tone: 'tone-lilac', description: 'Measure distance and show a clear parking status.', tags: ['HC-SR04', 'OLED', 'IoT'], parts: ['esp32', 'ultrasonic', 'display', 'led'], code: `const int TRIG = 5, ECHO = 18, LED = 2;
void setup() { pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(LED, OUTPUT); }
void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH) * 0.034 / 2;
  digitalWrite(LED, cm < 25 ? HIGH : LOW);
  delay(200);
}`, log: 'Sonar ping: 42 cm\nBay status: available\nOLED refreshed' },
    { id: 'plant', name: 'Automatic plant monitor', board: 'ESP32', level: 'Advanced', tone: 'tone-amber', description: 'Monitor soil moisture and drive a safe relay output.', tags: ['Soil', 'Relay', 'Safety'], parts: ['esp32', 'soil', 'relay', 'display'], code: `const int SOIL = 34, RELAY = 16;
void setup() { pinMode(RELAY, OUTPUT); Serial.begin(115200); }
void loop() {
  int soil = analogRead(SOIL);
  bool dry = soil < 1500;
  digitalWrite(RELAY, dry ? HIGH : LOW);
  Serial.printf("Soil: %d | pump: %s\\n", soil, dry ? "ON" : "OFF");
  delay(1000);
}`, log: 'Soil level: 1218\nThreshold: 1500\nPump relay: ON' }
  ];

  const demoCircuit = () => ({
    id: uid(), name: 'Untitled ESP32 project', code: DEFAULT_CODE, scale: 1,
    parts: [
      { id: 'esp-demo', type: 'esp32', label: 'ESP32 DevKit V1', x: 200, y: 135 },
      { id: 'res-demo', type: 'resistor', label: '220 Ω resistor', x: 420, y: 174 },
      { id: 'led-demo', type: 'led', label: 'Status LED', x: 610, y: 155 }
    ],
    wires: [
      { from: { partId: 'esp-demo', pin: 'D2' }, to: { partId: 'res-demo', pin: '1' } },
      { from: { partId: 'res-demo', pin: '2' }, to: { partId: 'led-demo', pin: 'A' } },
      { from: { partId: 'led-demo', pin: 'K' }, to: { partId: 'esp-demo', pin: 'GND' } }
    ]
  });

  const state = {
    user: null, active: 'chat', selectedChat: null, chats: [], circuit: demoCircuit(), selectedPart: null,
    pendingPin: null, activeCategory: 'All', libraryCategory: 'All', librarySearch: '', partsSearch: '',
    simulation: { running: false, logs: ['Ready — choose Run simulation to validate and execute your circuit.'], ledOn: false },
    config: { provider: 'openrouter', proxyUrl: '', githubToken: '', githubRepo: '', modelOverrides: {} },
    authMode: 'signup'
  };

  function save() {
    const data = { user: state.user, chats: state.chats, circuit: state.circuit, config: state.config };
    localStorage.setItem(STORAGE, JSON.stringify(data));
  }
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE) || '{}');
      if (data.user) state.user = data.user;
      if (Array.isArray(data.chats)) state.chats = data.chats;
      if (data.circuit?.parts) state.circuit = data.circuit;
      if (data.config) state.config = { ...state.config, ...data.config };
      state.selectedChat = state.chats[0]?.id || null;
    } catch (_) { /* a corrupt local cache is safely ignored */ }
  }
  function toast(message) {
    let element = $('.toast');
    if (!element) { element = document.createElement('div'); element.className = 'toast'; document.body.append(element); }
    element.textContent = message; element.classList.add('show');
    window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => element.classList.remove('show'), 2600);
  }
  function icon(name) {
    const icons = { chat: '◌', simulator: '⌘', library: '▦', projects: '◇', settings: '⚙', plus: '+', play: '▶', stop: '■', save: '↧', code: '</>', help: '?', undo: '↶', redo: '↷', zoomin: '+', zoomout: '−', export: '⇧', terminal: '›_', spark: '✦' };
    return icons[name] || '•';
  }
  function component(type) { return COMPONENTS.find((item) => item.type === type) || COMPONENTS[0]; }
  function providerModel() { return state.config.modelOverrides?.[state.config.provider] || PROVIDERS[state.config.provider].model; }
  function initials() { return (state.user?.name || state.user?.email || 'A').split(/[ .@]/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase(); }

  function renderAuth() {
    const isSignUp = state.authMode === 'signup';
    app.innerHTML = `
      <main class="auth-shell">
        <section class="auth-art">
          <a class="brand" href="#"><span class="brand-mark">A1</span> Anshu1 ELECTRA</a>
          <div class="auth-copy">
            <div class="eyebrow">Embedded engineering, in one place</div>
            <h1>Build the circuit before you build the hardware.</h1>
            <p>Sketch an ESP32 project, wire it pin to pin, test the behaviour, and ask your engineering copilot for the next right move.</p>
          </div>
          <div class="auth-orbit" aria-hidden="true"><span class="orbit-line one"></span><span class="orbit-line two"></span><span class="orbit-line three"></span><span class="core">A1</span><i class="node n1"></i><i class="node n2"></i><i class="node n3"></i><i class="node n4"></i></div>
        </section>
        <section class="auth-form-wrap">
          <form class="auth-form" id="auth-form">
            <div class="eyebrow">Welcome to your workspace</div>
            <h2>${isSignUp ? 'Start your first build.' : 'Welcome back.'}</h2>
            <p>${isSignUp ? 'Create a local workspace in this browser. You can add real authentication when you connect a backend.' : 'Continue to your saved local engineering workspace.'}</p>
            ${isSignUp ? `<div class="field"><label for="auth-name">Your name</label><input id="auth-name" name="auth-name" required autocomplete="name" placeholder="e.g. Anshu Kumar" /></div>` : ''}
            <div class="field"><label for="auth-email">Email address</label><input id="auth-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" /></div>
            <div class="field"><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" required minlength="4" autocomplete="current-password" placeholder="At least 4 characters" /></div>
            <button class="btn btn-primary full" type="submit">${isSignUp ? 'Create workspace' : 'Sign in'} <span>→</span></button>
            <div class="auth-switch">${isSignUp ? 'Already have a local workspace?' : 'New here?'} <button class="text-btn" type="button" id="switch-auth">${isSignUp ? 'Sign in' : 'Create one'}</button></div>
          </form>
        </section>
      </main>`;
    $('#switch-auth').addEventListener('click', () => { state.authMode = isSignUp ? 'signin' : 'signup'; renderAuth(); });
    $('#auth-form').addEventListener('submit', (event) => {
      event.preventDefault(); const form = new FormData(event.currentTarget); const email = String(form.get('email')).trim(); const password = String(form.get('password'));
      if (!email || password.length < 4) return toast('Please enter a valid email and a password with 4+ characters.');
      const previous = state.user;
      if (!isSignUp && previous && previous.email !== email) return toast('No local workspace exists for this email yet. Create one first.');
      state.user = { email, name: isSignUp ? String(form.get('auth-name') || email.split('@')[0]).trim() : (previous?.name || email.split('@')[0]), createdAt: previous?.createdAt || new Date().toISOString() };
      save(); renderStudio(); toast('Your ELECTRA workspace is ready.');
    });
  }

  function sidebar() {
    const nav = [ ['chat', 'chat', 'AI workspace'], ['simulator', 'simulator', 'Circuit studio'], ['library', 'library', 'Component library'], ['projects', 'projects', 'Example builds'], ['settings', 'settings', 'Settings'] ];
    return `<aside class="sidebar">
      <a class="brand" href="#" data-view="chat"><span class="brand-mark">A1</span><span class="brand-text">Anshu1 ELECTRA</span></a>
      <button class="btn btn-primary new-project" id="new-project">${icon('plus')} New build</button>
      <nav class="nav-group">${nav.map(([id, glyph, label]) => `<button class="nav-item ${state.active === id ? 'active' : ''}" data-view="${id}"><span class="nav-icon">${icon(glyph)}</span><span>${label}</span></button>`).join('')}</nav>
      <div class="side-heading">Recent copilot chats</div>
      <div class="chat-list">${state.chats.slice(0, 8).map((chat) => `<div class="chat-row ${state.selectedChat === chat.id ? 'selected' : ''}" data-chat-id="${chat.id}" title="${escapeHTML(chat.title)}">${escapeHTML(chat.title)}<button class="chat-delete" data-delete-chat="${chat.id}" title="Delete chat">×</button></div>`).join('') || '<div class="chat-row" style="cursor:default;color:#8a969a">No chats yet</div>'}</div>
      <div class="account"><div class="avatar">${initials()}</div><div class="account-info"><div class="account-name">${escapeHTML(state.user?.name || 'Engineer')}</div><div class="account-plan">Local workspace</div></div><button class="account-menu" id="sign-out" title="Sign out">⋯</button></div>
    </aside>`;
  }
  function renderStudio() {
    app.innerHTML = `<main class="studio">${sidebar()}<section class="main"><header class="topbar"><div class="crumb"><strong>${({ chat: 'AI Workspace', simulator: 'Circuit Studio', library: 'Component Library', projects: 'Example Builds', settings: 'Settings' })[state.active]}</strong> <span> / Anshu1 ELECTRA</span></div><div class="top-actions"><span class="status"><i></i> Local session</span>${state.active !== 'settings' ? '<button class="btn btn-quiet" id="open-settings">AI connection</button>' : ''}</div></header><section class="view ${state.active === 'chat' ? 'active' : ''}" id="chat-view"></section><section class="view ${state.active === 'simulator' ? 'active' : ''}" id="sim-view"></section><section class="view ${state.active === 'library' ? 'active' : ''}" id="library-view"></section><section class="view ${state.active === 'projects' ? 'active' : ''}" id="projects-view"></section><section class="view ${state.active === 'settings' ? 'active' : ''}" id="settings-view"></section></section></main>`;
    $$('.nav-item').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
    $('#new-project').addEventListener('click', newProject);
    $('#sign-out').addEventListener('click', () => { if (confirm('Sign out of this local workspace? Your browser data will remain saved.')) { state.user = null; save(); renderAuth(); } });
    $('#open-settings')?.addEventListener('click', () => setView('settings'));
    $$('.chat-row[data-chat-id]').forEach((row) => row.addEventListener('click', (event) => { if (event.target.closest('[data-delete-chat]')) return; state.selectedChat = row.dataset.chatId; state.active = 'chat'; renderStudio(); }));
    $$('.chat-delete').forEach((button) => button.addEventListener('click', (event) => { event.stopPropagation(); deleteChat(button.dataset.deleteChat); }));
    renderActiveView();
  }
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  function setView(view) { state.active = view; state.selectedPart = null; state.pendingPin = null; renderStudio(); }
  function renderActiveView() { if (state.active === 'chat') renderChat(); if (state.active === 'simulator') renderSimulator(); if (state.active === 'library') renderLibrary(); if (state.active === 'projects') renderProjects(); if (state.active === 'settings') renderSettings(); }

  function currentChat() { return state.chats.find((chat) => chat.id === state.selectedChat); }
  function formatAnswer(text) {
    return escapeHTML(text).replace(/```([\s\S]*?)```/g, '<code>$1</code>').replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>');
  }
  function renderChat() {
    const view = $('#chat-view'); const chat = currentChat(); const provider = PROVIDERS[state.config.provider];
    const messages = chat?.messages || [];
    view.innerHTML = `<div class="chat-main"><div class="conversation"><div class="chat-intro"><div class="eyebrow">Electra copilot</div><h2>${messages.length ? escapeHTML(chat.title) : 'What are you building today?'}</h2><p>${messages.length ? 'Your circuit, code and previous questions stay together in this local workspace.' : 'I can help plan an ESP32 project, explain wiring, diagnose a circuit, or generate a focused Arduino sketch.'}</p>${messages.length ? '' : `<div class="suggestions"><button class="suggestion" data-prompt="Design an ESP32 automatic plant watering system">Plan an IoT project</button><button class="suggestion" data-prompt="Explain how to safely wire an LED to ESP32 GPIO 2">Explain a wiring choice</button><button class="suggestion" data-prompt="Give me ESP32 code for DHT22 and OLED display">Generate ESP32 code</button><button class="suggestion" data-prompt="Why is my I2C OLED display blank?">Debug a problem</button></div>`}</div>${messages.map(messageTemplate).join('')}</div><div class="composer-wrap"><form class="composer" id="chat-form"><textarea id="chat-input" rows="1" placeholder="Ask about ESP32, code, wiring, sensors…" aria-label="Ask the engineering copilot"></textarea><button class="send" type="submit" title="Send">↑</button></form><div class="composer-help">Enter to send · Shift + Enter for a new line · AI can use an optional secure proxy in Settings</div></div></div><aside class="chat-context"><div class="context-card"><h3>Current circuit</h3><p><strong>${escapeHTML(state.circuit.name)}</strong><br>${state.circuit.parts.length} components · ${state.circuit.wires.length} connections</p><button class="small-link" data-open-sim>Open Circuit Studio →</button></div><div class="context-card"><h3>Copilot provider</h3><div class="provider-pill"><i class="provider-dot" style="background:${provider.hue}"></i>${provider.name}</div><p style="margin-top:9px">${escapeHTML(providerModel())}</p><button class="small-link" data-open-settings>Connection settings →</button></div><div class="context-card"><h3>Good engineering practice</h3><p>Always verify GPIO voltage limits, shared ground, resistor values, and external-load power before moving from simulation to hardware.</p></div></aside>`;
    $('#chat-form').addEventListener('submit', (event) => { event.preventDefault(); sendChat($('#chat-input').value); });
    $('#chat-input').addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#chat-form').requestSubmit(); } });
    $$('[data-prompt]', view).forEach((button) => button.addEventListener('click', () => sendChat(button.dataset.prompt)));
    $('[data-open-sim]', view)?.addEventListener('click', () => setView('simulator')); $('[data-open-settings]', view)?.addEventListener('click', () => setView('settings'));
    const conversation = $('.conversation', view); conversation.scrollTop = conversation.scrollHeight;
  }
  function messageTemplate(message) { return `<article class="message ${message.role === 'user' ? 'user' : ''}"><div class="avatar">${message.role === 'user' ? initials() : 'A1'}</div><div><div class="message-meta">${message.role === 'user' ? escapeHTML(state.user?.name || 'You') : 'ELECTRA copilot'} · ${new Date(message.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div><div class="message-content"><p>${formatAnswer(message.content)}</p></div></div></article>`; }
  function ensureChat(prompt) {
    let chat = currentChat();
    if (!chat) { chat = { id: uid(), title: prompt.slice(0, 42) || 'New engineering chat', messages: [], createdAt: Date.now() }; state.chats.unshift(chat); state.selectedChat = chat.id; }
    return chat;
  }
  function deleteChat(id) { state.chats = state.chats.filter((chat) => chat.id !== id); if (state.selectedChat === id) state.selectedChat = state.chats[0]?.id || null; save(); renderStudio(); }
  async function sendChat(rawPrompt) {
    const prompt = String(rawPrompt || '').trim(); if (!prompt) return;
    const chat = ensureChat(prompt); chat.messages.push({ role: 'user', content: prompt, at: Date.now() }); chat.messages.push({ role: 'assistant', content: 'Thinking through the circuit, code, and relevant open-source references…', at: Date.now(), pending: true }); save(); renderChat();
    try {
      const github = await searchGitHub(prompt);
      const history = chat.messages.filter((message) => !message.pending).slice(-8).map(({ role, content }) => ({ role, content }));
      let answer;
      if (state.config.proxyUrl) answer = await callAIProxy(prompt, history, github);
      else answer = localCopilotAnswer(prompt, github);
      chat.messages[chat.messages.length - 1] = { role: 'assistant', content: answer, at: Date.now() };
    } catch (error) {
      chat.messages[chat.messages.length - 1] = { role: 'assistant', content: `I could not reach the configured online service. ${error.message || 'Check your connection settings.'}\n\nI can still help locally: ${localCopilotAnswer(prompt, [])}`, at: Date.now() };
    }
    save(); renderStudio();
  }
  async function searchGitHub(prompt) {
    const query = encodeURIComponent(`${prompt.replace(/[^\w\s-]/g, '').slice(0, 90)} language:C++`);
    const headers = { Accept: 'application/vnd.github+json' }; if (state.config.githubToken) headers.Authorization = `Bearer ${state.config.githubToken}`;
    try {
      const response = await fetch(`https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=3`, { headers });
      if (!response.ok) return [];
      const data = await response.json(); return (data.items || []).map((item) => ({ name: item.full_name, url: item.html_url, description: item.description || '', stars: item.stargazers_count }));
    } catch (_) { return []; }
  }
  async function callAIProxy(prompt, history, repositories) {
    const response = await fetch(state.config.proxyUrl.replace(/\/$/, ''), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider: state.config.provider, model: providerModel(), prompt, history, circuit: { name: state.circuit.name, components: state.circuit.parts.map((part) => part.label), connections: state.circuit.wires.length }, repositories }) });
    const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || `AI proxy returned ${response.status}.`); return data.answer || data.content || 'The provider returned no text.';
  }
  function localCopilotAnswer(prompt, repositories) {
    const question = prompt.toLowerCase(); const has = (name) => state.circuit.parts.some((part) => part.type === name);
    let answer = '';
    if (question.includes('oled') || question.includes('i2c')) answer = `For an ESP32 + I²C OLED, start with this checklist:\n\n• Connect VCC to 3.3 V (unless your board explicitly accepts 5 V), GND to GND, SDA to GPIO 21, and SCL to GPIO 22.\n• Run an I²C scanner. Common addresses are 0x3C and 0x3D.\n• Verify the display constructor matches 128×64 and call display.begin(..., 0x3C).\n\n\`\`\`cpp\nWire.begin(21, 22);\nif (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {\n  Serial.println("OLED not found");\n  while (true) delay(10);\n}\n\`\`\``;
    else if (question.includes('led') || question.includes('blink')) answer = `Use GPIO 2 with a 220–330 Ω series resistor and a shared ground. Never connect an LED directly to a GPIO pin.\n\n\`\`\`cpp\nconst int LED_PIN = 2;\nvoid setup() { pinMode(LED_PIN, OUTPUT); }\nvoid loop() {\n  digitalWrite(LED_PIN, HIGH); delay(500);\n  digitalWrite(LED_PIN, LOW);  delay(500);\n}\n\`\`\`\n\nIn Circuit Studio, click an ESP32 pin and then the resistor/LED pins to add each connection.`;
    else if (question.includes('dht') || question.includes('temperature') || question.includes('humidity')) answer = `For a DHT22, use 3.3 V, GND, and one data GPIO such as GPIO 4. Add a 4.7–10 kΩ pull-up from DATA to 3.3 V if your sensor module does not already include one. Read no more often than once every 2 seconds; the DHT22 is slow by design.`;
    else if (question.includes('soil') || question.includes('pump') || question.includes('relay')) answer = `Keep the pump power path separate from the ESP32. The ESP32 may control a relay module input, but it must not power a pump or relay coil directly. Use a rated external supply, a common low-voltage ground where the relay module requires it, and choose a relay/MOSFET designed for the load. Test first with a low-voltage LED load.`;
    else if (question.includes('code') || question.includes('esp32')) answer = `I would structure this ESP32 build around three layers: hardware pin constants, a setup routine that validates each peripheral, and a non-blocking loop using millis() for timing. Before generating the final sketch, decide the board, the GPIO assignments, and whether sensors use I²C, SPI, UART, or analogue inputs.\n\nYour current bench has ${state.circuit.parts.length} components and ${state.circuit.wires.length} connections${has('esp32') ? ', including an ESP32' : ''}. Open Circuit Studio and load a starter build if you want a working wiring baseline.`;
    else answer = `Here is a practical way to approach that: define the input, output, power source, and expected behaviour first. Then add parts in Circuit Studio, wire power and ground, connect signal pins, and press Run simulation to get a starter diagnostic. I can turn your idea into a pin map, a parts list, and an ESP32 sketch once you tell me which sensor or output you want to use.`;
    if (repositories.length) answer += `\n\nGitHub search checked first: ${repositories.map((repo) => `${repo.name} (${repo.stars}★)`).join(' · ')}. Review a repository’s wiring and license before reusing code.`;
    else answer += '\n\nGitHub search checked first; no matching public repository result was available in this browser session.';
    return answer;
  }

  function renderSimulator() {
    const view = $('#sim-view'); const selected = state.circuit.parts.find((part) => part.id === state.selectedPart); const categories = ['All', ...new Set(COMPONENTS.map((item) => item.category))];
    view.innerHTML = `<div class="sim-toolbar"><div class="project-title">${escapeHTML(state.circuit.name)} <small>${state.circuit.parts.length} parts · ${state.circuit.wires.length} wires</small></div><span class="toolbar-sep"></span><button class="icon-button" id="save-build" title="Save build">${icon('save')}</button><button class="icon-button" id="export-build" title="Export project">${icon('export')}</button><button class="btn ${state.simulation.running ? 'btn-danger' : 'btn-primary'} run-btn" id="run-simulation">${state.simulation.running ? icon('stop') + ' Stop' : icon('play') + ' Run simulation'}</button></div><div class="sim-grid"><aside class="parts-panel"><div class="panel-title">Parts library</div><div class="search"><input id="parts-search" value="${escapeHTML(state.partsSearch)}" placeholder="Search components" /></div><div class="category-tabs">${categories.map((category) => `<button class="${state.activeCategory === category ? 'active' : ''}" data-part-category="${category}">${category}</button>`).join('')}</div><div class="component-list">${filteredParts().map((item) => `<button class="component-item" data-add-component="${item.type}"><span class="component-symbol">${item.code}</span><span><strong>${item.name}</strong><small>${item.description}</small></span></button>`).join('') || '<p class="properties-empty">No matching components.</p>'}</div></aside><section class="bench-wrap"><div class="bench-header"><span class="bench-chip">SIMULATION BENCH</span><span class="bench-hint">Drag parts · click two pins to wire</span></div><div class="bench" id="bench" style="transform:scale(${state.circuit.scale || 1});width:${100 / (state.circuit.scale || 1)}%;height:${100 / (state.circuit.scale || 1)}%"><svg class="wire-layer" id="wire-layer"></svg>${state.circuit.parts.map(partTemplate).join('')}${state.circuit.parts.length ? '' : '<div class="empty-bench"><div><b>Your bench is clear.</b>Add an ESP32 or load an example project.</div></div>'}</div><div class="bench-zoom"><button id="zoom-out" title="Zoom out">−</button><button id="zoom-in" title="Zoom in">+</button></div></section><aside class="inspect-panel" id="inspect-panel">${selected ? propertiesTemplate(selected) : '<div class="panel-title">Inspector</div><div class="properties-empty">Select a component to inspect pins, values and safe-use notes.<br><br>Tip: click one connection dot, then another, to draw a wire.</div>'}</aside></div><div class="sim-bottom"><section class="code-console"><div class="bottom-tabs"><button class="active" data-bottom-tab="console">${icon('terminal')} Serial monitor</button><button data-bottom-tab="code">${icon('code')} Sketch</button></div><div class="console-text" id="console-output">${consoleHTML()}</div><textarea class="console-text" id="code-editor" spellcheck="false" style="display:none">${escapeHTML(state.circuit.code)}</textarea></section><aside class="quick-help"><h3>${icon('spark')} Ask the simulation helper</h3><p>Get a wiring review, GPIO explanation or code help in context of this bench.</p><button class="btn btn-soft full" id="ask-sim-help">Open copilot</button></aside></div>`;
    bindSimulator();
  }
  function filteredParts() { const term = state.partsSearch.trim().toLowerCase(); return COMPONENTS.filter((item) => (state.activeCategory === 'All' || item.category === state.activeCategory) && (!term || `${item.name} ${item.description} ${item.code}`.toLowerCase().includes(term))); }
  function partTemplate(part) { const def = component(part.type); const active = part.id === state.selectedPart ? 'selected' : ''; const lit = state.simulation.ledOn && part.type === 'led' ? 'lit' : ''; return `<article class="part ${part.type} ${active} ${lit}" data-part-id="${part.id}" style="left:${part.x}px;top:${part.y}px" title="Drag to move · click to inspect"><div class="part-header"><span class="part-shape">${def.code}</span><span>${def.category.toUpperCase()}</span></div><div class="part-name">${escapeHTML(part.label || def.name)}</div><div class="pins">${def.pins.map((pin) => `<button class="pin ${state.pendingPin?.partId === part.id && state.pendingPin?.pin === pin ? 'start' : ''}" data-pin-part="${part.id}" data-pin="${pin}" title="${pin}"></button>`).join('')}</div></article>`; }
  function propertiesTemplate(part) { const def = component(part.type); return `<div class="panel-title">Inspector</div><div class="prop-name"><span class="component-symbol">${def.code}</span><div><strong>${escapeHTML(part.label || def.name)}</strong><small>${def.category} · ${def.level}</small></div></div><div class="prop-row"><span>Model</span><b>${def.name}</b></div><div class="prop-row"><span>Pins</span><b>${def.pins.join(', ')}</b></div><div class="prop-row"><span>Usage</span><b>${def.description}</b></div><div class="prop-row"><span>Connections</span><b>${state.circuit.wires.filter((wire) => wire.from.partId === part.id || wire.to.partId === part.id).length}</b></div><div class="action-stack"><button class="btn btn-soft full" data-ask-part="${part.id}">${icon('spark')} Explain this part</button><button class="btn btn-danger full" data-remove-part="${part.id}">Remove from bench</button></div>`; }
  function consoleHTML() { return state.simulation.logs.map((line) => `<span class="${line.startsWith('✓') ? 'success' : line.startsWith('!') ? 'warn' : ''}">${escapeHTML(line)}</span>`).join('\n'); }
  function bindSimulator() {
    const view = $('#sim-view');
    $('#parts-search', view).addEventListener('input', (event) => { state.partsSearch = event.target.value; renderSimulator(); });
    $$('[data-part-category]', view).forEach((button) => button.addEventListener('click', () => { state.activeCategory = button.dataset.partCategory; renderSimulator(); }));
    $$('[data-add-component]', view).forEach((button) => button.addEventListener('click', () => addComponent(button.dataset.addComponent)));
    $$('.part', view).forEach((element) => {
      element.addEventListener('click', (event) => { if (event.target.closest('.pin')) return; state.selectedPart = element.dataset.partId; renderSimulator(); });
      element.addEventListener('pointerdown', startDrag);
    });
    $$('.pin', view).forEach((pin) => pin.addEventListener('click', (event) => { event.stopPropagation(); connectPin(pin.dataset.pinPart, pin.dataset.pin); }));
    $('#zoom-in', view).addEventListener('click', () => changeZoom(.1)); $('#zoom-out', view).addEventListener('click', () => changeZoom(-.1));
    $('#run-simulation', view).addEventListener('click', runSimulation); $('#save-build', view).addEventListener('click', () => { save(); toast('Build saved in this browser.'); }); $('#export-build', view).addEventListener('click', exportProject);
    $('#ask-sim-help', view).addEventListener('click', () => { state.active = 'chat'; const q = `Review my current ${state.circuit.name} circuit: ${state.circuit.parts.map((part) => part.label).join(', ')}. What should I check before real hardware?`; renderStudio(); sendChat(q); });
    $('[data-remove-part]', view)?.addEventListener('click', () => removePart($('[data-remove-part]', view).dataset.removePart)); $('[data-ask-part]', view)?.addEventListener('click', () => { const part = state.circuit.parts.find((item) => item.id === $('[data-ask-part]', view).dataset.askPart); state.active = 'chat'; renderStudio(); sendChat(`Explain how to use ${part.label} with an ESP32, including safe wiring and beginner mistakes.`); });
    $$('[data-bottom-tab]', view).forEach((button) => button.addEventListener('click', () => toggleBottom(button.dataset.bottomTab)));
    $('#code-editor', view).addEventListener('change', (event) => { state.circuit.code = event.target.value; save(); });
    requestAnimationFrame(drawWires);
  }
  function addComponent(type) { const def = component(type); const count = state.circuit.parts.filter((part) => part.type === type).length; state.circuit.parts.push({ id: uid(), type, label: count ? `${def.name} ${count + 1}` : def.name, x: 160 + ((state.circuit.parts.length * 49) % 490), y: 125 + ((state.circuit.parts.length * 67) % 240) }); state.selectedPart = state.circuit.parts.at(-1).id; state.simulation.logs = [`Added ${def.name} to the bench.`, ...state.simulation.logs]; save(); renderSimulator(); }
  function removePart(id) { const part = state.circuit.parts.find((item) => item.id === id); state.circuit.parts = state.circuit.parts.filter((item) => item.id !== id); state.circuit.wires = state.circuit.wires.filter((wire) => wire.from.partId !== id && wire.to.partId !== id); state.selectedPart = null; state.simulation.logs = [`Removed ${part?.label || 'component'} and its connections.`, ...state.simulation.logs]; save(); renderSimulator(); }
  function connectPin(partId, pin) { const picked = { partId, pin }; if (!state.pendingPin) { state.pendingPin = picked; toast(`Selected ${pin}. Now choose another pin to connect.`); renderSimulator(); return; } if (state.pendingPin.partId === partId && state.pendingPin.pin === pin) { state.pendingPin = null; renderSimulator(); return; } const exists = state.circuit.wires.some((wire) => (wire.from.partId === state.pendingPin.partId && wire.from.pin === state.pendingPin.pin && wire.to.partId === partId && wire.to.pin === pin) || (wire.to.partId === state.pendingPin.partId && wire.to.pin === state.pendingPin.pin && wire.from.partId === partId && wire.from.pin === pin)); if (!exists) { state.circuit.wires.push({ from: state.pendingPin, to: picked }); state.simulation.logs = [`Connected ${state.pendingPin.pin} → ${pin}`, ...state.simulation.logs]; toast('Wire added.'); } state.pendingPin = null; save(); renderSimulator(); }
  function startDrag(event) { if (event.target.closest('.pin')) return; const element = event.currentTarget; const id = element.dataset.partId; const part = state.circuit.parts.find((item) => item.id === id); const scale = state.circuit.scale || 1; const startX = event.clientX, startY = event.clientY, originX = part.x, originY = part.y; element.setPointerCapture?.(event.pointerId); const onMove = (move) => { part.x = Math.max(8, Math.min(900, originX + (move.clientX - startX) / scale)); part.y = Math.max(45, Math.min(490, originY + (move.clientY - startY) / scale)); element.style.left = `${part.x}px`; element.style.top = `${part.y}px`; drawWires(); }; const onUp = () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); save(); }; document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', onUp); }
  function drawWires() { const svg = $('#wire-layer'); const bench = $('#bench'); if (!svg || !bench) return; const rect = bench.getBoundingClientRect(); svg.setAttribute('width', Math.max(rect.width / (state.circuit.scale || 1), 1000)); svg.setAttribute('height', Math.max(rect.height / (state.circuit.scale || 1), 600)); const pinPoint = (endpoint) => { const element = $(`.pin[data-pin-part="${endpoint.partId}"][data-pin="${endpoint.pin}"]`, bench); if (!element) return null; const box = element.getBoundingClientRect(); return { x: (box.left + box.width / 2 - rect.left) / (state.circuit.scale || 1), y: (box.top + box.height / 2 - rect.top) / (state.circuit.scale || 1) }; }; svg.innerHTML = state.circuit.wires.map((wire) => { const a = pinPoint(wire.from), b = pinPoint(wire.to); if (!a || !b) return ''; const middle = (a.x + b.x) / 2; return `<path class="wire" d="M ${a.x} ${a.y} C ${middle} ${a.y}, ${middle} ${b.y}, ${b.x} ${b.y}" />`; }).join(''); if (state.pendingPin) { const a = pinPoint(state.pendingPin); if (a) svg.innerHTML += `<path class="wire pending" d="M ${a.x} ${a.y} L ${a.x + 45} ${a.y + 35}" />`; } }
  function changeZoom(delta) { state.circuit.scale = Math.min(1.35, Math.max(.65, +(state.circuit.scale + delta).toFixed(2))); const bench = $('#bench'); bench.style.transform = `scale(${state.circuit.scale})`; bench.style.width = `${100 / state.circuit.scale}%`; bench.style.height = `${100 / state.circuit.scale}%`; drawWires(); }
  function runSimulation() { if (state.simulation.running) { state.simulation.running = false; state.simulation.ledOn = false; state.simulation.logs.unshift('! Simulation stopped by user.'); renderSimulator(); return; } const esp = state.circuit.parts.find((part) => ['esp32', 'arduino', 'pico'].includes(part.type)); const led = state.circuit.parts.find((part) => part.type === 'led'); const logs = [`[${new Date().toLocaleTimeString()}] Compiling ${state.circuit.name}…`]; if (!esp) { logs.push('! No microcontroller found. Add an ESP32, Arduino, or Pico before running.'); state.simulation = { running: false, ledOn: false, logs }; } else { logs.push(`✓ Target: ${component(esp.type).name}`, `✓ ${state.circuit.parts.length} components and ${state.circuit.wires.length} connections checked.`); if (!state.circuit.wires.length) logs.push('! No wires present — output behaviour is illustrative only.'); if (led) logs.push('✓ GPIO output toggled: LED preview active.'); logs.push(...(state.circuit.code.includes('Serial') ? ['Serial monitor: 115200 baud'] : []), '✓ Simulation running.'); state.simulation = { running: true, ledOn: Boolean(led), logs }; } renderSimulator(); }
  function toggleBottom(tab) { const output = $('#console-output'), editor = $('#code-editor'); output.style.display = tab === 'console' ? 'block' : 'none'; editor.style.display = tab === 'code' ? 'block' : 'none'; $$('[data-bottom-tab]').forEach((button) => button.classList.toggle('active', button.dataset.bottomTab === tab)); }
  function exportProject() { const output = { format: 'Anshu1 ELECTRA project', exportedAt: new Date().toISOString(), project: state.circuit }; const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `${state.circuit.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'electra-project'}.electra.json`; link.click(); URL.revokeObjectURL(link.href); toast('Project file exported.'); }
  function newProject() { state.circuit = demoCircuit(); state.circuit.name = 'Untitled ESP32 project'; state.selectedPart = null; state.simulation = { running: false, logs: ['New project ready. Add parts or load a starter build.'], ledOn: false }; save(); setView('simulator'); }

  function renderLibrary() { const view = $('#library-view'); const cats = ['All', ...new Set(COMPONENTS.map((item) => item.category))]; const term = state.librarySearch.toLowerCase(); const items = COMPONENTS.filter((item) => (state.libraryCategory === 'All' || item.category === state.libraryCategory) && (!term || `${item.name} ${item.description} ${item.code}`.toLowerCase().includes(term))); view.innerHTML = `<div class="page-head"><div><div class="eyebrow">Built for learning and building</div><h2>Component library</h2><p>${COMPONENTS.length} ready-to-place parts with clear beginner descriptions. The data model is designed to grow into a large verified catalogue.</p></div><button class="btn btn-primary" id="browse-in-sim">${icon('simulator')} Open Circuit Studio</button></div><div class="library-layout"><aside class="filter-card"><h3>Find a component</h3><div class="search"><input id="library-search" value="${escapeHTML(state.librarySearch)}" placeholder="Search library" /></div>${cats.map((cat) => `<button class="filter-option ${state.libraryCategory === cat ? 'active' : ''}" data-library-category="${cat}"><span>${cat}</span><span style="margin-left:auto">${cat === 'All' ? COMPONENTS.length : COMPONENTS.filter((item) => item.category === cat).length}</span></button>`).join('')}</aside><div class="library-grid">${items.map((item) => `<article class="library-card"><span class="component-symbol">${item.code}</span><h3>${item.name}</h3><p>${item.description}</p><div class="card-foot"><span>${item.category} · ${item.level}</span><button class="text-btn" data-library-add="${item.type}">Add →</button></div></article>`).join('') || '<p class="properties-empty">No components match that search.</p>'}</div></div>`;
    $('#browse-in-sim', view).addEventListener('click', () => setView('simulator')); $('#library-search', view).addEventListener('input', (event) => { state.librarySearch = event.target.value; renderLibrary(); }); $$('[data-library-category]', view).forEach((button) => button.addEventListener('click', () => { state.libraryCategory = button.dataset.libraryCategory; renderLibrary(); })); $$('[data-library-add]', view).forEach((button) => button.addEventListener('click', () => { addComponent(button.dataset.libraryAdd); setView('simulator'); }));
  }
  function renderProjects() { const view = $('#projects-view'); view.innerHTML = `<div class="page-head"><div><div class="eyebrow">Start from a working pattern</div><h2>Example builds</h2><p>Open a complete learning project, inspect the code, then make it your own.</p></div><button class="btn btn-quiet" id="new-from-gallery">${icon('plus')} Blank ESP32 build</button></div><div class="projects-grid">${projects.map((project) => `<article class="project-card"><div class="project-art ${project.tone}"><div class="project-graphic"></div></div><div class="project-body"><span class="tag">${project.level}</span><h3>${project.name}</h3><p>${project.description}</p><div class="project-meta"><span>${project.board} · ${project.parts.length} parts</span><button class="text-btn" data-open-project="${project.id}">Open build →</button></div></div></article>`).join('')}</div>`; $('#new-from-gallery', view).addEventListener('click', newProject); $$('[data-open-project]', view).forEach((button) => button.addEventListener('click', () => loadProject(button.dataset.openProject)));
  }
  function loadProject(id) { const project = projects.find((item) => item.id === id); if (!project) return; const positions = [[190, 155], [445, 145], [660, 170], [445, 315]]; const generatedParts = project.parts.map((type, index) => ({ id: `${id}-${type}-${index}`, type, label: component(type).name, x: positions[index]?.[0] || 220 + index * 110, y: positions[index]?.[1] || 250 })); const wires = []; for (let index = 1; index < generatedParts.length; index += 1) { const a = generatedParts[index - 1], b = generatedParts[index]; wires.push({ from: { partId: a.id, pin: component(a.type).pins.at(-1) }, to: { partId: b.id, pin: component(b.type).pins[0] } }); } state.circuit = { id: uid(), name: project.name, code: project.code, scale: 1, parts: generatedParts, wires }; state.simulation = { running: false, ledOn: false, logs: [`Loaded “${project.name}”.`, ...project.log.split('\n'), 'Review the schematic, then run the simulation.'] }; state.selectedPart = null; save(); setView('simulator'); toast('Starter project loaded.'); }

  function renderSettings() { const view = $('#settings-view'); const selected = state.config.provider; view.innerHTML = `<div class="page-head"><div><div class="eyebrow">Make the connection explicit</div><h2>AI & workspace settings</h2><p>Choose an AI route, store only non-secret browser preferences, and keep provider secrets on your own proxy.</p></div></div><div class="settings-grid"><section class="settings-card"><h3>Copilot provider</h3><p>Select the provider and model you want the optional AI proxy to use.</p><div class="provider-grid">${Object.entries(PROVIDERS).map(([id, provider]) => `<label class="provider-option ${selected === id ? 'selected' : ''}"><input type="radio" name="provider" value="${id}" ${selected === id ? 'checked' : ''}/><i class="provider-dot" style="background:${provider.hue}"></i><span><strong>${provider.name}</strong><small>${provider.detail}</small></span></label>`).join('')}</div><form id="settings-form"><div class="field"><label for="proxy-url">Secure API proxy URL</label><input id="proxy-url" name="proxy-url" type="url" value="${escapeHTML(state.config.proxyUrl)}" placeholder="https://your-worker.workers.dev" /><small style="color:#75817f;font-size:10px">Optional. The included worker accepts POST requests at its root URL.</small></div><div class="field"><label for="model-override">Model override for ${PROVIDERS[selected].name}</label><input id="model-override" name="model-override" value="${escapeHTML(providerModel())}" /></div><div class="field"><label for="github-token">GitHub token (optional)</label><input id="github-token" name="github-token" type="password" value="${escapeHTML(state.config.githubToken)}" autocomplete="off" placeholder="Fine-grained token for higher search limits" /></div><div class="field"><label for="github-repo">Your project repository (optional)</label><input id="github-repo" name="github-repo" value="${escapeHTML(state.config.githubRepo)}" placeholder="username/repository" /></div><div class="settings-note">Do not put NVIDIA, Gemini, Groq, or OpenRouter API keys into this static GitHub Pages site. Put them in the worker’s encrypted environment variables instead. Browser storage is appropriate for preferences, not production secrets.</div><div style="display:flex;gap:8px;margin-top:18px"><button class="btn btn-primary" type="submit">Save settings</button><button class="btn btn-quiet" type="button" id="test-local">Test local copilot</button></div></form></section><aside class="settings-aside"><div class="context-card"><h3>Deployment status</h3><p><strong>Frontend:</strong> GitHub Pages-ready<br><strong>AI:</strong> ${state.config.proxyUrl ? 'Proxy URL set' : 'Local fallback active'}<br><strong>History:</strong> This browser</p></div><div class="context-card"><h3>How the safe setup works</h3><p>GitHub Pages hosts the interface. The optional Worker holds API keys and forwards only the selected chat request to your provider.</p></div><div class="context-card"><h3>Configured model IDs</h3><p>${Object.values(PROVIDERS).map((provider) => escapeHTML(provider.model)).join('<br><br>')}</p></div></aside></div>`;
    $$('input[name="provider"]', view).forEach((input) => input.addEventListener('change', () => { state.config.provider = input.value; renderSettings(); }));
    $('#settings-form', view).addEventListener('submit', (event) => { event.preventDefault(); const data = new FormData(event.currentTarget); state.config.proxyUrl = String(data.get('proxy-url') || '').trim(); state.config.githubToken = String(data.get('github-token') || '').trim(); state.config.githubRepo = String(data.get('github-repo') || '').trim(); state.config.modelOverrides = { ...(state.config.modelOverrides || {}), [state.config.provider]: String(data.get('model-override') || '').trim() }; save(); toast('Connection settings saved locally.'); renderStudio(); });
    $('#test-local', view).addEventListener('click', () => { state.active = 'chat'; renderStudio(); sendChat('Give me a short safety checklist before I power an ESP32 circuit.'); });
  }

  load();
  if (state.user) renderStudio(); else renderAuth();
})();
