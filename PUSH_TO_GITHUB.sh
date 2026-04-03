#!/bin/bash
# Run this once to push your project to GitHub
echo "Initializing git and pushing to Loki-677/jarvis-assistant..."

git init
git add .
git commit -m "feat: Jarvis AI Assistant — React + FastAPI + Groq/Gemini/OpenAI

- React 18 frontend with Vite, Jarvis HUD dark theme
- FastAPI backend with WebSocket streaming
- Multi-provider: Groq (free), Gemini (free), OpenAI (paid)
- Voice input via Web Speech API
- Voice output (TTS) via Web Speech API
- Markdown rendering with syntax highlighting
- Animated Jarvis Orb (thinking/listening states)
- Deploy: Vercel (frontend) + Railway/Render (backend)
- Auto-reconnect WebSocket with status indicator"

git branch -M main
git remote add origin https://github.com/Loki-677/jarvis-assistant.git
git push -u origin main

echo "✅ Done! Visit: https://github.com/Loki-677/jarvis-assistant"
