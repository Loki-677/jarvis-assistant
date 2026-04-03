const suggestions = [
  "Write a Python script to rename files in bulk",
  "Explain async/await in JavaScript",
  "Draft a professional email to a recruiter",
  "Help me prepare for a DevOps interview",
  "Create a Terraform module for AWS EC2",
  "What's the difference between Docker and Kubernetes?",
  "Summarize my tasks for today",
  "Help me write a SQL query",
]

export default function Sidebar({ open, onClose, onClear, ttsEnabled, setTtsEnabled, isSpeaking, onStopSpeaking }) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position:'fixed', inset:0, zIndex:10,
            background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)'
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position:'fixed', top:0, left:0, height:'100vh',
        width: open ? '280px' : '0px',
        zIndex:20,
        background:'var(--surface)',
        borderRight:'1px solid var(--border)',
        overflow:'hidden',
        transition:'width 0.28s cubic-bezier(0.16,1,0.3,1)',
        display:'flex', flexDirection:'column'
      }}>
        <div style={{ minWidth:'280px', display:'flex', flexDirection:'column', height:'100%', padding:'1.25rem' }}>
          {/* Header */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
            <span style={{
              fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:700,
              letterSpacing:'0.1em', color:'var(--accent)'
            }}>SETTINGS</span>
            <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-muted)', lineHeight:0, padding:'0.25rem' }}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Controls */}
          <Section title="Audio">
            <Toggle
              label="Voice Responses (TTS)"
              desc="Jarvis speaks replies aloud"
              value={ttsEnabled}
              onChange={() => setTtsEnabled(v => !v)}
            />
            {isSpeaking && (
              <button
                onClick={onStopSpeaking}
                style={{
                  marginTop:'0.5rem', width:'100%', padding:'0.5rem',
                  background:'rgba(255,75,110,0.1)', border:'1px solid rgba(255,75,110,0.3)',
                  borderRadius:'var(--radius)', color:'var(--error)',
                  fontSize:'0.8rem', letterSpacing:'0.05em'
                }}
              >
                ⏹ Stop Speaking
              </button>
            )}
          </Section>

          <Section title="Quick Prompts">
            <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
              {suggestions.map((s, i) => (
                <div key={i} style={{
                  fontSize:'0.78rem', color:'var(--text-muted)',
                  padding:'0.4rem 0.6rem',
                  background:'var(--surface-2)',
                  borderRadius:'var(--radius)',
                  border:'1px solid var(--border)',
                  cursor:'default',
                  lineHeight:1.4
                }}>
                  {s}
                </div>
              ))}
            </div>
          </Section>

          {/* Clear */}
          <div style={{ marginTop:'auto', paddingTop:'1rem' }}>
            <button
              onClick={() => { onClear(); onClose(); }}
              style={{
                width:'100%', padding:'0.6rem',
                background:'rgba(255,75,110,0.06)',
                border:'1px solid rgba(255,75,110,0.2)',
                borderRadius:'var(--radius)',
                color:'var(--error)', fontSize:'0.85rem',
                letterSpacing:'0.05em', fontFamily:'var(--font-display)'
              }}
            >
              🗑 Clear Conversation
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom:'1.5rem' }}>
      <div style={{ fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--text-faint)', marginBottom:'0.65rem', fontFamily:'var(--font-display)' }}>
        {title}
      </div>
      {children}
    </div>
  )
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'0.75rem' }}>
      <div>
        <div style={{ fontSize:'0.85rem', color:'var(--text)' }}>{label}</div>
        {desc && <div style={{ fontSize:'0.72rem', color:'var(--text-faint)' }}>{desc}</div>}
      </div>
      <div
        onClick={onChange}
        style={{
          width:42, height:24, borderRadius:12, cursor:'pointer',
          background: value ? 'var(--accent)' : 'var(--surface-3)',
          border:'1px solid var(--border)',
          position:'relative', flexShrink:0, transition:'background var(--transition)'
        }}
      >
        <div style={{
          position:'absolute', top:3, left: value ? 20 : 3,
          width:16, height:16, borderRadius:'50%',
          background: value ? '#080c18' : 'var(--text-faint)',
          transition:'left var(--transition)'
        }} />
      </div>
    </div>
  )
}
