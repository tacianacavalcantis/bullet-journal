# Bullet Journal Digital ✦

Planner digital pessoal construído com **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4** e **Supabase** (Auth + Postgres com RLS). Preparado para deploy na **Vercel** e para evoluir para **PWA** no Android.

## Funcionalidades planejadas

- **Login social** com Google e GitHub (Supabase Auth)
- **Página Inicial**: resumo do mês, próximos compromissos, metas ativas e gráfico de produtividade
- **Índice**: atalhos para todas as páginas
- **Ano**: 12 meses com calendário e lista de eventos importantes
- **Metas**: até 4 metas ativas com categoria, objetivo, prazo e tarefas menores
- **Finanças**: entradas/saídas, contas com status, prestações e saldo
- **Mês**: calendário em lista, semanas com abas por categoria, hábitos, ciclo menstrual, produtividade (1–10) e lista de compras
- **Trabalho**: fontes de renda e controle por atividade (em construção)

## Rodando localmente

```bash
npm install
cp .env.example .env.local
# preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Acesse http://localhost:3000.

### Variáveis de ambiente

| Variável | Onde encontrar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API Keys / Connect |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → API Keys → Publishable key (`sb_publishable_...`) |
| `NEXT_PUBLIC_SITE_URL` (opcional) | URL pública de produção, usada só como fallback no login OAuth. Na Vercel o origin da requisição já é usado automaticamente. |

> Nunca commite `.env.local`. A chave publishable pode aparecer no frontend; a senha do banco e a chave secreta (`service_role`/secret) **não**.

## Autenticação

- Provedores habilitados no Supabase: **Google** e **GitHub**
- Callback do Supabase: `https://<project-ref>.supabase.co/auth/v1/callback`
- Rota de callback no app: `/auth/callback`
- Sessão gerenciada com `@supabase/ssr` e renovação em `proxy.ts` (novo nome do middleware no Next.js 16)
- Rotas protegidas redirecionam para `/login`

### URLs de redirecionamento e domínio de produção

Domínio de produção planejado: **`https://bullet.taciacavalcantis.com.br`**

Configuração atual:

- **Supabase → Authentication → URL Configuration**
  - Site URL: `https://bullet.taciacavalcantis.com.br`
  - Redirect URLs: `http://localhost:3000/**` e `https://bullet.taciacavalcantis.com.br/**`
- **GitHub → OAuth App “Bullet Journal Digital”**
  - Homepage URL: `https://bullet.taciacavalcantis.com.br`
  - Authorization callback URL: `https://hmcdkhipyhvkruozuelf.supabase.co/auth/v1/callback`
- **Google Cloud → Cliente OAuth “Bullet Journal Digital - Web”**
  - Origens JavaScript autorizadas: `http://localhost:3000` e `https://bullet.taciacavalcantis.com.br`
  - URI de redirecionamento autorizado: `https://hmcdkhipyhvkruozuelf.supabase.co/auth/v1/callback`
- **App**: o login usa o origin da requisição (`https://bullet.taciacavalcantis.com.br/auth/callback` em produção e `http://localhost:3000/auth/callback` em desenvolvimento).

> Ao publicar primeiro em uma URL `*.vercel.app`, adicione também `https://<url-vercel>/**` nas Redirect URLs do Supabase para conseguir testar o login por lá antes do domínio próprio.

## Banco de dados

Tabelas criadas no schema `public` com RLS habilitado:

`profiles`, `goals`, `goal_tasks`, `financial_transactions`, `financial_accounts`, `monthly_events`, `habits`, `habit_logs`, `daily_productivity`, `menstrual_cycle`, `shopping_list`, `weekly_tasks`.

Triggers:

- Criação automática de perfil em `auth.users`
- Limite de 4 metas ativas por usuário

## Deploy na Vercel

1. Suba o repositório para o GitHub.
2. Na Vercel, importe o repositório.
3. Adicione as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` em **Settings → Environment Variables** (opcionalmente `NEXT_PUBLIC_SITE_URL=https://bullet.taciacavalcantis.com.br`).
4. Deploy automático a cada `git push`.
5. Em **Settings → Domains**, adicione `bullet.taciacavalcantis.com.br` e configure o DNS conforme a Vercel indicar (normalmente um registro `CNAME` com nome `bullet` apontando para `cname.vercel-dns.com`).
6. No registrador do domínio (`taciacavalcantis.com.br` ainda precisa ser registrado), crie o subdomínio `bullet` apontando para a Vercel. Enquanto o DNS propaga, a Vercel mostra o status “Pending”.
7. Teste o login social em `https://bullet.taciacavalcantis.com.br`. Se for testar antes pelo domínio `*.vercel.app`, adicione a URL da Vercel nas Redirect URLs do Supabase.

## Portfólio e lives

- Desenvolva com dados fictícios (ou modo demo) ao gravar.
- Nunca mostre `.env.local`, painel do Supabase com dados reais ou senha do banco.
- Screenshots e vídeos podem ser gerados com dados de exemplo.

## Estrutura

```
app/
  (app)/            # área autenticada (layout com sidebar + bottom nav)
    page.tsx        # Página Inicial
    indice/ ano/ mes/ metas/ financas/ trabalho/
  auth/
    callback/       # troca código OAuth por sessão
    actions.ts      # signOut
  login/            # login social
  layout.tsx
  globals.css
components/
  app-nav.tsx
  module-placeholder.tsx
  oauth-submit-button.tsx
lib/supabase/
  client.ts         # browser
  server.ts         # server components/actions
  proxy.ts          # renovação de sessão + proteção de rotas
proxy.ts            # entrada do proxy (Next.js 16)
public/icons/       # ícones PWA
```
