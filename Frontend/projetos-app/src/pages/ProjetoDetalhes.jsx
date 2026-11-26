import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Nav from '../components/Nav'
import ChatWidget from '../components/ChatWidget'
import { getSession } from '../store'
import { apiGetProjectById, apiGetProposalsByProject, apiAcceptProposal, apiRejectProposal, apiCreateProposal } from '../api'

function statusInfo(s) {
  if (s === 'Open')       return { label: 'Aberto',       cls: 'badge-green'  }
  if (s === 'InProgress') return { label: 'Em andamento', cls: 'badge-yellow' }
  return                         { label: 'Concluído',    cls: 'badge-purple' }
}

export default function ProjetoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()
  const session = getSession()

  const [project, setProject] = useState(null)
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [accepting, setAccepting] = useState(null)
  const [rejecting, setRejecting] = useState(null)

  useEffect(() => { fetchData() }, [id])

  async function fetchData() {
    setLoading(true)
    setError('')
    try {
      const proj = await apiGetProjectById(id)
      setProject(proj)
      try {
        const props = await apiGetProposalsByProject(id)
        setProposals(Array.isArray(props) ? props : (props?.items || []))
      } catch {}
    } catch (err) {
      setError('Projeto não encontrado ou erro ao carregar.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAccept(proposalId) {
    if (!confirm('Aceitar esta proposta? As demais serão recusadas.')) return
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

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />
      <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--gray-400)' }}>
        <div style={{ fontSize: '2rem', marginBottom: 10 }}>⏳</div>
        <p>Carregando projeto...</p>
      </div>
    </div>
  )

  if (error || !project) return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />
      <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--gray-400)' }}>
        <div style={{ fontSize: '3rem', marginBottom: 12 }}>😕</div>
        <p style={{ fontWeight: 600, marginBottom: 8 }}>{error || 'Projeto não encontrado'}</p>
        <button className="btn btn-outline" onClick={() => navigate('/')}>← Voltar</button>
      </div>
    </div>
  )

  const isOwner = session?.id === project.ownerId
  const isDev = session?.role === 'dev'
  const isClient = session?.role === 'client'
  const alreadySent = isDev && proposals.some(p => p.devEmail === session.email)
  const { label, cls } = statusInfo(project.status)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />
      <ChatWidget />

      {showModal && (
        <ProposalModal
          project={project}
          onClose={() => setShowModal(false)}
          onSent={() => { setShowModal(false); fetchData() }}
        />
      )}

      {/* Breadcrumb */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--gray-200)', padding: '12px 32px' }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 500 }}>
          ← Voltar para projetos
        </button>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 24px', display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* MAIN */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', padding: '28px', marginBottom: 16, boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <span className={`badge ${cls}`}>{label}</span>
              <span className="tag">{project.category}</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 10, lineHeight: 1.3 }}>
              {project.title}
            </h1>
            <div style={{ display: 'flex', gap: 20, fontSize: '0.83rem', color: 'var(--gray-500)', flexWrap: 'wrap' }}>
              <span>👤 {project.ownerName}</span>
              <span>🕐 {new Date(project.createdAt).toLocaleDateString('pt-BR')}</span>
              <span>📨 {project.proposalCount || 0} proposta(s)</span>
            </div>
          </div>

          <Section title="Descrição do projeto">
            <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', lineHeight: 1.75 }}>{project.description}</p>
          </Section>

          <Section title="Tecnologias desejadas">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {project.tags?.map(t => <span key={t} className="tag" style={{ fontSize: '0.82rem', padding: '5px 12px' }}>{t}</span>)}
            </div>
          </Section>

          {(isOwner || (isDev && alreadySent)) && proposals.length > 0 && (
            <Section title={`Propostas recebidas (${proposals.length})`}>
              {proposals.map(p => (
                <div key={p.id} style={{ display: 'flex', gap: 14, padding: '16px 0', borderBottom: '1px solid var(--gray-100)', alignItems: 'flex-start' }}>
                  <div style={{
                    width: 40, height: 40, flexShrink: 0,
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 700, fontSize: '0.78rem',
                  }}>
                    {p.devName?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-800)' }}>{p.devName}</span>
                      {p.status === 'Accepted' && <span className="badge badge-green">✓ Aceita</span>}
                      {p.status === 'Rejected' && <span className="badge" style={{ background: 'var(--gray-100)', color: 'var(--gray-400)' }}>Recusada</span>}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--gray-500)', lineHeight: 1.5, marginBottom: 8 }}>{p.message}</p>
                    {isOwner && project.status === 'Open' && p.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={() => handleAccept(p.id)} disabled={accepting === p.id || rejecting === p.id} style={{
                        background: 'var(--success)', color: 'white', border: 'none',
                        padding: '6px 14px', borderRadius: 6, fontSize: '0.8rem',
                        cursor: accepting === p.id ? 'wait' : 'pointer', fontWeight: 600,
                        opacity: accepting === p.id ? 0.6 : 1,
                      }}>
                        {accepting === p.id ? '⏳ Aceitando...' : '✓ Aceitar proposta'}
                      </button>
                      <button onClick={() => handleReject(p.id)} disabled={accepting === p.id || rejecting === p.id} style={{
                        background: 'white', color: '#dc2626', border: '1px solid #dc2626',
                        padding: '6px 14px', borderRadius: 6, fontSize: '0.8rem',
                        cursor: accepting === p.id || rejecting === p.id ? 'wait' : 'pointer', fontWeight: 600,
                        opacity: accepting === p.id || rejecting === p.id ? 0.6 : 1,
                      }}>
                        {rejecting === p.id ? '⏳ Recusando...' : '✕ Recusar proposta'}
                      </button>
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: '0.95rem' }}>{p.value}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 2 }}>⏱ {p.deadline}</div>
                  </div>
                </div>
              ))}
            </Section>
          )}
        </div>

        {/* SIDEBAR */}
        <div style={{ width: 280, flexShrink: 0 }}>
          <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', padding: '20px', marginBottom: 16, boxShadow: 'var(--shadow)' }}>
            <h3 style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Informações</h3>
            {[
              { label: 'Orçamento', value: `R$ ${Number(project.budget).toLocaleString('pt-BR')}`, color: 'var(--success)' },
              { label: 'Prazo', value: project.deadline },
              { label: 'Categoria', value: project.category },
              { label: 'Propostas', value: project.proposalCount || 0 },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-100)', fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--gray-500)' }}>{label}</span>
                <span style={{ fontWeight: 600, color: color || 'var(--gray-800)' }}>{value}</span>
              </div>
            ))}
          </div>

          <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', padding: '20px', marginBottom: 16, boxShadow: 'var(--shadow)' }}>
            <h3 style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Cliente</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: '0.78rem', flexShrink: 0,
              }}>
                {project.ownerName?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--gray-800)' }}>{project.ownerName}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!session && (
              <button className="btn btn-purple" style={{ width: '100%', padding: '13px' }} onClick={() => navigate('/login')}>
                Entrar para enviar proposta
              </button>
            )}
            {isDev && project.status === 'Open' && !alreadySent && (
              <button className="btn btn-purple" style={{ width: '100%', padding: '13px' }} onClick={() => setShowModal(true)}>
                Enviar proposta
              </button>
            )}
            {isDev && alreadySent && (
              <button className="btn" style={{ width: '100%', padding: '13px', background: 'var(--gray-100)', color: 'var(--gray-400)', cursor: 'not-allowed' }} disabled>
                Proposta já enviada
              </button>
            )}
            {isDev && project.status !== 'Open' && (
              <button className="btn" style={{ width: '100%', padding: '13px', background: 'var(--gray-100)', color: 'var(--gray-400)', cursor: 'not-allowed' }} disabled>
                Projeto encerrado
              </button>
            )}
            {isOwner && (
              <button className="btn" style={{ width: '100%', padding: '13px', background: 'var(--gray-100)', color: 'var(--gray-400)', cursor: 'not-allowed' }} disabled>
                Seu projeto
              </button>
            )}
            <button className="btn btn-outline" style={{ width: '100%', padding: '12px' }} onClick={() => navigate('/')}>
              Ver mais projetos
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', padding: '22px 28px', marginBottom: 16, boxShadow: 'var(--shadow)' }}>
      <h2 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--gray-700)', marginBottom: 14 }}>{title}</h2>
      {children}
    </div>
  )
}

function ProposalModal({ project, onClose, onSent }) {
  const session = getSession()
  const [form, setForm] = useState({ value: '', deadline: '', message: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.value.trim() || !form.deadline.trim() || !form.message.trim()) {
      setError('Preencha todos os campos.')
      return
    }
    setSending(true)
    try {
      await apiCreateProposal(project.id, {
        value: form.value.trim(),
        deadline: form.deadline.trim(),
        message: form.message.trim(),
      })
      onSent()
    } catch (err) {
      setError(err.message || 'Erro ao enviar proposta.')
    } finally {
      setSending(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid var(--gray-200)', borderRadius: 10,
    fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'white', borderRadius: 16, padding: '32px', width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--gray-900)' }}>Enviar proposta</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--gray-400)' }}>✕</button>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', marginBottom: 20 }}>
          <strong>{project.title}</strong>
        </p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 6 }}>Valor</label>
              <input placeholder="Ex: R$ 2.500" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'} />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 6 }}>Prazo</label>
              <input placeholder="Ex: 20 dias" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'} />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 6 }}>Mensagem</label>
            <textarea
              placeholder="Descreva sua experiência e por que é a pessoa certa para este projeto..."
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              style={{ ...inputStyle, minHeight: 100, resize: 'vertical', lineHeight: 1.6 }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
            />
          </div>
          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: '0.84rem', color: '#dc2626' }}>
              ⚠️ {error}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn btn-outline" style={{ flex: 1, padding: '12px' }} onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-purple" style={{ flex: 1, padding: '12px' }} disabled={sending}>
              {sending ? '⏳ Enviando...' : 'Enviar proposta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
