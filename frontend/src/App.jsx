import { useState, useEffect, useRef, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import JarvisOrb from './components/JarvisOrb'
import ChatWindow from './components/ChatWindow'
import InputBar from './components/InputBar'
import Sidebar from './components/Sidebar'
import StatusBar from './components/StatusBar'
import { useJarvisWS } from './hooks/useJarvisWS'
import { useSpeech } from './hooks/useSpeech'
import { useVoiceInput } from './hooks/useVoiceInput'

export default function App() {
  const [conversationId] = useState(() => uuidv4())
  const [messages, setMessages] = useState([
    {
      id: uuidv4(),
      role: 'assistant',
      content: "Good day, Lokesh. I'm Jarvis — your personal AI assistant. I'm fully operational and ready to assist. What can I do for you?",
      timestamp: new Date()
    }
  ])
  const [isThinking, setIsThinking] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [inputText, setInputText] = useState('')
  const [ttsEnabled, setTtsEnabled] = useState(false)
  const [apiConfigured, setApiConfigured] = useState(true)

  const { sendMessage, wsStatus } = useJarvisWS({
    conversationId,
    onChunk: (chunk) => {
      setMessages(prev => {
        const last = prev[prev.length - 1]
        if (last?.role === 'assistant' && last?.streaming) {
          return [...prev.slice(0, -1), { ...last, content: last.content + chunk }]
        }
        return [...prev, { id: uuidv4(), role: 'assistant', content: chunk, streaming: true, timestamp: new Date() }]
      })
    },
    onDone: (fullMsg) => {
      setIsThinking(false)
      setMessages(prev => {
        const last = prev[prev.length - 1]
        if (last?.streaming) {
          return [...prev.slice(0, -1), { ...last, streaming: false }]
        }
        return prev
      })
    },
    onError: (err) => {
      setIsThinking(false)
      if (err.includes('not configured')) setApiConfigured(false)
      setMessages(prev => [...prev, {
        id: uuidv4(), role: 'error', content: err, timestamp: new Date()
      }])
    }
  })

  const { speak, isSpeaking, stopSpeaking } = useSpeech()
  const { isListening, startListening, stopListening, transcript } = useVoiceInput({
    onTranscript: (text) => {
      setInputText(text)
    }
  })

  const handleSend = useCallback((text) => {
    const msg = text.trim()
    if (!msg) return
    setInputText('')
    setMessages(prev => [...prev, { id: uuidv4(), role: 'user', content: msg, timestamp: new Date() }])
    setIsThinking(true)
    sendMessage(msg)
  }, [sendMessage])

  // Auto-TTS last assistant message
  useEffect(() => {
    if (!ttsEnabled) return
    const last = messages[messages.length - 1]
    if (last?.role === 'assistant' && !last?.streaming) {
      speak(last.content)
    }
  }, [messages, ttsEnabled])

  const clearChat = () => {
    setMessages([{
      id: uuidv4(),
      role: 'assistant',
      content: "Conversation cleared. Ready for new instructions, Lokesh.",
      timestamp: new Date()
    }])
  }

  return (
    <div style={{ display:'flex', height:'100vh', width:'100vw', overflow:'hidden', background:'var(--bg)', position:'relative' }}>
      {/* Background grid */}
      <div style={{
        position:'absolute', inset:0, zIndex:0,
        backgroundImage: `
          linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        pointerEvents: 'none'
      }} />

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onClear={clearChat}
        ttsEnabled={ttsEnabled}
        setTtsEnabled={setTtsEnabled}
        isSpeaking={isSpeaking}
        onStopSpeaking={stopSpeaking}
      />

      {/* Main layout */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', position:'relative', zIndex:1, overflow:'hidden' }}>
        {/* Top bar */}
        <header style={{
          display:'flex', alignItems:'center', gap:'1rem',
          padding:'0.75rem 1.25rem',
          borderBottom:'1px solid var(--border)',
          background:'rgba(8,12,24,0.85)',
          backdropFilter:'blur(12px)',
          flexShrink:0
        }}>
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{ background:'none', border:'none', color:'var(--text-muted)', padding:'0.25rem', borderRadius:'var(--radius)', lineHeight:0 }}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          <JarvisOrb size={36} isThinking={isThinking} isListening={isListening} />

          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.25rem', fontWeight:700, letterSpacing:'0.08em', color:'var(--accent)', lineHeight:1 }}>
              J.A.R.V.I.S
            </div>
            <div style={{ fontSize:'0.7rem', color:'var(--text-faint)', letterSpacing:'0.12em', textTransform:'uppercase' }}>
              Personal AI Assistant
            </div>
          </div>

          <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'0.75rem' }}>
            {!apiConfigured && (
              <span style={{ fontSize:'0.75rem', color:'var(--warning)', background:'rgba(245,158,11,0.1)', padding:'0.25rem 0.6rem', borderRadius:'var(--radius)', border:'1px solid rgba(245,158,11,0.2)' }}>
                ⚠ API Key Required
              </span>
            )}
            <StatusBar wsStatus={wsStatus} />
          </div>
        </header>

        {/* Chat area */}
        <ChatWindow messages={messages} isThinking={isThinking} />

        {/* Input */}
        <InputBar
          value={inputText}
          onChange={setInputText}
          onSend={handleSend}
          isThinking={isThinking}
          isListening={isListening}
          onStartListening={startListening}
          onStopListening={stopListening}
          ttsEnabled={ttsEnabled}
          setTtsEnabled={setTtsEnabled}
        />
      </div>
    </div>
  )
}
