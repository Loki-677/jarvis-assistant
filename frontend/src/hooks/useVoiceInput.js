import { useState, useRef, useCallback } from 'react'

export function useVoiceInput({ onTranscript }) {
  const [isListening, setIsListening] = useState(false)
  const recognition = useRef(null)

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      alert('Speech recognition is not supported in this browser. Use Chrome or Edge on Mac.')
      return
    }
    recognition.current = new SR()
    recognition.current.continuous = false
    recognition.current.interimResults = true
    recognition.current.lang = 'en-US'
    recognition.current.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('')
      onTranscript(t)
    }
    recognition.current.onend = () => setIsListening(false)
    recognition.current.onerror = () => setIsListening(false)
    recognition.current.start()
    setIsListening(true)
  }, [onTranscript])

  const stopListening = useCallback(() => {
    recognition.current?.stop()
    setIsListening(false)
  }, [])

  return { isListening, startListening, stopListening, transcript: '' }
}
