import { useNavigate, useLocation } from 'react-router-dom'
import { getSession } from '../store'

const NAV_LINKS = [
  { label: 'Projetos', path: '/', icon: '✦' },
  { label: 'Dashboard', path: '/dashboard', icon: '⊞' },
]

export default function Nav() {
  const session = getSession()
  const navigate = useNavigate()
  const location = useLocation()
  const isActive = (path) => location.pathname === path

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      height: 64,
      padding: '0 32px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'rgba(255,255,255,0.88)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(124,58,237,0.1)',
      boxShadow: '0 2px 16px rgba(124,58,237,0.06)',
    }}>

      {/* Logo */}
      <div onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
        <div style={{
          width: 34, height: 34,
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 900, fontSize: '1.05rem',
          boxShadow: '0 2px 8px rgba(124,58,237,0.35)',
        }}>D</div>
        <span style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', color: 'var(--gray-900)' }}>
          Dev<span style={{ color: 'var(--primary)' }}>.com</span>
        </span>
      </div>

      {/* Links centrais */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 2,
        background: 'var(--gray-100)',
        borderRadius: 12, padding: '4px',
      }}>
        {NAV_LINKS.map(({ label, path }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            style={{
              padding: '7px 18px',
              border: 'none',
              borderRadius: 8,
              background: isActive(path)
                ? 'white'
                : 'transparent',
              color: isActive(path) ? 'var(--primary)' : 'var(--gray-500)',
              fontWeight: isActive(path) ? 700 : 500,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.15s',
              boxShadow: isActive(path) ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
            onMouseEnter={e => { if (!isActive(path)) e.currentTarget.style.color = 'var(--gray-700)' }}
            onMouseLeave={e => { if (!isActive(path)) e.currentTarget.style.color = 'var(--gray-500)' }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Avatar / Login */}
      {session ? (
        <div
          onClick={() => navigate('/dashboard')}
          style={{
            display: 'flex', alignItems: 'center', gap: 9,
            cursor: 'pointer',
            padding: '5px 14px 5px 5px',
            border: '1.5px solid var(--gray-200)',
            borderRadius: 40,
            transition: 'all 0.2s',
            background: 'white',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'var(--primary)'
            e.currentTarget.style.boxShadow = '0 2px 10px rgba(124,58,237,0.15)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'var(--gray-200)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          <div style={{
            width: 30, height: 30,
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 800, fontSize: '0.72rem',
            boxShadow: '0 1px 4px rgba(124,58,237,0.3)',
          }}>
            {session.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gray-800)', lineHeight: 1.1 }}>
              {session.name.split(' ')[0]}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--gray-400)', lineHeight: 1.1 }}>
              {session.role === 'client' ? 'Empresa' : 'Desenvolvedor'}
            </div>
          </div>
        </div>
      ) : (
        <button
          className="btn btn-purple"
          onClick={() => navigate('/login')}
          style={{ padding: '8px 20px', fontSize: '0.85rem', borderRadius: 10 }}
        >
          Entrar
        </button>
      )}
    </nav>
  )
}
