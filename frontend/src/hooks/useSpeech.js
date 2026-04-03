import { useRef, useState } from 'react'

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)

  const speak = (text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    // Strip markdown for clean speech
    const plain = text
      .replace(/```[\s\S]*?```/g, 'code block.')
      .replace(/`[^`]+`/g, '')
      .replace(/[#*_~>\-]/g, '')
      .replace(/\n+/g, ' ')
      .trim()
      .slice(0, 600)
    const u = new SpeechSynthesisUtterance(plain)
    u.rate = 1.05; u.pitch = 0.88; u.volume = 1
    // Prefer a deeper voice if available
    const voices = window.speechSynthesis.getVoices()
    const preferred = voices.find(v => v.name.toLowerCase().includes('daniel') || v.name.toLowerCase().includes('alex') || v.name.toLowerCase().includes('english'))
    if (preferred) u.voice = preferred
    u.onstart = () => setIsSpeaking(true)
    u.onend = () => setIsSpeaking(false)
    u.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(u)
  }

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
  }

  return { speak, isSpeaking, stopSpeaking }
}
