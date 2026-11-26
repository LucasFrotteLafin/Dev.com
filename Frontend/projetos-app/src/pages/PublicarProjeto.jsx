import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Nav from '../components/Nav'
import { getSession } from '../store'
import { apiCreateProject } from '../api'

const CATEGORIES = ['E-commerce', 'Web App', 'Landing Page', 'Dashboard', 'Sistema', 'Integração', 'Mobile']

export default function PublicarProjeto() {
  const navigate = useNavigate()
  const session = getSession()
  const [form, setForm] = useState({ title: '', description: '', budget: '', deadline: '', category: '', tagInput: '', tags: [] })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (!session || session.role !== 'client') {
    navigate('/')
    return null
  }

  function set(field, value) { setForm(f => ({ ...f, [field]: value })); setError('') }

  function addTag(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const tag = form.tagInput.trim().replace(',', '')
      if (tag && !form.tags.includes(tag)) {
        setForm(f => ({ ...f, tags: [...f.tags, tag], tagInput: '' }))
      }
    }
  }

  function removeTag(tag) { setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) })) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return setError('Informe o título do projeto.')
    if (!form.description.trim()) return setError('Informe a descrição.')
    if (!form.budget.trim()) return setError('Informe o orçamento.')
    if (!form.deadline.trim()) return setError('Informe o prazo.')
    if (!form.category) return setError('Selecione uma categoria.')

    try {
      await apiCreateProject({
        title: form.title.trim(),
        description: form.description.trim(),
        budget: form.budget.trim(),
        deadline: form.deadline.trim(),
        category: form.category,
        tags: form.tags,
      })
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Erro ao publicar projeto.')
    }
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid var(--gray-200)', borderRadius: 10,
    fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit',
    transition: 'border-color 0.15s', color: 'var(--gray-800)',
  }

  if (success) return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />
      <div style={{ maxWidth: 500, margin: '80px auto', textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: '4rem', marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 8 }}>Projeto publicado!</h2>
        <p style={{ color: 'var(--gray-500)', marginBottom: 28 }}>Seu projeto já está visível para os desenvolvedores.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn btn-purple" onClick={() => navigate('/dashboard')}>Ver no Dashboard</button>
          <button className="btn btn-outline" onClick={() => { setSuccess(false); setForm({ title: '', description: '', budget: '', deadline: '', category: '', tagInput: '', tags: [] }) }}>Publicar outro</button>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Nav />

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ marginBottom: 28 }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 500, marginBottom: 12 }}>
            ← Voltar
          </button>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 4 }}>Publicar projeto</h1>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>Preencha os detalhes e receba propostas de desenvolvedores.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', padding: '28px', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Título */}
            <Field label="Título do projeto">
              <input type="text" placeholder="Ex: E-commerce para loja de roupas" value={form.title} onChange={e => set('title', e.target.value)} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'} />
            </Field>

            {/* Descrição */}
            <Field label="Descrição">
              <textarea placeholder="Descreva o que precisa ser feito, funcionalidades esperadas..." value={form.description} onChange={e => set('description', e.target.value)}
                style={{ ...inputStyle, minHeight: 110, resize: 'vertical', lineHeight: 1.6 }}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'} />
            </Field>

            {/* Orçamento + Prazo */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Orçamento estimado">
                <input type="text" placeholder="Ex: R$ 3.000" value={form.budget} onChange={e => set('budget', e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'} />
              </Field>
              <Field label="Prazo">
                <input type="text" placeholder="Ex: 30 dias" value={form.deadline} onChange={e => set('deadline', e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'} onBlur={e => e.target.style.borderColor = 'var(--gray-200)'} />
              </Field>
            </div>

            {/* Categoria */}
            <Field label="Categoria">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {CATEGORIES.map(cat => (
                  <button key={cat} type="button" onClick={() => set('category', cat)} style={{
                    padding: '7px 14px', borderRadius: 8, fontSize: '0.83rem', cursor: 'pointer', fontWeight: 500,
                    border: `1.5px solid ${form.category === cat ? 'var(--primary)' : 'var(--gray-200)'}`,
                    background: form.category === cat ? 'var(--primary-bg)' : 'white',
                    color: form.category === cat ? 'var(--primary)' : 'var(--gray-600)',
                    transition: 'all 0.15s',
                  }}>{cat}</button>
                ))}
              </div>
            </Field>

            {/* Tags */}
            <Field label="Tecnologias desejadas" hint="Pressione Enter para adicionar">
              <div style={{ border: '1.5px solid var(--gray-200)', borderRadius: 10, padding: '8px 12px', background: 'white', cursor: 'text' }}
                onClick={e => e.currentTarget.querySelector('input').focus()}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: form.tags.length ? 8 : 0 }}>
                  {form.tags.map(tag => (
                    <span key={tag} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      background: 'var(--primary-bg)', color: 'var(--primary)',
                      padding: '3px 10px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 500,
                    }}>
                      {tag}
                      <span onClick={() => removeTag(tag)} style={{ cursor: 'pointer', fontSize: '0.9rem', lineHeight: 1 }}>×</span>
                    </span>
                  ))}
                </div>
                <input
                  type="text" placeholder="Ex: React, Node.js, Python..." value={form.tagInput}
                  onChange={e => set('tagInput', e.target.value)} onKeyDown={addTag}
                  style={{ border: 'none', outline: 'none', fontSize: '0.9rem', width: '100%', fontFamily: 'inherit', color: 'var(--gray-800)' }}
                />
              </div>
            </Field>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: '0.84rem', color: '#dc2626' }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" className="btn btn-purple" style={{ width: '100%', padding: '13px', fontSize: '0.95rem', borderRadius: 10 }}>
              Publicar projeto →
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
        <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--gray-600)' }}>{label}</label>
        {hint && <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{hint}</span>}
      </div>
      {children}
    </div>
  )
}
