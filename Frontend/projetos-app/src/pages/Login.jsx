import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiLogin, apiRegister } from '../api'

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'dev' })
  const [error, setError] = useState('')

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const email = form.email.trim()
    const emailPattern = /^[a-z0-9]+@[a-z0-9]+(?:\.[a-z0-9]+)+$/
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/

    if (mode === 'login' && (!email || !form.password.trim())) {
      setError('Preencha e-mail e senha.')
      return
    }
    if (mode === 'register' && (!form.name.trim() || !email || !form.password.trim() || !form.confirmPassword)) {
      setError('Preencha todos os campos.')
      return
    }
    if (!emailPattern.test(email)) {
      setError('Use apenas letras minúsculas e números, com um único @ e pontos separando o domínio, como usuario@dominio.com.br.')
      return
    }

    if (mode === 'login') {
      try {
        const data = await apiLogin({ email, password: form.password })
        localStorage.setItem('dvc_session', JSON.stringify({
          name: data.user.name,
          email: data.user.email,
          role: data.user.role.toLowerCase(),
          token: data.token,
          id: data.user.id,
        }))
        navigate('/')
      } catch (err) {
        setError(err.message || 'E-mail ou senha incorretos.')
      }
    } else {
      if (!passwordPattern.test(form.password)) {
        setError('A senha deve ter pelo menos 8 caracteres e incluir uma letra maiúscula, uma letra minúscula, um número e um caractere especial (@$!%*?&#).')
        return
      }
      if (form.password !== form.confirmPassword) {
        setError('As senhas não coincidem.')
        return
      }
      try {
        const roleMap = { dev: 'Dev', client: 'Client' }
        await apiRegister({
          name: form.name.trim(),
          email,
          password: form.password,
          role: roleMap[form.role],
        })
        // Após registrar, faz login automaticamente
        const data = await apiLogin({ email, password: form.password })
        localStorage.setItem('dvc_session', JSON.stringify({
          name: data.user.name,
          email: data.user.email,
          role: data.user.role.toLowerCase(),
          token: data.token,
          id: data.user.id,
        }))
        navigate('/')
      } catch (err) {
        setError(err.message || 'Erro ao criar conta.')
      }
    }
  }

  function switchMode(m) {
    setMode(m)
    setError('')
    setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'dev' })
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid var(--gray-200)', borderRadius: 10,
    fontSize: '0.9rem', outline: 'none',
    transition: 'border-color 0.15s', fontFamily: 'inherit',
    color: 'var(--gray-800)',
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 50%, var(--accent) 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        background: 'white', borderRadius: 20, padding: '40px 36px',
        width: '100%', maxWidth: 420,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        transition: 'all 0.3s',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 46, height: 46, margin: '0 auto 10px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            borderRadius: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 900, fontSize: '1.3rem',
            boxShadow: '0 4px 16px rgba(124,58,237,0.4)',
          }}>D</div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 4 }}>
            Dev<span style={{ color: 'var(--primary)' }}>.com</span>
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--gray-400)' }}>
            {mode === 'login' ? 'Acesse sua conta' : 'Crie sua conta gratuitamente'}
          </p>
        </div>

        <form noValidate onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Nome — só no registro */}
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 6 }}>
                Nome completo
              </label>
              <input
                type="text"
                placeholder="Ex: Maria Silva"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 6 }}>
              E-mail
            </label>
            <input
              type="email"
              placeholder="usuario@dominio.com.br"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 6, lineHeight: 1.4 }}>
              Apenas letras minúsculas e números; use um @ e pontos para separar o domínio.
            </p>
          </div>

          {/* Senha */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)' }}>
                Senha
              </label>
              {mode === 'login' && (
                <span
                  onClick={() => {}}
                  style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Esqueceu a senha?
                </span>
              )}
            </div>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
            />
            {mode === 'register' && (
              <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 6, lineHeight: 1.4 }}>
                Use pelo menos 8 caracteres, com uma letra maiúscula, uma minúscula, um número e um caractere especial (@$!%*?&amp;#).
              </p>
            )}
          </div>

          {/* Confirmar senha — só no registro */}
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 6 }}>
                Confirmar senha
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={e => set('confirmPassword', e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
              />
            </div>
          )}

          {/* Tipo de conta — só no registro */}
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 8 }}>
                Tipo de conta
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { value: 'dev', label: '👨‍💻 Desenvolvedor', sub: 'Busco projetos' },
                  { value: 'client', label: '🏢 Empresa', sub: 'Publico projetos' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    onClick={() => set('role', opt.value)}
                    style={{
                      flex: 1, padding: '11px 10px', borderRadius: 10, cursor: 'pointer',
                      border: `2px solid ${form.role === opt.value ? 'var(--primary)' : 'var(--gray-200)'}`,
                      background: form.role === opt.value ? 'var(--primary-bg)' : 'white',
                      textAlign: 'center', transition: 'all 0.15s',
                    }}
                  >
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: form.role === opt.value ? 'var(--primary)' : 'var(--gray-700)', marginBottom: 2 }}>
                      {opt.label}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--gray-400)' }}>{opt.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Erro */}
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 8, padding: '10px 14px',
              fontSize: '0.84rem', color: '#dc2626',
            }} role="alert" aria-live="polite">
              ⚠️ {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-purple"
            style={{ width: '100%', padding: '13px', fontSize: '0.95rem', borderRadius: 10, marginTop: 2 }}
          >
            {mode === 'login' ? 'Entrar →' : 'Criar conta →'}
          </button>
        </form>

        {/* Toggle login / registro */}
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          {mode === 'login' ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--gray-400)' }}>
              Não tem conta?{' '}
              <span
                onClick={() => switchMode('register')}
                style={{ color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
              >
                Crie uma agora
              </span>
            </p>
          ) : (
            <p style={{ fontSize: '0.88rem', color: 'var(--gray-400)' }}>
              Já tem uma conta?{' '}
              <span
                onClick={() => switchMode('login')}
                style={{ color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
              >
                Faça login
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
