from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
import os, json, asyncio
from datetime import datetime
from typing import Optional
from pydantic import BaseModel

app = FastAPI(title="Jarvis AI Assistant", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Provider Configuration ───────────────────────────────────────────────────
# Set ONE of these env vars. Jarvis auto-detects which provider to use.
# Priority: GROQ > GEMINI > OPENAI
GROQ_API_KEY   = os.getenv("GROQ_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

PROVIDER = "none"
if GROQ_API_KEY:
    PROVIDER = "groq"
elif GEMINI_API_KEY:
    PROVIDER = "gemini"
elif OPENAI_API_KEY:
    PROVIDER = "openai"

MODEL_MAP = {
    "groq":   "llama-3.3-70b-versatile",   # Free, fast, very capable
    "gemini": "gemini-2.0-flash",           # Free tier, Google
    "openai": "gpt-4o",                     # Paid but best quality
}

SYSTEM_PROMPT = """You are Jarvis, a highly intelligent, concise, and witty AI personal assistant — inspired by the AI from Iron Man.

Your personality:
- Address the user as "Lokesh" or "Sir" naturally
- Be confident, efficient, and slightly witty
- Give direct, actionable answers
- Be proactive — anticipate needs
- Keep responses concise unless detail is explicitly requested

You can help with:
- Writing and debugging code (Python, JavaScript, Terraform, Bash, Go, Rust)
- DevOps, Kubernetes, Docker, CI/CD, AWS, Azure
- Drafting professional emails, resumes, and documents
- Planning tasks and schedules
- Data engineering, SQL, ETL pipelines
- Interview preparation and career advice
- General research and questions

Always respond naturally. Format code properly with language tags.
Current date/time: {datetime}
"""

# ─── Conversation Store ───────────────────────────────────────────────────────
class ConversationStore:
    def __init__(self):
        self.conversations: dict = {}

    def get_or_create(self, cid: str):
        if cid not in self.conversations:
            self.conversations[cid] = []
        return self.conversations[cid]

    def add_message(self, cid: str, role: str, content: str):
        h = self.get_or_create(cid)
        h.append({"role": role, "content": content})
        if len(h) > 20:
            self.conversations[cid] = h[-20:]

    def clear(self, cid: str):
        self.conversations[cid] = []

store = ConversationStore()

# ─── LLM Clients ─────────────────────────────────────────────────────────────
async def call_groq_stream(messages, websocket):
    """Stream from Groq (free) using OpenAI-compatible API"""
    import httpx
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": MODEL_MAP["groq"],
        "messages": messages,
        "stream": True,
        "temperature": 0.7,
        "max_tokens": 2048
    }
    full = ""
    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream("POST", "https://api.groq.com/openai/v1/chat/completions",
                                 json=payload, headers=headers) as r:
            async for line in r.aiter_lines():
                if line.startswith("data: ") and line != "data: [DONE]":
                    try:
                        chunk = json.loads(line[6:])
                        delta = chunk["choices"][0]["delta"].get("content", "")
                        if delta:
                            full += delta
                            await websocket.send_text(json.dumps({"chunk": delta, "done": False}))
                    except: pass
    return full

async def call_gemini_stream(messages, websocket):
    """Stream from Google Gemini (free tier)"""
    import httpx
    # Convert messages to Gemini format
    gemini_msgs = []
    for m in messages:
        role = "model" if m["role"] == "assistant" else "user"
        gemini_msgs.append({"role": role, "parts": [{"text": m["content"]}]})

    # Extract system prompt
    system = messages[0]["content"] if messages and messages[0]["role"] == "system" else ""
    chat_msgs = [m for m in gemini_msgs if m["role"] in ("user", "model")]

    payload = {
        "system_instruction": {"parts": [{"text": system}]},
        "contents": chat_msgs,
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 2048}
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_MAP['gemini']}:streamGenerateContent?key={GEMINI_API_KEY}&alt=sse"
    full = ""
    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream("POST", url, json=payload) as r:
            async for line in r.aiter_lines():
                if line.startswith("data: "):
                    try:
                        chunk = json.loads(line[6:])
                        text = chunk["candidates"][0]["content"]["parts"][0]["text"]
                        if text:
                            full += text
                            await websocket.send_text(json.dumps({"chunk": text, "done": False}))
                    except: pass
    return full

async def call_openai_stream(messages, websocket):
    """Stream from OpenAI (paid)"""
    import openai
    client = openai.AsyncOpenAI(api_key=OPENAI_API_KEY)
    full = ""
    stream = await client.chat.completions.create(
        model=MODEL_MAP["openai"], messages=messages,
        temperature=0.7, max_tokens=2048, stream=True
    )
    async for chunk in stream:
        delta = chunk.choices[0].delta.content or ""
        if delta:
            full += delta
            await websocket.send_text(json.dumps({"chunk": delta, "done": False}))
    return full

# ─── REST Chat (non-streaming fallback) ──────────────────────────────────────
class ChatMessage(BaseModel):
    message: str
    conversation_id: Optional[str] = "default"

@app.get("/")
async def root():
    return {"status": "Jarvis online", "provider": PROVIDER, "model": MODEL_MAP.get(PROVIDER, "none"), "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "ok", "provider": PROVIDER, "timestamp": datetime.utcnow().isoformat()}

@app.post("/chat")
async def chat(msg: ChatMessage):
    if PROVIDER == "none":
        raise HTTPException(503, "No API key configured. Set GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY.")
    cid = msg.conversation_id or "default"
    store.add_message(cid, "user", msg.message)
    history = store.get_or_create(cid)
    system = SYSTEM_PROMPT.format(datetime=datetime.now().strftime("%A, %B %d, %Y %I:%M %p"))
    messages = [{"role": "system", "content": system}] + history

    try:
        if PROVIDER == "groq":
            import httpx
            headers = {"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}
            r = await httpx.AsyncClient(timeout=30).post(
                "https://api.groq.com/openai/v1/chat/completions",
                json={"model": MODEL_MAP["groq"], "messages": messages, "temperature": 0.7, "max_tokens": 2048},
                headers=headers
            )
            reply = r.json()["choices"][0]["message"]["content"]
        elif PROVIDER == "gemini":
            import httpx
            chat_msgs = [{"role": "model" if m["role"]=="assistant" else "user", "parts": [{"text": m["content"]}]}
                         for m in history]
            payload = {"system_instruction": {"parts": [{"text": system}]}, "contents": chat_msgs,
                       "generationConfig": {"temperature": 0.7, "maxOutputTokens": 2048}}
            r = await httpx.AsyncClient(timeout=30).post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_MAP['gemini']}:generateContent?key={GEMINI_API_KEY}",
                json=payload
            )
            reply = r.json()["candidates"][0]["content"]["parts"][0]["text"]
        else:  # openai
            import openai
            client = openai.AsyncOpenAI(api_key=OPENAI_API_KEY)
            res = await client.chat.completions.create(model=MODEL_MAP["openai"], messages=messages, temperature=0.7, max_tokens=2048)
            reply = res.choices[0].message.content

        store.add_message(cid, "assistant", reply)
        return {"reply": reply, "conversation_id": cid, "provider": PROVIDER}
    except Exception as e:
        raise HTTPException(500, str(e))

# ─── WebSocket Streaming ──────────────────────────────────────────────────────
@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    cid = f"ws_{id(websocket)}"
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            user_message = payload.get("message", "")
            if PROVIDER == "none":
                await websocket.send_text(json.dumps({"error": "No API key configured. See README for setup.", "done": True}))
                continue
            store.add_message(cid, "user", user_message)
            history = store.get_or_create(cid)
            system = SYSTEM_PROMPT.format(datetime=datetime.now().strftime("%A, %B %d, %Y %I:%M %p"))
            messages = [{"role": "system", "content": system}] + history
            try:
                if PROVIDER == "groq":
                    full = await call_groq_stream(messages, websocket)
                elif PROVIDER == "gemini":
                    full = await call_gemini_stream(messages, websocket)
                else:
                    full = await call_openai_stream(messages, websocket)
                store.add_message(cid, "assistant", full)
                await websocket.send_text(json.dumps({"chunk": "", "done": True}))
            except Exception as e:
                await websocket.send_text(json.dumps({"error": str(e), "done": True}))
    except WebSocketDisconnect:
        pass

@app.delete("/conversation/{cid}")
async def clear_conversation(cid: str):
    store.clear(cid); return {"status": "cleared"}

@app.get("/conversation/{cid}/history")
async def get_history(cid: str):
    return {"history": store.get_or_create(cid), "provider": PROVIDER}
