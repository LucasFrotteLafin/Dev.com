import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import Projetos from './pages/Projetos'
import ProjetoDetalhes from './pages/ProjetoDetalhes'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import PublicarProjeto from './pages/PublicarProjeto'
import './index.css'
import { seed, getSession } from './store'

seed()

function PrivateRoute({ children, role }) {
  const session = getSession()
  if (!session) return <Navigate to="/login" replace />
  if (role && session.role !== role) return <Navigate to="/" replace />
  return children
}

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <Routes>
      <Route path="/" element={<Projetos />} />
      <Route path="/login" element={<Login />} />
      <Route path="/projeto/:id" element={<ProjetoDetalhes />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/publicar" element={<PrivateRoute role="client"><PublicarProjeto /></PrivateRoute>} />
    </Routes>
  </HashRouter>
)
