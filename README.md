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

### URLs, ambientes e domínio de produção

- **Repositório:** https://github.com/tacianacavalcantis/bullet-journal
- **Produção (Vercel):** https://bullet-journal-lilac.vercel.app
- **Domínio próprio (aguardando registro/DNS):** https://bullet.taciacavalcantis.com.br
- **Desenvolvimento local:** http://localhost:3000

Configuração atual:

- **Supabase → Authentication → URL Configuration**
  - Site URL: `https://bullet.taciacavalcantis.com.br`
  - Redirect URLs:
    - `http://localhost:3000/**`
    - `https://bullet.taciacavalcantis.com.br/**`
    - `https://bullet-journal-lilac.vercel.app/**`
- **GitHub → OAuth App “Bullet Journal Digital”**
  - Homepage URL: `https://bullet.taciacavalcantis.com.br`
  - Authorization callback URL: `https://hmcdkhipyhvkruozuelf.supabase.co/auth/v1/callback`
- **Google Cloud → Cliente OAuth “Bullet Journal Digital - Web”**
  - Origens JavaScript autorizadas: `http://localhost:3000` e `https://bullet.taciacavalcantis.com.br`
  - URI de redirecionamento autorizado: `https://hmcdkhipyhvkruozuelf.supabase.co/auth/v1/callback`
- **App**: o login usa o origin da requisição (`/auth/callback` no domínio em que o usuário está acessando), então funciona em produção, preview e localhost desde que a URL esteja nas Redirect URLs do Supabase.

## Banco de dados

Tabelas criadas no schema `public` com RLS habilitado:

`profiles`, `goals`, `goal_tasks`, `financial_transactions`, `financial_accounts`, `monthly_events`, `habits`, `habit_logs`, `daily_productivity`, `menstrual_cycle`, `shopping_list`, `weekly_tasks`.

Triggers:

- Criação automática de perfil em `auth.users`
- Limite de 4 metas ativas por usuário

### Migrações SQL

- `supabase/migrations/20261229_daily_productivity_manual.sql` — adiciona a coluna `manual boolean not null default false` em `daily_productivity` (diferencia nota manual de nota automática). Já aplicada no projeto Supabase; para aplicar em outro banco, execute o SQL no SQL Editor.

## Módulo Mês

Rota `/mes` (aceita `?mes=YYYY-MM`). Datas são tratadas como `YYYY-MM-DD` no fuso `America/Sao_Paulo`.

- **Calendário em lista**: dias do mês agrupados por semana (segunda a domingo), com eventos (`compromisso`, `consulta`, `aniversario`, `feriado`, `fase_lua`, `outro`), marcações de menstruação / menstruação prevista / janela fértil e fases da lua calculadas com `astronomy-engine` (as quatro fases principais aparecem no dia local em que acontecem).
- **Tarefas da semana**: abas por semana do mês, quatro categorias (trabalho, casa, estudo, religião), conclusão por checkbox. Ao criar com “repetir”, a tarefa é copiada para as 12 semanas seguintes (13 no total); as cópias são independentes e a exclusão oferece “só esta semana” ou “esta e as próximas semanas”.
- **Hábitos**: grade hábito × dia do mês com marcação por célula e histórico em `habit_logs`.
- **Ciclo menstrual**: registros com início, término e sintomas; a previsão do próximo ciclo (`previsao_proximo`) é recalculada a cada criação/edição/exclusão usando a média dos ciclos (28 dias por padrão). Janela fértil = ovulação (início previsto − 14 dias) − 5 até + 1 dia.
- **Produtividade (1–10)**: nota automática = `round(10 × tarefas concluídas no dia ÷ total de tarefas da semana)`, mínima 1; sem tarefas concluídas a nota é 1. O usuário pode definir nota manual (1–10) e depois voltar ao automático. As notas são recalculadas ao vivo na página do mês; `daily_productivity` guarda as notas manuais e o espelho automático usado na Página Inicial.
- **Lista de compras**: itens por mês/ano, riscados ao marcar como comprados, com “Limpar comprados”.

## Módulo Metas

Rota `/metas`. Usa as tabelas `goals` e `goal_tasks` (já existentes no schema inicial, com RLS por usuário e trigger de limite de 4 metas ativas).

- **Até 4 metas ativas** por vez; o limite é validado na aplicação e também no banco. Ao atingir o limite, o botão “Nova meta” fica desabilitado e reabrir metas concluídas/arquivadas exige liberar espaço.
- **Categoria**: estudo, trabalho, casa, religião, saúde ou finanças (com cor e ícone próprios).
- **Objetivo e prazo**: cada meta tem um objetivo (até 200 caracteres) e uma data de prazo; a página mostra se está atrasada, vence hoje/amanhã ou quantos dias faltam.
- **Tarefas menores**: cada meta pode ter tarefas com prazo próprio (opcional), concluídas de forma independente, com barra de progresso. Tarefas podem ser adicionadas e excluídas enquanto a meta está ativa.
- **Ciclo de vida**: uma meta ativa pode ser editada, concluída ou arquivada (com confirmação e sem excluir). Metas concluídas/arquivadas aparecem em seções próprias e podem ser reabertas.
- **Página Inicial**: o contador de metas ativas do dashboard lê `goals.status = 'ativa'`.

## Deploy na Vercel

O projeto já está conectado ao GitHub e publicado:

- **Projeto Vercel:** `tacianacavalcantis/bullet-journal` (plano Hobby)
- **URL de produção:** https://bullet-journal-lilac.vercel.app
- **Variáveis configuradas (Produção e Preview):** `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Auto-deploy:** cada `git push` na branch `main` gera um novo deploy de produção
- **Repositório Git:** https://github.com/tacianacavalcantis/bullet-journal

### Domínio próprio (pendente)

O domínio `bullet.taciacavalcantis.com.br` já foi adicionado na Vercel, mas está com status **Configuração inválida** porque `taciacavalcantis.com.br` ainda não foi registrado / apontado para a Vercel.

Quando o domínio for registrado (ex.: no Registro.br), configure o DNS:

| Tipo | Nome | Valor |
|---|---|---|
| `CNAME` | `bullet` | `954d25bbf32372ff.vercel-dns-017.com` |

Depois clique em **Atualizar** na Vercel (Settings → Domains) e aguarde a propagação. O status deve mudar para “Configuração válida” e o certificado HTTPS é emitido automaticamente. Se o valor do CNAME mudar, use o que aparecer no painel da Vercel.

> **Preview deployments:** se quiser testar o login em uma URL de preview (`bullet-journal-<hash>-tacianacavalcantis.vercel.app`), adicione essa URL nas Redirect URLs do Supabase.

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
  mes/              # calendário, tarefas semanais, hábitos, ciclo, produtividade, compras
  metas/            # quadro de metas, card da meta e formulário de meta
  ui/               # modal, ícones e estilos compartilhados
lib/mes/
  dates.ts          # datas, semanas e formatação (America/Sao_Paulo)
  cycle.ts          # previsões do ciclo menstrual
  moon.ts           # fases da lua (astronomy-engine)
  scoring.ts        # escala de produtividade 1–10
  queries.ts        # carregamento dos dados do mês
  productivity-sync.ts
lib/metas/
  constants.ts      # categorias, ícones e limite de metas ativas
  format.ts         # formatação de prazos e avisos de atraso
  queries.ts        # carregamento das metas e tarefas
  types.ts          # tipos de metas e tarefas
supabase/migrations/
proxy.ts            # entrada do proxy (Next.js 16)
public/icons/       # ícones PWA
```
