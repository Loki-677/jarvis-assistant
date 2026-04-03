import { useRef, useEffect } from 'react'

export default function InputBar({
  value, onChange, onSend, isThinking,
  isListening, onStartListening, onStopListening,
  ttsEnabled, setTtsEnabled
}) {
  const textareaRef = useRef(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'
    }
  }, [value])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend(value)
    }
  }

  const btnBase = {
    display:'flex', alignItems:'center', justifyContent:'center',
    width:38, height:38, borderRadius:'var(--radius)',
    border:'1px solid var(--border)', background:'transparent',
    color:'var(--text-muted)', transition:'all var(--transition)',
    flexShrink:0, padding:0
  }

  return (
    <div style={{
      padding:'0.75rem 1rem 1rem',
      borderTop:'1px solid var(--border)',
      background:'rgba(8,12,24,0.9)',
      backdropFilter:'blur(12px)',
      flexShrink:0
    }}>
      <div style={{
        display:'flex', gap:'0.5rem', alignItems:'flex-end',
        background:'var(--surface)',
        border:`1px solid ${isListening ? 'var(--success)' : 'var(--border)'}`,
        borderRadius:'var(--radius-lg)',
        padding:'0.5rem 0.5rem 0.5rem 1rem',
        transition:'border-color var(--transition)',
        boxShadow: isListening ? '0 0 16px rgba(16,217,160,0.15)' : 'none'
      }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? '🎤 Listening...' : 'Ask Jarvis anything... (Enter to send, Shift+Enter for newline)'}
          rows={1}
          disabled={isThinking}
          style={{
            flex:1, resize:'none', background:'transparent', border:'none', outline:'none',
            color:'var(--text)', fontSize:'0.9rem', lineHeight:1.6,
            placeholder: 'color: var(--text-faint)',
            minHeight:'38px', maxHeight:'160px', alignSelf:'center'
          }}
        />

        <div style={{ display:'flex', gap:'0.375rem', alignItems:'center', flexShrink:0 }}>
          {/* Voice input */}
          <button
            onClick={isListening ? onStopListening : onStartListening}
            style={{
              ...btnBase,
              borderColor: isListening ? 'var(--success)' : 'var(--border)',
              color: isListening ? 'var(--success)' : 'var(--text-muted)',
              background: isListening ? 'rgba(16,217,160,0.1)' : 'transparent',
              boxShadow: isListening ? '0 0 10px rgba(16,217,160,0.2)' : 'none'
            }}
            title={isListening ? 'Stop listening' : 'Voice input'}
          >
            {isListening ? (
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="1"/>
              </svg>
            ) : (
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8" y1="23" x2="16" y2="23"/>
              </svg>
            )}
          </button>

          {/* TTS toggle */}
          <button
            onClick={() => setTtsEnabled(v => !v)}
            style={{
              ...btnBase,
              borderColor: ttsEnabled ? 'var(--accent)' : 'var(--border)',
              color: ttsEnabled ? 'var(--accent)' : 'var(--text-faint)',
              background: ttsEnabled ? 'var(--accent-dim)' : 'transparent'
            }}
            title={ttsEnabled ? 'Disable voice response' : 'Enable voice response'}
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              {ttsEnabled
                ? <><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></>
                : <line x1="23" y1="9" x2="17" y2="15"/>
              }
            </svg>
          </button>

          {/* Send */}
          <button
            onClick={() => onSend(value)}
            disabled={isThinking || !value.trim()}
            style={{
              ...btnBase,
              background: (!isThinking && value.trim()) ? 'var(--accent)' : 'var(--surface-3)',
              borderColor: (!isThinking && value.trim()) ? 'var(--accent)' : 'var(--border)',
              color: (!isThinking && value.trim()) ? '#080c18' : 'var(--text-faint)',
              width:40, height:38,
              boxShadow: (!isThinking && value.trim()) ? '0 0 12px rgba(0,212,255,0.3)' : 'none'
            }}
            title="Send message"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>

      <p style={{ fontSize:'0.65rem', color:'var(--text-faint)', textAlign:'center', marginTop:'0.4rem', letterSpacing:'0.04em' }}>
        Jarvis v1.0 · Powered by GPT-4o · Press Enter to send
      </p>
    </div>
  )
}
