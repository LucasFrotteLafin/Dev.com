# Dev.com

Plataforma moderna que conecta empresas a desenvolvedores freelancers qualificados. Empresas publicam projetos com transparência de orçamento e prazo, desenvolvedores enviam propostas competitivas e encontram oportunidades com auxílio de um **chat inteligente com IA**.

---

## 👥 Equipe

| Nome | Matrícula |
|------|-----------|
| Lucas Frotté Lafin | 06010493 |
| Ana Luiza Maciel Mattos | 06009322 |
| Alexandre Firmino dos Santos | 06014779 |
| Pedro Nogueira Teodosio | 06010196 |

---

## 🎯 Situação-Problema

No mercado de trabalho freelancer, existe uma lacuna significativa na conexão entre empresas que buscam desenvolvedores qualificados e profissionais que procuram oportunidades. Os principais desafios identificados são:

- **Falta de transparência:** Muitas plataformas não exibem claramente orçamentos e prazos, dificultando a tomada de decisão
- **Busca ineficiente:** Desenvolvedores perdem tempo navegando por projetos que não correspondem às suas habilidades
- **Processo fragmentado:** A comunicação inicial entre empresa e desenvolvedor é lenta e burocrática
- **Baixa qualidade de match:** Propostas enviadas sem alinhamento de expectativas geram frustração para ambas as partes

**Dev.com** resolve esses problemas oferecendo uma plataforma transparente, com busca inteligente por IA e fluxo de proposta simplificado.

---

## 💡 Descrição do MVP

O **MVP (Minimum Viable Product)** do Dev.com entrega as funcionalidades essenciais para validar a proposta de valor:

### Funcionalidades Implementadas

#### Para Empresas (Clientes)
- ✅ Cadastro e autenticação com perfil "Empresa"
- ✅ Publicação de projetos com título, descrição, orçamento, prazo, categoria e tags
- ✅ Recebimento de propostas dos desenvolvedores
- ✅ Aceitar ou recusar propostas com um clique
- ✅ Dashboard personalizado com abas: Meus Projetos, Propostas Recebidas, Em Andamento, Concluídos

#### Para Desenvolvedores
- ✅ Cadastro e autenticação com perfil "Desenvolvedor"
- ✅ Navegação e filtro de projetos por categoria e tecnologia
- ✅ Busca inteligente de projetos através do chat com IA
- ✅ Envio de propostas com valor, prazo e mensagem
- ✅ Dashboard personalizado com abas: Minhas Propostas, Em Andamento, Concluídos

#### Diferenciais do MVP
- ✅ **Chat com IA (Groq):** Busca projetos por linguagem/tecnologia com resposta em tempo real
- ✅ **Validação robusta:** Senha forte obrigatória, emails únicos, bloqueio de emails temporários
- ✅ **Arquitetura profissional:** Clean Architecture com .NET 8, PostgreSQL, Redis e JWT
- ✅ **UX moderna:** Interface responsiva com design system próprio e glassmorphism

### Escopo do MVP

**Dentro do escopo:**
- Sistema completo de autenticação e autorização
- CRUD de projetos e propostas
- Chat inteligente com IA
- Dashboard diferenciado por perfil
- Fluxo completo: publicação → proposta → aceite/rejeição → em andamento

**Fora do escopo (versão futura):**
- Sistema de pagamento integrado
- Avaliações e feedbacks
- Sistema de mensagens diretas entre usuários
- Notificações em tempo real via WebSocket
- Anexos em propostas

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Stack Tecnológico](#stack-tecnológico)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Execução](#instalação-e-execução)
- [Contas de Demonstração](#contas-de-demonstração)
- [Endpoints principais](#endpoints-principais)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Arquitetura](#arquitetura)
- [Funcionalidades](#funcionalidades)
- [Chat com IA](#chat-com-ia)
- [Segurança](#segurança)
- [Deploy](#deploy)
- [Troubleshooting](#troubleshooting)

## 🎯 Visão Geral

**Dev.com** é uma plataforma SaaS que facilita a conexão entre empresas que buscam desenvolvedores e profissionais freelancers. O sistema oferece:

- **Para Empresas:** Publicação de projetos, recebimento e aceite de propostas, acompanhamento de projetos em andamento e concluídos
- **Para Desenvolvedores:** Descoberta de oportunidades por categoria e tecnologia, envio de propostas e acompanhamento de projetos
- **Para Ambos:** Chat com IA para busca inteligente de projetos, dashboard personalizado por perfil, autenticação com login e cadastro

## 🛠️ Stack Tecnológico

### Frontend
- **React 19 + Vite 8** — SPA moderna com hot module replacement
- **React Router v7** — roteamento client-side com rotas protegidas por perfil
- **CSS Variables + Inter Font** — design system próprio sem dependências de UI
- **LocalStorage** — persistência de sessão e dados de projetos/propostas

### Backend
- **.NET 8** — framework robusto e de alta performance
- **Clean Architecture** — separação em camadas Domain → Application → Infrastructure → API
- **PostgreSQL** — banco de dados relacional com migrations automáticas via EF Core
- **Entity Framework Core 8** — ORM type-safe
- **Redis** — cache em memória
- **JWT (HMAC-SHA256)** — autenticação stateless
- **BCrypt (work-factor 12)** — hash de senhas com salt automático
- **Rate Limiting** — proteção contra abuso nos endpoints críticos

### IA
- **Groq API** — LLM de alta velocidade para o chat inteligente
- **Modelo:** `openai/gpt-oss-120b`
- **Filtro por tecnologia** — lógica no frontend que classifica projetos por categoria (backend, frontend, mobile, devops) e retorna matches exatos e sugestões

## 📦 Pré-requisitos

- **[Node.js](https://nodejs.org/)** 18+
- **[.NET SDK](https://dotnet.microsoft.com/)** 8.0+
- **[PostgreSQL](https://www.postgresql.org/)** rodando na porta `5432`
- **[Redis](https://redis.io/)** rodando na porta `6379`
- **Chave de API Groq** — obtenha em [console.groq.com](https://console.groq.com/keys)

### Verificar instalações

```bash
node --version
dotnet --version
psql --version
redis-cli --version
```

## ⚙️ Instalação e Execução

### 1. Clonar o repositório

```bash
git clone https://github.com/seu-usuario/Dev.com.git
cd Dev.com
```

### 2. Configurar banco de dados

Certifique-se de que o PostgreSQL está rodando e crie o banco:

```sql
CREATE DATABASE "Dev.com";
CREATE USER postgres WITH PASSWORD '240505';
ALTER ROLE postgres SUPERUSER CREATEDB CREATEROLE;
```

### 3. Configurar Redis

Certifique-se de que o Redis está rodando:

```bash
redis-cli ping  # Deve retornar: PONG
```

Se não estiver rodando, inicie-o:
```bash
redis-server
```

### 4. Configurar chave da IA

Configure a chave da Groq localmente pela variável de ambiente `Groq__ApiKey`. 

No PowerShell (antes de iniciar a API):
```powershell
$env:Groq__ApiKey = 'SUA_CHAVE_AQUI'
```

**Importante:** Não coloque chaves reais no código ou no Git.

### 5. Iniciar o backend

Abra um terminal na pasta raiz e execute:

```bash
cd Backend\DevCom.API
dotnet restore
dotnet run
```

API disponível em: `http://localhost:5000`

### 6. Iniciar o frontend

Abra **outro terminal** na pasta raiz e execute:

```bash
cd Frontend\projetos-app
npm install
npm run dev
```

Frontend disponível em: `http://localhost:5173`

### 7. Verificar conexões

Backend deve estar rodando e conectado ao PostgreSQL e Redis:
```bash
redis-cli ping          # Esperado: PONG
curl http://localhost:5000/health  # Esperado: 200 OK
```

### 8. Acessar a aplicação

Abra o navegador em: `http://localhost:5173`

**Pronto!** Você já pode criar contas, publicar projetos e enviar propostas.

## 🚀 Como Rodar o Projeto Completo

### Checklist Rápido

✅ PostgreSQL rodando na porta 5432  
✅ Redis rodando na porta 6379  
✅ Chave Groq configurada em variável de ambiente  
✅ Backend rodando em http://localhost:5000  
✅ Frontend rodando em http://localhost:5173  

### Fluxo de Teste Completo

1. **Cadastrar como Empresa**
   - Acesse http://localhost:5173/#/login
   - Clique em "Cadastre-se"
   - Preencha: Nome, Email, Senha forte, Selecione "Empresa"
   - Faça login

2. **Publicar um Projeto**
   - No Dashboard, clique em "+ Publicar projeto"
   - Preencha: Título, Descrição, Orçamento, Prazo, Categoria, Tags
   - Clique em "Publicar"

3. **Cadastrar como Desenvolvedor**
   - Faça logout
   - Cadastre nova conta selecionando "Desenvolvedor"
   - Faça login

4. **Enviar Proposta**
   - Navegue pelos projetos ou use o chat com IA
   - Clique no projeto publicado pela empresa
   - Clique em "Enviar proposta"
   - Preencha valor, prazo e mensagem
   - Envie

5. **Aceitar/Recusar Proposta**
   - Faça logout e login novamente como Empresa
   - No Dashboard, vá em "Propostas Recebidas"
   - Clique em "✓ Aceitar proposta" ou "✕ Recusar proposta"

6. **Verificar Projeto em Andamento**
   - Ambos os painéis (Empresa e Dev) mostrarão o projeto em "Em Andamento"

### Erros Comuns

**Backend não inicia:**
- Verifique se PostgreSQL está rodando
- Verifique a connection string em `appsettings.Development.json`
- Verifique se a porta 5000 está livre

**Frontend não conecta:**
- Certifique-se de que o backend está rodando
- Verifique se a API_BASE em `api.js` aponta para `http://localhost:5000`

**Chat não funciona:**
- Verifique se a chave Groq está configurada corretamente
- Teste com: `echo $env:Groq__ApiKey` no PowerShell

## 👥 Contas de Demonstração

Crie contas diretamente na tela de login em `http://localhost:5173/#/login`:

| Tipo | Como criar | Acesso |
|---|---|---|
| 👨‍💻 Desenvolvedor | Cadastro → selecionar "Desenvolvedor" | Busca projetos, envia propostas, acompanha no dashboard |
| 🏢 Empresa | Cadastro → selecionar "Empresa" | Publica projetos, recebe e aceita propostas, acompanha andamento |

**Fluxo de teste recomendado:**
1. Cadastrar conta como **Empresa** → publicar um projeto
2. Cadastrar conta como **Desenvolvedor** → enviar proposta
3. Login como Empresa → aceitar a proposta no Dashboard
4. Verificar projeto em andamento nos dois painéis

## 🔌 Endpoints principais

### Autenticação

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | — | Cadastro com validação de senha forte, email único e bloqueio de emails temporários |
| POST | `/api/auth/login` | — | Login — retorna JWT |
| POST | `/api/auth/reset-password` | — | Redefinir senha |

**Validações no cadastro:**
- ✅ Senha forte obrigatória (8+ chars, maiúsculas, minúsculas, números e especiais)
- ✅ Email único — não permite cadastro duplicado
- ✅ Emails temporários bloqueados (mailinator, tempmail, etc.)
- ✅ Email convertido para lowercase automaticamente

### Projetos

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/api/projects` | — | Listagem com filtro por status (Open, InProgress, Completed) |
| GET | `/api/projects/:id` | — | Detalhe completo com propostas |
| POST | `/api/projects` | Client ✓ | Publicar novo projeto |
| GET | `/api/projects/my` | Client ✓ | Meus projetos |

### Propostas

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/api/proposals/my` | Dev/Client ✓ | Minhas propostas (enviadas ou recebidas) |
| GET | `/api/projects/:id/proposals` | Client ✓ | Propostas de um projeto específico |
| POST | `/api/projects/:id/proposals` | Dev ✓ | Enviar proposta |
| PATCH | `/api/proposals/:id/accept` | Client ✓ | Aceitar proposta (muda projeto para InProgress) |
| PATCH | `/api/proposals/:id/reject` | Client ✓ | Recusar proposta |

### Chat com IA

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| POST | `/api/chat` | — | Envia mensagem e recebe resposta da IA |
| GET | `/api/chat/help` | — | Exemplos de uso do chat |

**Rate limit do chat:** 10 requisições por minuto por usuário.

**Exemplo de uso:**
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Quero projetos de backend em Python"}'
```

### Saúde

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/health` | Health check geral (API + DB + Redis) |

## 📁 Estrutura do Projeto

```
Dev.com/
├── Backend/
│   ├── DevCom.API/
│   │   ├── Controllers/
│   │   │   ├── AuthController.cs
│   │   │   ├── ProjectsController.cs
│   │   │   ├── ProposalsController.cs
│   │   │   └── ChatController.cs          # IA chat endpoint
│   │   ├── Middleware/
│   │   │   └── ExceptionMiddleware.cs
│   │   ├── Program.cs                     # Rate limiting configurado
│   │   ├── appsettings.json
│   │   └── appsettings.Development.json   # Groq ApiKey (não subir no Git)
│   │
│   ├── DevCom.Domain/
│   │   └── Entities/
│   │
│   ├── DevCom.Application/
│   │   ├── DTOs/
│   │   │   ├── Auth/
│   │   │   ├── Projects/
│   │   │   └── Chat/                      # ChatRequest / ChatResponse
│   │   ├── Services/
│   │   │   ├── ChatService.cs             # Orquestra chamada à IA
│   │   │   └── ProjectService.cs
│   │   ├── Interfaces/
│   │   │   └── IAIService.cs
│   │   └── Validators/
│   │       ├── StrongPasswordAttribute.cs # Senha forte obrigatória
│   │       └── EmailDomainValidatorAttribute.cs # Bloqueia emails temporários
│   │
│   └── DevCom.Infrastructure/
│       ├── Data/
│       │   └── AppDbContext.cs
│       └── Services/
│           ├── GroqService.cs             # Integração com Groq API
│           ├── TokenService.cs
│           └── CacheService.cs
│
└── Frontend/
    └── projetos-app/
        ├── src/
        │   ├── components/
        │   │   ├── Nav.jsx                # Navbar com glassmorphism
        │   │   ├── ChatWidget.jsx         # Chat flutuante com IA
        │   │   └── ProposalModal.jsx
        │   ├── pages/
        │   │   ├── Login.jsx              # Login + Cadastro no mesmo card
        │   │   ├── Projetos.jsx           # Hero + listagem + filtros
        │   │   ├── ProjetoDetalhes.jsx    # Detalhes + sidebar + propostas
        │   │   ├── Dashboard.jsx          # Painel diferenciado por perfil
        │   │   └── PublicarProjeto.jsx    # Formulário para empresas
        │   ├── store.js                   # LocalStorage helpers
        │   ├── index.css                  # Design system com CSS Variables
        │   └── main.jsx                   # Rotas + PrivateRoute por role
        ├── index.html                     # Título: Dev.com
        └── vite.config.js
```

## 🎨 Arquitetura

### Fluxo de Autenticação

```
Usuário preenche cadastro
  ↓
Backend verifica se o email já está cadastrado → rejeita se duplicado
  ↓
Backend valida senha forte (regex) e email (domínio não temporário)
  ↓
Senha passa por BCrypt (work-factor 12) → hash salvo no banco
  ↓
Login: BCrypt.Verify() compara senha com hash
  ↓
Backend gera JWT → frontend salva na sessão (localStorage)
  ↓
Rotas protegidas verificam role (dev | client) antes de renderizar
```

### Fluxo do Chat com IA

```
Usuário digita mensagem no ChatWidget
  ↓
Frontend lê projetos do localStorage (status: open)
  ↓
Monta contexto: mensagem + lista de projetos (ID | título | tags | budget)
  ↓
POST /api/chat → Groq API processa
  ↓
Frontend analisa keywords da mensagem original
  ↓
Classifica projetos: match exato (tecnologia pedida) vs sugestão (mesma área)
  ↓
Exibe resposta curta da IA + cards clicáveis dos projetos filtrados
```

### Fluxo de Projeto (Empresa → Dev)

```
Empresa publica projeto (/publicar)
  ↓
Projeto aparece na listagem pública
  ↓
Dev encontra via busca ou chat com IA
  ↓
Dev envia proposta na página de detalhes
  ↓
Empresa vê propostas no Dashboard → aba "Propostas Recebidas"
  ↓
Empresa aceita → projeto vai para "Em Andamento"
  ↓
Dev vê projeto em "Em Andamento" no seu Dashboard
```

## ⭐ Funcionalidades

### 🏢 Empresa

- ✅ Cadastro com seleção de perfil "Empresa"
- ✅ Dashboard com painel em azul/cyan diferenciado
- ✅ Publicar projetos com título, descrição, orçamento, prazo, categoria e tags
- ✅ Aba **Meus Projetos** — todos os projetos publicados
- ✅ Aba **Propostas Recebidas** — propostas dos devs com botões de aceitar/recusar
- ✅ Aceitar proposta — muda status do projeto para "Em Andamento" e aceita o dev
- ✅ Recusar proposta — marca proposta como recusada sem afetar o projeto
- ✅ Aba **Em Andamento** — projetos com dev contratado
- ✅ Aba **Concluídos** — histórico de projetos finalizados
- ✅ Botão "+ Publicar projeto" no header do dashboard
- ✅ Logout com limpeza de sessão

### 👨‍💻 Desenvolvedor

- ✅ Cadastro com seleção de perfil "Desenvolvedor"
- ✅ Dashboard com painel em roxo diferenciado
- ✅ Navegar e filtrar projetos por categoria
- ✅ Busca por título, descrição e tecnologia
- ✅ Chat com IA para encontrar projetos por tecnologia
- ✅ Enviar propostas com valor, prazo e mensagem
- ✅ Aba **Minhas Propostas** — com status (pendente/aceita/recusada)
- ✅ Aba **Em Andamento** — projetos com proposta aceita
- ✅ Aba **Concluídos** — histórico de projetos finalizados
- ✅ Logout com limpeza de sessão

### 🤖 Chat com IA

- ✅ Widget flutuante no canto inferior direito (botão 🤖)
- ✅ Resposta curta e objetiva da IA
- ✅ Filtro inteligente por tecnologia com duas categorias:
  - **Match exato** — projeto tem exatamente a tech pedida (borda roxa sólida)
  - **Sugestão** — projeto é da mesma área mas tech diferente (borda tracejada)
- ✅ Mapa de tecnologias: backend, frontend, mobile, devops
- ✅ Cards clicáveis que redirecionam para o projeto
- ✅ Rate limiting: 10 mensagens por minuto

## 🔒 Segurança

### Implementado

| Item | Detalhe |
|---|---|
| **Senha forte** | Regex: mínimo 8 chars, maiúsculas, minúsculas, números e especiais (`@$!%*?&#`) |
| **Email único** | Verificação no cadastro — emails duplicados não são permitidos |
| **Emails temporários bloqueados** | 20+ domínios: mailinator, tempmail, 10minutemail, guerrillamail, etc. |
| **BCrypt** | Hash de senhas com salt automático, work-factor 12 |
| **JWT** | Tokens HMAC-SHA256 com expiração configurável |
| **Rate Limiting** | 10 req/min no endpoint de chat |
| **RBAC** | Rotas protegidas por role (dev vs client) no frontend e backend |
| **ArgumentException → 400** | Erros de validação retornam HTTP 400 via ExceptionMiddleware |
| **Filtro por status** | Validação do enum Open/InProgress/Completed |

### Recomendado para Produção

- Mover `ApiKey` do Groq para variáveis de ambiente (não no `appsettings`)
- Reativar `[Authorize]` no `ChatController`
- Implementar autenticação real no backend (endpoints `/api/auth/register` e `/api/auth/login`)
- Adicionar headers de segurança HTTP (`X-Frame-Options`, `CSP`, `X-Content-Type-Options`)
- Rate limiting no endpoint de login (proteção contra brute force)
- Blacklist de tokens JWT revogados via Redis

## 🚀 Deploy

### Frontend (Netlify / Vercel)

```bash
cd Frontend/projetos-app
npm run build
# Publicar a pasta dist/
```

### Backend (Azure / AWS / DigitalOcean)

```bash
dotnet publish -c Release -o ./publish
```

**Variáveis de ambiente necessárias:**
```env
ConnectionStrings__DefaultConnection=...
Jwt__Key=sua-chave-secreta
Groq__ApiKey=SUA_CHAVE_AQUI
Groq__Model=openai/gpt-oss-120b
```

## 🐛 Troubleshooting

### Backend não conecta ao PostgreSQL

```bash
psql -U postgres -c "SELECT version();"
# Verificar appsettings.Development.json — porta 5432, usuário postgres, senha 240505
```

### Redis connection refused

```bash
redis-cli ping
redis-server  # iniciar se necessário
```

### Chat retorna erro 500

```bash
# Verificar se a chave Groq está em appsettings.Development.json
# Verificar modelo disponível em: https://console.groq.com/docs/models
# Modelo atual: openai/gpt-oss-120b
```

### Erro 400 no chat (mensagem muito longa)

O limite atual é 10.000 caracteres por mensagem. Se ultrapassar, reduza o contexto de projetos enviado.

### Frontend tela branca

```bash
# Verificar console do navegador (F12)
# Limpar localStorage: localStorage.clear()
# Hard refresh: Ctrl+Shift+R
```

### Padrão de Commits

```
feat: Adiciona nova funcionalidade
fix: Corrige bug em X
docs: Atualiza documentação
refactor: Refatora componente X
style: Ajustes visuais sem mudança de lógica
chore: Atualiza dependências / configurações
```

## 📄 Licença

Este projeto está licenciado sob a MIT License.

