import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSession, getProjects } from '../store'

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Olá! Sou o assistente de IA da Dev.com.\n\nConheço todos os projetos disponíveis na plataforma. Me diga o que procura:\n\n• "Quero projetos de backend em Python"\n• "Busco projetos de frontend com React"\n• "Preciso de projetos mobile com bom orçamento"' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const navigate = useNavigate()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    const allProjects = getProjects().filter(p => p.status === 'open')
    const projectsContext = allProjects.map(p =>
      `ID:${p.id} | ${p.title} | Categoria:${p.category} | Tags:${p.tags?.join(',')} | Budget:${p.budget} | Prazo:${p.deadline}`
    ).join('\n')

    const messageWithContext = `${userMessage}\n\n[PROJETOS DISPONÍVEIS NA PLATAFORMA]\n${projectsContext}`

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageWithContext })
      })

      if (!response.ok) throw new Error(`Erro ${response.status}: ${response.statusText}`)

      const data = await response.json()
      const aiText = data.message || ''

      // Mapa de tecnologias por categoria
      const techMap = {
        backend: ['node.js', 'python', 'java', 'php', 'ruby', 'go', 'c#', '.net', 'django', 'spring', 'laravel', 'express', 'fastapi', 'flask', 'nest.js', 'postgresql', 'mysql', 'mongodb', 'typescript', 'rust'],
        frontend: ['react', 'vue', 'angular', 'html', 'css', 'javascript', 'next.js', 'svelte', 'tailwind', 'bootstrap', 'jquery'],
        mobile: ['react native', 'flutter', 'swift', 'kotlin', 'android', 'ios', 'expo'],
        devops: ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'ci/cd', 'terraform', 'jenkins'],
      }

      const userLower = userMessage.toLowerCase()

      // Detecta tecnologias pedidas explicitamente
      const requestedTechs = []
      Object.values(techMap).flat().forEach(tech => {
        if (userLower.includes(tech)) requestedTechs.push(tech)
      })

      // Detecta categoria pedida (backend, frontend, mobile, etc.)
      let requestedCategory = null
      Object.entries(techMap).forEach(([cat, techs]) => {
        if (userLower.includes(cat) || techs.some(t => userLower.includes(t))) {
          requestedCategory = cat
        }
      })

      // Filtra projetos
      const exactMatches = []   // tem exatamente a tech pedida
      const categoryMatches = [] // mesma categoria mas tech diferente

      allProjects.forEach(p => {
        const projectTags = (p.tags || []).map(t => t.toLowerCase())
        const projectText = `${p.title} ${p.description || ''} ${p.category}`.toLowerCase()

        // Match exato: projeto tem a tecnologia pedida
        const hasExactTech = requestedTechs.length > 0 &&
          requestedTechs.some(t => projectTags.includes(t) || projectText.includes(t))

        if (hasExactTech) {
          exactMatches.push(p)
          return
        }

        // Match de categoria: projeto é da mesma área
        if (requestedCategory) {
          const categoryTechs = techMap[requestedCategory] || []
          const isInCategory = categoryTechs.some(t =>
            projectTags.includes(t) || projectText.includes(t)
          )
          if (isInCategory) categoryMatches.push(p)
        }
      })

      // Monta resultado: exatos primeiro, depois sugestões da mesma categoria
      const exact = exactMatches.slice(0, 3)
      const suggestions = categoryMatches.filter(p => !exact.includes(p)).slice(0, 3)

      // Monta a mensagem de resposta no frontend — não depende da IA formatar
      const techName = requestedTechs.length > 0
        ? requestedTechs.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(', ')
        : requestedCategory
          ? requestedCategory.charAt(0).toUpperCase() + requestedCategory.slice(1)
          : null

      let responseText = ''
      if (exact.length > 0) {
        responseText = `Encontrei ${exact.length} projeto(s) com ${techName}! ✅`
      } else if (suggestions.length > 0 && techName) {
        responseText = `Não temos projetos com ${techName} agora, mas separei ${suggestions.length} projeto(s) da mesma área! 💡`
      } else if (suggestions.length > 0) {
        responseText = `Encontrei ${suggestions.length} projeto(s) que podem te interessar! 🎯`
      } else {
        responseText = `Não encontrei projetos correspondentes no momento. Tente outra tecnologia! 🔍`
      }

      const finalProjects = [
        ...exact.map(p => ({ ...p, _match: 'exact' })),
        ...suggestions.map(p => ({ ...p, _match: 'suggestion' }))
      ]

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: responseText,
        projects: finalProjects,
        hasExact: exact.length > 0,
        hasSuggestions: suggestions.length > 0
      }])
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Erro ao conectar com a IA: ${error.message}`
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {/* Botão Flutuante */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6c63ff 0%, #574fd6 100%)',
            border: 'none',
            boxShadow: '0 4px 12px rgba(108, 99, 255, 0.4)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            zIndex: 1000,
            transition: 'transform 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          🤖
        </button>
      )}

      {/* Painel do Chat */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '380px',
            height: '550px',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #6c63ff 0%, #574fd6 100%)',
              color: 'white',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>🤖 Assistente IA</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Busca inteligente de projetos</div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ✕
            </button>
          </div>

          {/* Mensagens */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              background: '#f9f9f9'
            }}
          >
            {messages.map((msg, idx) => (
              <div key={idx}>
                <div
                  style={{
                    marginBottom: '12px',
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div
                    style={{
                      maxWidth: '75%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      lineHeight: '1.4',
                      background: msg.role === 'user' ? '#6c63ff' : 'white',
                      color: msg.role === 'user' ? 'white' : '#333',
                      boxShadow: msg.role === 'user' ? 'none' : '0 1px 3px rgba(0,0,0,0.1)'
                    }}
                  >
                    {msg.content}
                  </div>
                </div>

                {/* Exibir projetos encontrados */}
                {msg.projects && msg.projects.length > 0 && (
                  <div style={{ marginBottom: '12px', marginLeft: '8px' }}>
                    {msg.hasExact && (
                      <div style={{ fontSize: '0.75rem', color: '#2e7d52', fontWeight: 'bold', marginBottom: '4px' }}>
                        ✅ Projetos com a tecnologia exata:
                      </div>
                    )}
                    {msg.projects.filter(p => p._match === 'exact').map(project => (
                      <div
                        key={project.id}
                        onClick={() => { navigate(`/projeto/${project.id}`); setIsOpen(false) }}
                        style={{
                          background: 'white',
                          border: '2px solid #6c63ff',
                          borderRadius: '8px',
                          padding: '10px 12px',
                          marginBottom: '6px',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f0eeff'}
                        onMouseLeave={e => e.currentTarget.style.background = 'white'}
                      >
                        <div style={{ fontWeight: 'bold', color: '#6c63ff', marginBottom: '3px' }}>{project.title}</div>
                        <div style={{ color: '#666', fontSize: '0.78rem', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span>💰 {project.budget}</span>
                          <span>⏱ {project.deadline}</span>
                        </div>
                        <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {project.tags?.map(t => (
                            <span key={t} style={{ background: '#ede9ff', color: '#6c63ff', padding: '1px 6px', borderRadius: 4, fontSize: '0.72rem' }}>{t}</span>
                          ))}
                        </div>
                      </div>
                    ))}

                    {msg.hasSuggestions && (
                      <div style={{ fontSize: '0.75rem', color: '#996600', fontWeight: 'bold', margin: '8px 0 4px' }}>
                        💡 Sugestões da mesma área:
                      </div>
                    )}
                    {msg.projects.filter(p => p._match === 'suggestion').map(project => (
                      <div
                        key={project.id}
                        onClick={() => { navigate(`/projeto/${project.id}`); setIsOpen(false) }}
                        style={{
                          background: 'white',
                          border: '1px dashed #ccc',
                          borderRadius: '8px',
                          padding: '10px 12px',
                          marginBottom: '6px',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                        }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = '#6c63ff'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = '#ccc'}
                      >
                        <div style={{ fontWeight: 'bold', color: '#444', marginBottom: '3px' }}>{project.title}</div>
                        <div style={{ color: '#666', fontSize: '0.78rem', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span>💰 {project.budget}</span>
                          <span>⏱ {project.deadline}</span>
                        </div>
                        <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {project.tags?.map(t => (
                            <span key={t} style={{ background: '#f5f5f5', color: '#777', padding: '1px 6px', borderRadius: 4, fontSize: '0.72rem' }}>{t}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '12px' }}>
                <div
                  style={{
                    background: 'white',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>💭</span> Pensando...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #e0e0e0',
              background: 'white'
            }}
          >
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Digite sua mensagem..."
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  border: '1px solid #ddd',
                  borderRadius: '20px',
                  fontSize: '0.9rem',
                  outline: 'none',
                  background: loading ? '#f5f5f5' : 'white'
                }}
              />
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  background: loading || !input.trim() ? '#ccc' : '#6c63ff',
                  color: 'white',
                  cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ➤
              </button>
            </div>
            <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '6px', textAlign: 'center' }}>
              Powered by Groq AI • openai/gpt-oss-120b
            </div>
          </div>
        </div>
      )}
    </>
  )
}
