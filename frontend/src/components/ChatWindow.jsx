import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import JarvisOrb from './JarvisOrb'

function Message({ msg }) {
  const isUser = msg.role === 'user'
  const isError = msg.role === 'error'
  const time = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : ''

  return (
    <div className="fade-slide-up" style={{
      display:'flex', flexDirection:'column',
      alignItems: isUser ? 'flex-end' : 'flex-start',
      marginBottom:'1.25rem',
      padding:'0 0.5rem'
    }}>
      {/* Label */}
      <div style={{
        display:'flex', alignItems:'center', gap:'0.4rem', marginBottom:'0.35rem',
        flexDirection: isUser ? 'row-reverse' : 'row'
      }}>
        {!isUser && <JarvisOrb size={22} />}
        <span style={{
          fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase',
          color: isUser ? 'var(--text-faint)' : 'var(--accent)',
          fontFamily:'var(--font-display)', fontWeight:600
        }}>
          {isUser ? 'You' : 'Jarvis'}
        </span>
        <span style={{ fontSize:'0.65rem', color:'var(--text-faint)' }}>{time}</span>
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth:'78%',
        background: isError ? 'rgba(255,75,110,0.08)' : isUser
          ? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(0,212,255,0.08))'
          : 'var(--surface)',
        border: `1px solid ${isError ? 'rgba(255,75,110,0.25)' : isUser ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
        borderRadius: isUser ? '1rem 0.25rem 1rem 1rem' : '0.25rem 1rem 1rem 1rem',
        padding:'0.75rem 1rem',
        color: isError ? 'var(--error)' : 'var(--text)',
        fontSize:'0.9rem',
        lineHeight:1.65,
        position:'relative'
      }}>
        {isUser ? (
          <p style={{ margin:0, lineHeight:1.65 }}>{msg.content}</p>
        ) : (
          <div className="markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={vscDarkPlus}
                      language={match[1]}
                      PreTag="div"
                      customStyle={{ margin:'0.5rem 0', borderRadius:'0.4rem', fontSize:'0.82rem' }}
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>{children}</code>
                  )
                }
              }}
            >
              {msg.content}
            </ReactMarkdown>
            {msg.streaming && (
              <span style={{ display:'inline-block', width:'2px', height:'1em', background:'var(--accent)', marginLeft:'2px', animation:'blink 0.7s ease infinite', verticalAlign:'middle' }} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ThinkingIndicator() {
  return (
    <div className="fade-in" style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0 1rem', marginBottom:'1rem' }}>
      <JarvisOrb size={22} isThinking />
      <div style={{ display:'flex', gap:'5px', alignItems:'center' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            width:5, height:5, borderRadius:'50%', background:'var(--accent)',
            animation:`blink 1.2s ease ${i*0.25}s infinite`
          }} />
        ))}
        <span style={{ fontSize:'0.75rem', color:'var(--text-faint)', marginLeft:'0.25rem', letterSpacing:'0.06em' }}>
          Processing...
        </span>
      </div>
    </div>
  )
}

export default function ChatWindow({ messages, isThinking }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [messages, isThinking])

  return (
    <div style={{
      flex:1,
      overflowY:'auto',
      padding:'1.5rem 1rem 0.5rem',
      display:'flex',
      flexDirection:'column'
    }}>
      {messages.map(msg => <Message key={msg.id} msg={msg} />)}
      {isThinking && <ThinkingIndicator />}
      <div ref={bottomRef} />
    </div>
  )
}
