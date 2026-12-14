# Anshu1 ELECTRA

A responsive browser workspace for learning and planning ESP32/IoT electronics projects. It combines a circuit bench, component catalogue, ready-made projects, a serial/code panel, and an engineering chat interface.

## What is included

- Circuit Studio with drag-to-position components, pin-to-pin wire creation, zoom, project export, code panel, serial log, and safe starter diagnostics.
- Curated starter component library: ESP32, Arduino, Pico W, indicators, displays, actuators, sensors, power, and prototyping tools. Each entry includes category, level and a plain-language purpose.
- Four editable starter projects: adaptive night light, weather station, smart parking bay, and automatic plant monitor.
- Local email/password workspace screen plus persistent browser history and projects. This is intentionally a local demo login, not a substitute for server-side authentication.
- Copilot chat with local engineering fallback, GitHub repository search first, saved chat history, and optional NVIDIA, Gemini, Groq, or OpenRouter provider routing.
- A separate Cloudflare Worker implementation for secret-safe AI API calls.
- GitHub Pages workflow: no Node build required.

## Run locally

The project is plain HTML, CSS and JavaScript. Open `index.html` in a browser, or serve the folder with any static server. For example, with Node installed:

```bash
npx serve .
```

Create a local workspace on the first screen. Data is stored only in your browser under `localStorage`.

## Deploy the frontend on GitHub Pages

1. Create a GitHub repository and upload this folder.
2. Push it to the `main` branch.
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.
4. The included [deployment workflow](.github/workflows/deploy-pages.yml) publishes the site after each push.
5. Open the resulting `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/` URL.

No provider keys are needed to deploy the frontend. Without a proxy, the polished local copilot continues to work and searches public GitHub repositories when a question is asked.

## Connect a real AI provider safely

GitHub Pages is static, so an API key placed in its JavaScript can be copied by anyone. The included `api-worker/` is a small Cloudflare Worker that keeps those keys server-side.

1. Install Wrangler and authenticate:

   ```bash
   npm install -g wrangler
   cd api-worker
   wrangler login
   ```

2. Make the allowed origin precise in `wrangler.toml`, such as `https://YOUR-USERNAME.github.io`.
3. Add only the API keys you intend to use:

   ```bash
   wrangler secret put OPENROUTER_API_KEY
   wrangler secret put NVIDIA_API_KEY
   wrangler secret put GEMINI_API_KEY
   wrangler secret put GROQ_API_KEY
   ```

4. Deploy it:

   ```bash
   wrangler deploy
   ```

5. Copy the Worker URL. In the deployed app, open **Settings → Secure API proxy URL**, paste the URL, select the provider, and save.

The UI carries the requested model defaults exactly as supplied:

| Provider | Model default |
| --- | --- |
| NVIDIA | `nvidia/nemotron-3.5-super-vl-120b-a12b` |
| Google Gemini | `gemini-3.8-flash` |
| Groq | `openai/gpt-oss-20b` |
| OpenRouter | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` |

Provider model availability and free-tier limits change often. If a provider reports that a model is unavailable, change the **Model override** in Settings to a model shown in that provider’s current documentation.

## Important production notes

- This frontend does not perform transistor-level SPICE simulation or flash firmware onto hardware. Its simulator is an interactive wiring-and-behaviour prototype with beginner-friendly checks. Electrical designs must still be reviewed and tested on appropriate hardware.
- The default login/history is browser-local. For multi-device accounts, a real database and authentication service (for example Supabase or Firebase) is required. Do not represent the local login as a production authentication system.
- Public GitHub searches are rate-limited. A fine-grained GitHub token is optional in Settings for a higher limit, but should be treated like a secret; a production app should move that request into the Worker too.
- Never use mains power in a beginner circuit simulator project. Use correctly rated isolation, supplies, fuses, and qualified supervision for any mains-connected work.

## Folder guide

```text
.
├── index.html                 # Static single-page app shell
├── styles.css                 # Responsive visual design
├── app.js                     # Workspace, simulator, chat, persistence
├── api-worker/
│   ├── worker.js              # Secure provider bridge
│   └── wrangler.toml          # Worker deployment configuration
└── .github/workflows/
    └── deploy-pages.yml       # GitHub Pages deploy workflow
```
