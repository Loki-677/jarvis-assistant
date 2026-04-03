export default function JarvisOrb({ size = 60, isThinking = false, isListening = false }) {
  const s = size
  return (
    <div style={{ position:'relative', width:s, height:s, flexShrink:0 }}>
      {/* Outer ring */}
      {(isThinking || isListening) && (
        <div style={{
          position:'absolute', inset:-4,
          borderRadius:'50%',
          border:`1px solid ${isListening ? 'var(--success)' : 'var(--accent)'}`,
          animation:'pulse-ring 1.2s ease-out infinite',
          opacity:0.6
        }} />
      )}
      <svg width={s} height={s} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Outer circle */}
        <circle cx="32" cy="32" r="30" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1.5" fill="#080c18" opacity={isThinking||isListening ? 1 : 0.85}/>
        {/* Mid ring */}
        <circle cx="32" cy="32" r="20" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1" fill="none" opacity="0.3" strokeDasharray="4 3"/>
        {/* Inner ring */}
        <circle cx="32" cy="32" r="12" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1" fill="none" opacity={isThinking ? 0.8 : 0.4}/>
        {/* Core */}
        <circle cx="32" cy="32" r="6" fill={isListening ? 'var(--success)' : isThinking ? 'var(--accent)' : 'rgba(0,212,255,0.6)'}/>
        {/* Cross lines */}
        <line x1="32" y1="2" x2="32" y2="12" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1.5" opacity="0.6"/>
        <line x1="32" y1="52" x2="32" y2="62" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1.5" opacity="0.6"/>
        <line x1="2" y1="32" x2="12" y2="32" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1.5" opacity="0.6"/>
        <line x1="52" y1="32" x2="62" y2="32" stroke={isListening ? 'var(--success)' : 'var(--accent)'} strokeWidth="1.5" opacity="0.6"/>
      </svg>
    </div>
  )
}
