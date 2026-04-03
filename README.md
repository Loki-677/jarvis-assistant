# 🤖 Jarvis — Personal AI Assistant

A full-stack personal AI assistant inspired by Iron Man's Jarvis. Built with **React + FastAPI**.

**Features:** Voice input (microphone), voice output (TTS), streaming replies, Markdown rendering with syntax highlighting, dark HUD theme, GPT-4o quality — for free!

---

## ⚡ Quick Start (Mac)

### 1. Clone & Setup Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your API key (see Free APIs below)
uvicorn main:app --reload --port 8000
```

### 2. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev   # Opens at http://localhost:3000
```

---

## 🆓 Free API Options (No Credit Card Needed!)

### Option 1: Groq (BEST — Recommended)
- **100% Free**, no credit card required
- **Fastest inference** (LPU hardware — ~10x faster than OpenAI)
- **Model:** Llama 3.3-70b (very capable)
- **Get key:** https://console.groq.com → Sign up → API Keys → Create
- Add to `.env`: `GROQ_API_KEY=gsk_your_key_here`

### Option 2: Google Gemini
- **Free tier** with no credit card
- **Model:** Gemini 2.0 Flash
- **Get key:** https://aistudio.google.com → Get API Key
- Add to `.env`: `GEMINI_API_KEY=AIza_your_key_here`

### Option 3: Ollama (Fully Local — 100% Private)
- Run AI **completely on your Mac** — no internet needed
- **Install:** https://ollama.ai → `ollama pull llama3.2`
- Runs at: `http://localhost:11434`

### Option 4: OpenAI (Paid — Best Quality)
- **Get key:** https://platform.openai.com/api-keys
- **Cost:** ~$0.01–0.05/conversation with GPT-4o
- Add to `.env`: `OPENAI_API_KEY=sk-your_key_here`

> **Priority:** Jarvis auto-detects your key: GROQ > GEMINI > OPENAI

---

## 🚀 Deployment

### Frontend → Vercel (Free)
1. Push to GitHub
2. Go to https://vercel.com → Import `Loki-677/jarvis-assistant`
3. Set **Root Directory** = `frontend`
4. Add env var: `VITE_API_URL=https://your-backend-url`
5. Deploy ✅

### Backend → Railway (Free $5/month credit)
1. Go to https://railway.app → New Project → GitHub repo
2. Set **Root Directory** = `backend`
3. Add env var: `GROQ_API_KEY=gsk_...` (or Gemini/OpenAI)
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Deploy ✅

### Backend → Render (Free tier)
1. Go to https://render.com → New Web Service
2. Connect GitHub repo, root = `backend`
3. Build: `pip install -r requirements.txt`
4. Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add `GROQ_API_KEY` env var → Deploy ✅

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite |
| Backend | FastAPI + Python 3.11 |
| AI (Free) | Groq (Llama 3.3-70b) or Google Gemini |
| AI (Paid) | OpenAI GPT-4o |
| Voice Input | Web Speech API (browser built-in) |
| Voice Output | Web Speech API TTS |
| Streaming | WebSocket |
| Markdown | react-markdown + syntax highlighter |
| Styling | Pure CSS with Jarvis HUD theme |

---

## 📁 Project Structure

```
jarvis-assistant/
├── backend/
│   ├── main.py              # FastAPI — chat, WebSocket, multi-provider
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/      # JarvisOrb, ChatWindow, InputBar, Sidebar
│   │   └── hooks/           # useJarvisWS, useSpeech, useVoiceInput
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

Built by Lokesh (Loki-677) · Powered by FastAPI + React + Groq/Gemini
