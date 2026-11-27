import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Nav from '../components/Nav'
import ChatWidget from '../components/ChatWidget'
import { getSession, logout } from '../store'
import { apiGetMyProjects, apiGetMyProposals, apiGetProjects, apiAcceptProposal, apiRejectProposal, apiGetProposalsByProject } from '../api'

export default function Dashboard() {
  const navigate = useNavigate()
  const session = getSession()
  const [tab, setTab] = useState(session?.role === 'client' ? 'meus-projetos' : 'minhas-propostas')
  const [myProjects, setMyProjects] = useState([])
  const [myProposals, setMyProposals] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [accepting, setAccepting] = useState(null)
  const [rejecting, setRejecting] = useState(null)

  const isClient = session?.role === 'client'

  useEffect(() => {
    if (!session) return
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    setError('')
    try {
      // Busca todos os projetos para cross-reference
      const allData = await apiGetProjects({ pageSize: 50 })
      setAllProjects(allData?.items || [])

      if (isClient) {
        const mine = await apiGetMyProjects()
        setMyProjects(Array.isArray(mine) ? mine : (mine?.items || []))
        // Busca propostas de cada projeto dela
        const mineList = Array.isArray(mine) ? mine : (mine?.items || [])
        if (mineList.length > 0) {
          const allProps = []
          for (const proj of mineList) {
            try {
              const props = await apiGetProposalsByProject(proj.id)
              const list = Array.isArray(props) ? props : (props?.items || [])
              allProps.push(...list)
            } catch {}
          }
          setMyProposals(allProps)
        }
      } else {
        const props = await apiGetMyProposals()
        setMyProposals(Array.isArray(props) ? props : (props?.items || []))
      }
    } catch (err) {
      setError('Erro ao carregar dados. Verifique o backend.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAccept(proposalId) {
    if (!confirm('Aceitar esta proposta?')) return
    setAccepting(proposalId)
    try {
      await apiAcceptProposal(proposalId)
      await fetchData()
    } catch (err) {
      alert('Erro ao aceitar: ' + err.message)
    } finally {
      setAccepting(null)
    }
  }

  async function handleReject(proposalId) {
    if (!confirm('Recusar esta proposta?')) return
    setRejecting(proposalId)
    try {
      await apiRejectProposal(proposalId)
      await fetchData()
    } catch (err) {
      alert('Erro ao recusar: ' + err.message)
    } finally {
      setRejecting(null)
    }
  }

  function handleLogout() {
    logout()
    window.location.href = '/'
  }

  if (!session) return null

  // Para empresa: propostas recebidas em projetos dela
  const myProjectIds = new Set(myProjects.map(p => p.id))
  const proposalsForMe = myProposals.filter?.(p => myProjectIds.has(p.projectId)) || []
  const myAcceptedProjectIds = new Set(
    myProposals.filter(p => p.status === 'Accepted').map(p => p.projectId)
  )
  const developerInProgress = allProjects.filter(
    p => p.status === 'InProgress' && myAcceptedProjectIds.has(p.id)
  )

  const inProgress = myProjects.filter(p => p.status === 'InProgress')
  const completed = myProjects.filter(p => p.status === 'Completed')
  const open = myProjects.filter(p => p.status === 'Open')

  const stats = isClient
    ? [
        { label: 'Meus Projetos', value: myProjects.length },
        { label: 'Propostas', value: proposalsForMe.length },
        { label: 'Em Andamento', value: inProgress.length },
      ]
    : [
        { label: 'Propostas', value: myProposals.length },
        { label: 'Em Andamento', value: developerInProgress.length },
        { label: 'Concluídos', value: 0 },
      ]

  const TABS = isClient
    ? [
        { id: 'meus-projetos', label: 'Meus Projetos', count: myProjects.length },
        { id: 'recebidas', label: 'Propostas Recebidas', count: proposalsForMe.length },
        { id: 'andamento', label: 'Em Andamento', count: inProgress.length },
        { id: 'concluidos', label: 'Concluídos', count: completed.length },
      ]
    : [
        { id: 'minhas-propostas', label: 'Minhas Propostas', count: myProposals.length },
        { id: 'andamento', label: 'Em Andamento', count: developerInProgress.length },
        { id: 'concluidos', label: 'Concluídos', count: 0 },
      ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />
      <ChatWidget />

      {/* Header */}
      <div style={{
        background: isClient
          ? 'linear-gradient(135deg, #0e7490 0%, var(--accent) 100%)'
          : 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%)',
        padding: '36px 32px', color: 'white',
      }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <p style={{ fontSize: '0.78rem', opacity: 0.75, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
              {isClient ? '🏢 Painel da Empresa' : '👨‍💻 Painel do Desenvolvedor'}
            </p>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 2 }}>{session.name}</h1>
            <p style={{ opacity: 0.75, fontSize: '0.88rem' }}>{session.email}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 16 }}>
              {stats.map(s => (
                <div key={s.label} style={{
                  background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                  borderRadius: 12, padding: '12px 20px', textAlign: 'center', minWidth: 80,
                }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{s.value}</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
            {isClient && (
              <button onClick={() => navigate('/publicar')} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'white', color: 'var(--accent)',
                border: 'none', padding: '10px 18px', borderRadius: 10,
                cursor: 'pointer', fontSize: '0.88rem', fontWeight: 700,
                boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
              }}>
                + Publicar projeto
              </button>
            )}
            <button onClick={handleLogout} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.15)',
              border: '1.5px solid rgba(255,255,255,0.3)',
              color: 'white', padding: '9px 16px', borderRadius: 10,
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
            }}>
              ⎋ Sair
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '28px 24px 24px' }}>
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '14px 18px', marginBottom: 20, color: '#dc2626', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 4, background: 'white', borderRadius: 12, padding: 4, border: '1px solid var(--gray-200)', marginBottom: 24, boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: '10px 14px', border: 'none', borderRadius: 8, whiteSpace: 'nowrap',
              background: tab === t.id ? (isClient ? 'var(--accent)' : 'var(--primary)') : 'transparent',
              color: tab === t.id ? 'white' : 'var(--gray-500)',
              fontWeight: tab === t.id ? 600 : 500, fontSize: '0.84rem',
              cursor: 'pointer', transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
              {t.label}
              <span style={{
                background: tab === t.id ? 'rgba(255,255,255,0.25)' : 'var(--gray-100)',
                color: tab === t.id ? 'white' : 'var(--gray-500)',
                borderRadius: 20, padding: '1px 7px', fontSize: '0.72rem', fontWeight: 700,
              }}>{t.count}</span>
            </button>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--gray-400)' }}>
            <div style={{ fontSize: '2rem', marginBottom: 10 }}>⏳</div>
            <p>Carregando dados...</p>
          </div>
        )}

        {!loading && isClient && tab === 'meus-projetos' && (
          <EmptyOr items={myProjects} empty={{ icon: '📁', title: 'Nenhum projeto publicado', sub: 'Publique seu primeiro projeto' }}>
            {myProjects.map(p => <ProjCard key={p.id} p={p} onClick={() => navigate(`/projeto/${p.id}`)} />)}
          </EmptyOr>
        )}

        {!loading && isClient && tab === 'recebidas' && (
          <EmptyOr items={proposalsForMe} empty={{ icon: '📨', title: 'Nenhuma proposta recebida', sub: 'Propostas dos devs aparecerão aqui' }}>
            {proposalsForMe.map(prop => {
              const proj = myProjects.find(p => p.id === prop.projectId)
              return (
                <div key={prop.id} className="card" style={{ padding: '20px 24px', marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginBottom: 6 }}>
                        Projeto: <strong style={{ color: 'var(--gray-600)' }}>{proj?.title || '—'}</strong>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 700, fontSize: '0.7rem', flexShrink: 0,
                        }}>
                          {prop.devName?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-800)' }}>{prop.devName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{prop.devEmail}</div>
                        </div>
                        <span className={`badge ${prop.status === 'Accepted' ? 'badge-green' : prop.status === 'Rejected' ? 'badge-purple' : 'badge-yellow'}`}>
                          {prop.status === 'Accepted' ? '✓ Aceita' : prop.status === 'Rejected' ? '✕ Recusada' : '⏳ Pendente'}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', lineHeight: 1.5, marginBottom: 4 }}>{prop.message}</p>
                      {prop.status === 'Pending' && proj?.status === 'Open' && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          onClick={() => handleAccept(prop.id)}
                          disabled={accepting === prop.id || rejecting === prop.id}
                          style={{
                            background: 'var(--success)', color: 'white', border: 'none',
                            padding: '7px 14px', borderRadius: 8, fontSize: '0.82rem',
                            cursor: accepting === prop.id ? 'wait' : 'pointer', fontWeight: 600, marginTop: 10,
                            opacity: accepting === prop.id ? 0.6 : 1,
                          }}
                        >
                          {accepting === prop.id ? '⏳ Aceitando...' : '✓ Aceitar proposta'}
                        </button>
                        <button
                          onClick={() => handleReject(prop.id)}
                          disabled={accepting === prop.id || rejecting === prop.id}
                          style={{
                            background: 'white', color: '#dc2626', border: '1px solid #dc2626',
                            padding: '7px 14px', borderRadius: 8, fontSize: '0.82rem',
                            cursor: accepting === prop.id || rejecting === prop.id ? 'wait' : 'pointer',
                            fontWeight: 600, marginTop: 10,
                            opacity: accepting === prop.id || rejecting === prop.id ? 0.6 : 1,
                          }}
                        >
                          {rejecting === prop.id ? '⏳ Recusando...' : '✕ Recusar proposta'}
                        </button>
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--success)' }}>{prop.value}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 2 }}>⏱ {prop.deadline}</div>
                    </div>
                  </div>
                </div>
              )
            })}
          </EmptyOr>
        )}

        {!loading && isClient && tab === 'andamento' && (
          <EmptyOr items={inProgress} empty={{ icon: '🚧', title: 'Nenhum projeto em andamento', sub: 'Aceite uma proposta para começar' }}>
            {inProgress.map(p => <ProjCard key={p.id} p={p} onClick={() => navigate(`/projeto/${p.id}`)} dev />)}
          </EmptyOr>
        )}

        {!loading && isClient && tab === 'concluidos' && (
          <EmptyOr items={completed} empty={{ icon: '🏁', title: 'Nenhum projeto concluído', sub: 'Projetos finalizados aparecerão aqui' }}>
            {completed.map(p => <ProjCard key={p.id} p={p} onClick={() => navigate(`/projeto/${p.id}`)} dev />)}
          </EmptyOr>
        )}

        {!loading && !isClient && tab === 'minhas-propostas' && (
          <EmptyOr items={myProposals} empty={{ icon: '📨', title: 'Nenhuma proposta enviada', sub: 'Envie propostas para projetos' }}>
            {myProposals.map(prop => {
              const proj = allProjects.find(p => p.id === prop.projectId)
              return (
                <div key={prop.id} className="card" style={{ padding: '20px 24px', marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ marginBottom: 8 }}>
                        <span className={`badge ${prop.status === 'Accepted' ? 'badge-green' : prop.status === 'Rejected' ? 'badge-purple' : 'badge-yellow'}`}>
                          {prop.status === 'Accepted' ? '✓ Aceita' : prop.status === 'Rejected' ? '✕ Recusada' : '⏳ Pendente'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--gray-800)', marginBottom: 4 }}>
                        {proj?.title || prop.projectTitle || 'Projeto'}
                      </h3>
                      <p style={{ fontSize: '0.83rem', color: 'var(--gray-500)', lineHeight: 1.5 }}>{prop.message}</p>
                    </div>
                    <div style={{ textAlign: 'right', marginLeft: 16, flexShrink: 0 }}>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--success)' }}>{prop.value}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 2 }}>⏱ {prop.deadline}</div>
                    </div>
                  </div>
                </div>
              )
            })}
          </EmptyOr>
        )}

        {!loading && !isClient && tab === 'andamento' && (
          <EmptyOr items={developerInProgress} empty={{ icon: '🚧', title: 'Nenhum projeto em andamento', sub: 'Tenha uma proposta aceita para começar' }}>
            {developerInProgress.map(p => <ProjCard key={p.id} p={p} onClick={() => navigate(`/projeto/${p.id}`)} dev />)}
          </EmptyOr>
        )}
      </div>
    </div>
  )
}

function EmptyOr({ items, empty, children }) {
  if (!items || items.length === 0) return (
    <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--gray-400)' }}>
      <div style={{ fontSize: '3rem', marginBottom: 12 }}>{empty.icon}</div>
      <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 4, color: 'var(--gray-500)' }}>{empty.title}</p>
      <p style={{ fontSize: '0.85rem' }}>{empty.sub}</p>
    </div>
  )
  return <div>{children}</div>
}

function ProjCard({ p, onClick, dev }) {
  const statusMap = {
    Open: ['Aberto', 'badge-green'],
    InProgress: ['Em andamento', 'badge-yellow'],
    Completed: ['Concluído', 'badge-purple'],
  }
  const [label, cls] = statusMap[p.status] || ['Aberto', 'badge-green']

  return (
    <div className="card" onClick={onClick} style={{ padding: '20px 24px', marginBottom: 12, cursor: 'pointer' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
            <span className={`badge ${cls}`}>{label}</span>
            {dev && p.acceptedDevName && (
              <span style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>👨‍💻 {p.acceptedDevName}</span>
            )}
          </div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--gray-800)', marginBottom: 4 }}>{p.title}</h3>
          <p style={{ fontSize: '0.83rem', color: 'var(--gray-500)', lineHeight: 1.5 }}>
            {p.description?.slice(0, 100)}...
          </p>
        </div>
        <div style={{ textAlign: 'right', marginLeft: 16, flexShrink: 0 }}>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--success)' }}>
            R$ {Number(p.budget).toLocaleString('pt-BR')}
          </div>
          {p.status === 'Open' && (
            <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 2 }}>📨 {p.proposalCount || 0} propostas</div>
          )}
        </div>
      </div>
    </div>
  )
}
