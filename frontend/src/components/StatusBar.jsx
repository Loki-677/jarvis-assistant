export default function StatusBar({ wsStatus }) {
  const colors = { connected:'var(--success)', connecting:'var(--warning)', disconnected:'var(--error)' }
  const labels = { connected:'Online', connecting:'Connecting...', disconnected:'Offline' }
  const color = colors[wsStatus] || colors.disconnected
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
      <div style={{
        width:7, height:7, borderRadius:'50%', background:color,
        boxShadow: wsStatus==='connected' ? `0 0 6px ${color}` : 'none'
      }} />
      <span style={{ fontSize:'0.7rem', color:'var(--text-faint)', letterSpacing:'0.08em' }}>
        {labels[wsStatus] || 'Offline'}
      </span>
    </div>
  )
}
