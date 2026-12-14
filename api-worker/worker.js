/**
 * Anshu1 ELECTRA AI proxy for Cloudflare Workers.
 * Store secrets with `wrangler secret put`, never in GitHub Pages or this file.
 */

const PROVIDERS = {
  nvidia: {
    envKey: 'NVIDIA_API_KEY',
    endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions',
    format: 'openai'
  },
  gemini: {
    envKey: 'GEMINI_API_KEY',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
    format: 'gemini'
  },
  groq: {
    envKey: 'GROQ_API_KEY',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    format: 'openai'
  },
  openrouter: {
    envKey: 'OPENROUTER_API_KEY',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    format: 'openai'
  }
};

const systemPrompt = `You are ELECTRA, an embedded-systems engineering copilot inside Anshu1 ELECTRA. Be precise, practical, and concise. Prioritise electrical safety. State assumptions, GPIO voltage constraints, shared-ground requirements, and external-power needs where relevant. Use clear Arduino/ESP32 C++ examples when code helps. Do not claim the browser simulator has electrically verified a design unless the supplied diagnostics explicitly say so.`;

function cors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || '*').split(',').map((item) => item.trim());
  const accessOrigin = allowed.includes('*') || allowed.includes(origin) ? (allowed.includes('*') ? '*' : origin) : allowed[0];
  return {
    'Access-Control-Allow-Origin': accessOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function json(value, status, headers) {
  return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
}

function compactHistory(history) {
  return (Array.isArray(history) ? history : []).slice(-8).map((item) => ({
    role: item.role === 'assistant' ? 'assistant' : 'user',
    content: String(item.content || '').slice(0, 8000)
  }));
}

function context(payload) {
  const circuit = payload.circuit || {};
  const repos = Array.isArray(payload.repositories) ? payload.repositories.slice(0, 3) : [];
  return `\n\nCurrent circuit context: ${circuit.name || 'untitled'}; components: ${(circuit.components || []).join(', ') || 'none'}; connections: ${circuit.connections || 0}.\nGitHub search was performed first. Results: ${repos.map((repo) => `${repo.name}: ${repo.description || 'no description'} (${repo.url || ''})`).join(' | ') || 'No result returned.'}`;
}

async function openAIStyle(config, key, model, messages) {
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` };
  if (config === PROVIDERS.openrouter) {
    headers['HTTP-Referer'] = 'https://github.com/';
    headers['X-Title'] = 'Anshu1 ELECTRA';
  }
  const response = await fetch(config.endpoint, { method: 'POST', headers, body: JSON.stringify({ model, messages, temperature: 0.25, max_tokens: 1200 }) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || data?.message || `Provider returned ${response.status}`);
  return data?.choices?.[0]?.message?.content || '';
}

async function geminiStyle(config, key, model, messages) {
  const contents = messages.filter((message) => message.role !== 'system').map((message) => ({ role: message.role === 'assistant' ? 'model' : 'user', parts: [{ text: message.content }] }));
  const response = await fetch(`${config.endpoint}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt }] }, contents, generationConfig: { temperature: 0.25, maxOutputTokens: 1200 } })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || `Gemini returned ${response.status}`);
  return data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
}

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405, headers);
    try {
      const payload = await request.json();
      const providerId = String(payload.provider || 'openrouter').toLowerCase();
      const provider = PROVIDERS[providerId];
      if (!provider) return json({ error: 'Unsupported provider.' }, 400, headers);
      const key = env[provider.envKey];
      if (!key) return json({ error: `${provider.envKey} is not configured in the worker.` }, 503, headers);
      const prompt = String(payload.prompt || '').trim();
      const model = String(payload.model || '').trim();
      if (!prompt || !model) return json({ error: 'A prompt and model are required.' }, 400, headers);
      if (prompt.length > 12000) return json({ error: 'Prompt is too long.' }, 413, headers);
      const messages = [{ role: 'system', content: systemPrompt }, ...compactHistory(payload.history), { role: 'user', content: prompt + context(payload) }];
      const answer = provider.format === 'gemini' ? await geminiStyle(provider, key, model, messages) : await openAIStyle(provider, key, model, messages);
      return json({ answer: answer || 'The selected provider returned an empty response.' }, 200, headers);
    } catch (error) {
      return json({ error: error?.message || 'Unexpected worker error.' }, 500, headers);
    }
  }
};
