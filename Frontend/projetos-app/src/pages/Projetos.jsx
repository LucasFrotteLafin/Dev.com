import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Nav from '../components/Nav'
import ChatWidget from '../components/ChatWidget'
import { apiGetProjects } from '../api'

const CATEGORIES = ['Todas', 'E-commerce', 'Web App', 'Landing Page', 'Dashboard', 'Sistema', 'Integração', 'Mobile']
const CATEGORY_ICONS = {
  'Todas': '✦', 'E-commerce': '🛒', 'Web App': '🌐', 'Landing Page': '📄',
  'Dashboard': '📊', 'Sistema': '⚙️', 'Integração': '🔗', 'Mobile': '📱',
}

export default function Projetos() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchProjects()
  }, [category, search])

  async function fetchProjects() {
    setLoading(true)
    setError('')
    try {
      const params = { status: 'Open', pageSize: 50 }
      if (category !== 'Todas') params.category = category
      if (search.trim()) params.search = search.trim()
      const data = await apiGetProjects(params)
      setProjects(data?.items || [])
    } catch (err) {
      setError('Erro ao carregar projetos. Verifique se o backend está rodando.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />
      <ChatWidget />

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 50%, var(--accent) 100%)',
        padding: '48px 32px', textAlign: 'center', color: 'white',
      }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.1em', opacity: 0.8, marginBottom: 12, textTransform: 'uppercase' }}>
          Plataforma de Freelancers
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 10, lineHeight: 1.2 }}>
          Encontre o projeto ideal para você
        </h1>
        <p style={{ opacity: 0.85, fontSize: '1rem', marginBottom: 28, maxWidth: 500, margin: '0 auto 28px' }}>
          {projects.length} projetos em aberto esperando pelo seu talento
        </p>
        <div style={{ maxWidth: 520, margin: '0 auto', position: 'relative', display: 'flex', alignItems: 'center' }}>
          <span style={{ position: 'absolute', left: 16, fontSize: '1rem', opacity: 0.6 }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por título, tecnologia..."
            style={{
              width: '100%', padding: '14px 20px 14px 44px',
              borderRadius: 12, border: 'none', fontSize: '0.95rem',
              outline: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', color: 'var(--gray-800)',
            }}
          />
        </div>
      </div>

      {/* Filtros */}
      <div style={{
        background: 'white', borderBottom: '1px solid var(--gray-200)',
        padding: '0 32px', display: 'flex', gap: 4,
        overflowX: 'auto', scrollbarWidth: 'none', justifyContent: 'center',
      }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)} style={{
            padding: '14px 16px', border: 'none',
            borderBottom: category === cat ? '2px solid var(--primary)' : '2px solid transparent',
            background: 'transparent',
            color: category === cat ? 'var(--primary)' : 'var(--gray-500)',
            fontWeight: category === cat ? 600 : 500,
            fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap',
            transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span>{CATEGORY_ICONS[cat]}</span>{cat}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '28px 24px' }}>
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '14px 18px', marginBottom: 20, color: '#dc2626', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: '0.88rem', color: 'var(--gray-500)', fontWeight: 500 }}>
            {loading ? 'Carregando...' : `${projects.length} projeto(s) encontrado(s)`}
          </span>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--gray-400)' }}>
            <div style={{ fontSize: '2rem', marginBottom: 10 }}>⏳</div>
            <p>Carregando projetos...</p>
          </div>
        )}

        {!loading && projects.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--gray-400)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
            <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4 }}>Nenhum projeto encontrado</p>
            <p style={{ fontSize: '0.88rem' }}>Tente outros termos ou categorias</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {projects.map(p => (
            <div
              key={p.id}
              className="card"
              onClick={() => navigate(`/projeto/${p.id}`)}
              style={{ padding: '20px 24px', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span className="badge badge-green">Aberto</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--gray-400)', fontWeight: 500 }}>
                      {CATEGORY_ICONS[p.category]} {p.category}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gray-900)', marginBottom: 6, lineHeight: 1.4 }}>
                    {p.title}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', lineHeight: 1.6, marginBottom: 12 }}>
                    {p.description?.length > 120 ? p.description.slice(0, 120) + '...' : p.description}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {p.tags?.map(t => <span key={t} className="tag">{t}</span>)}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 120 }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)', marginBottom: 4 }}>
                    R$ {Number(p.budget).toLocaleString('pt-BR')}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginBottom: 2 }}>⏱ {p.deadline}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>📨 {p.proposalCount || 0} propostas</div>
                </div>
              </div>
              <div style={{
                marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--gray-100)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize: '0.65rem', fontWeight: 700,
                  }}>
                    {p.ownerName?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                  </div>
                  <span style={{ fontSize: '0.82rem', color: 'var(--gray-600)', fontWeight: 500 }}>{p.ownerName}</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                  {new Date(p.createdAt).toLocaleDateString('pt-BR')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
