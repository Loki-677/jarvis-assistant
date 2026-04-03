import { useEffect, useRef, useState, useCallback } from 'react'

export function useJarvisWS({ conversationId, onChunk, onDone, onError }) {
  const ws = useRef(null)
  const [wsStatus, setWsStatus] = useState('connecting')
  const WS_URL = (import.meta.env.VITE_WS_URL || 'ws://localhost:8000') + '/ws/chat'
  const reconnectTimer = useRef(null)

  useEffect(() => {
    const connect = () => {
      try {
        ws.current = new WebSocket(WS_URL)
        ws.current.onopen = () => setWsStatus('connected')
        ws.current.onclose = () => {
          setWsStatus('disconnected')
          reconnectTimer.current = setTimeout(connect, 3000)
        }
        ws.current.onerror = () => setWsStatus('disconnected')
        ws.current.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data)
            if (data.error) { onError(data.error); return }
            if (data.chunk) onChunk(data.chunk)
            if (data.done) onDone()
          } catch {}
        }
      } catch {
        setWsStatus('disconnected')
        reconnectTimer.current = setTimeout(connect, 3000)
      }
    }
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      ws.current?.close()
    }
  }, [])

  const sendMessage = useCallback((message) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ message, conversation_id: conversationId }))
    } else {
      onError('WebSocket not connected. Please wait a moment and try again.')
    }
  }, [conversationId])

  return { sendMessage, wsStatus }
}
