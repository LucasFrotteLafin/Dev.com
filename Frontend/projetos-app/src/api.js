// Camada de comunicação com o backend
const BASE = 'http://localhost:5000'

function getToken() {
  const session = JSON.parse(localStorage.getItem('dvc_session') || 'null')
  return session?.token || null
}

async function request(method, path, body = null) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  })

  if (res.status === 401) {
    localStorage.removeItem('dvc_session')
    window.location.href = '/#/login'
    return
  }

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    // Log detalhado do erro para debug
    console.error('API Error:', { status: res.status, data })
    
    // Se houver erros de validação, formatar melhor
    if (data?.errors) {
      const errorMessages = Object.entries(data.errors)
        .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
        .join('\n')
      throw new Error(errorMessages || data.title || `Erro ${res.status}`)
    }
    
    const msg = data?.title || data?.message || data || `Erro ${res.status}`
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg))
  }

  return data
}

// ─── Auth ─────────────────────────────────────────────
export async function apiRegister({ name, email, password, role }) {
  // Backend aceita role como string graças ao JsonStringEnumConverter
  return request('POST', '/api/auth/register', { name, email, password, role })
}

export async function apiLogin({ email, password }) {
  return request('POST', '/api/auth/login', { email, password })
}

// ─── Projects ─────────────────────────────────────────
export async function apiGetProjects({ status, category, search, page = 1, pageSize = 50 } = {}) {
  const params = new URLSearchParams()
  if (status)   params.set('status', status)
  if (category) params.set('category', category)
  if (search)   params.set('search', search)
  params.set('page', page)
  params.set('pageSize', pageSize)
  return request('GET', `/api/projects?${params}`)
}

export async function apiGetMyProjects() {
  return request('GET', '/api/projects/my')
}

export async function apiGetProjectById(id) {
  return request('GET', `/api/projects/${id}`)
}

export async function apiCreateProject({ title, description, budget, deadline, category, tags }) {
  // Remove "R$ " e pontos, troca vírgula por ponto para converter em número
  const budgetNum = parseFloat(
    String(budget).replace(/R\$\s?/g, '').replace(/\./g, '').replace(',', '.')
  ) || 0
  return request('POST', '/api/projects', { title, description, budget: budgetNum, deadline, category, tags })
}

// ─── Proposals ────────────────────────────────────────
export async function apiGetMyProposals() {
  return request('GET', '/api/proposals/my')
}

export async function apiGetProposalsByProject(projectId) {
  return request('GET', `/api/projects/${projectId}/proposals`)
}

export async function apiCreateProposal(projectId, { value, deadline, message }) {
  return request('POST', `/api/projects/${projectId}/proposals`, { value, deadline, message })
}

export async function apiAcceptProposal(proposalId) {
  return request('PATCH', `/api/proposals/${proposalId}/accept`)
}

export async function apiRejectProposal(proposalId) {
  return request('PATCH', `/api/proposals/${proposalId}/reject`)
}

// ─── Chat ─────────────────────────────────────────────
export async function apiChat(message) {
  return request('POST', '/api/chat', { message })
}
