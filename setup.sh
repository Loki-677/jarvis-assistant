#!/bin/bash
# ============================================================
# Jarvis AI Assistant — Mac Setup Script
# ============================================================
set -e

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${CYAN}"
echo "  ╔═══════════════════════════════════════╗"
echo "  ║   J.A.R.V.I.S  Setup  v1.0           ║"
echo "  ║   Personal AI Assistant               ║"
echo "  ╚═══════════════════════════════════════╝"
echo -e "${NC}"

# Backend setup
echo -e "${GREEN}[1/4] Setting up Python backend...${NC}"
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt --quiet
if [ ! -f .env ]; then
  cp .env.example .env
  echo -e "${YELLOW}⚠  Please edit backend/.env and add your GROQ_API_KEY${NC}"
  echo -e "${YELLOW}   Get free key at: https://console.groq.com${NC}"
fi
cd ..

# Frontend setup
echo -e "${GREEN}[2/4] Setting up React frontend...${NC}"
cd frontend
npm install --silent
if [ ! -f .env ]; then cp .env.example .env; fi
cd ..

echo -e "${GREEN}[3/4] Setup complete!${NC}"
echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  NEXT STEPS:${NC}"
echo ""
echo -e "  1. Add your Groq API key:"
echo -e "     ${YELLOW}nano backend/.env${NC}"
echo -e "     Set: GROQ_API_KEY=gsk_your_key_here"
echo ""
echo -e "  2. Start the backend:"
echo -e "     ${YELLOW}cd backend && source venv/bin/activate${NC}"
echo -e "     ${YELLOW}uvicorn main:app --reload --port 8000${NC}"
echo ""
echo -e "  3. Start the frontend (new terminal):"
echo -e "     ${YELLOW}cd frontend && npm run dev${NC}"
echo ""
echo -e "  4. Open: ${CYAN}http://localhost:3000${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  📖 Free API Keys:"
echo -e "     Groq  (FREE) → https://console.groq.com"
echo -e "     Gemini(FREE) → https://aistudio.google.com"
echo ""
