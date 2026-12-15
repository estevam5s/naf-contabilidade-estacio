<div align="center">

<img src="public/brand/icon-192.png" alt="NAF Estácio" width="112" />

# NAF Estácio Florianópolis

**Núcleo de Apoio Contábil e Fiscal: agendamento gratuito de orientação fiscal para a comunidade, portal para os estudantes que atendem e painel completo para a coordenação.**

A pessoa escolhe o serviço no site (CPF, MEI, Imposto de Renda, ITR, e-CAC e outros), marca dia e período e recebe o protocolo por e-mail.
A coordenação distribui o pedido a um estudante, acompanha a fila em tempo real e gera relatórios. O estudante vê os próprios atendimentos,
registra o que foi feito, faz os treinamentos e acompanha o desempenho. Tudo roda num app Next.js na Vercel com banco no Supabase.

[Site](https://naf.ltdestacio.com.br) · [Agendar atendimento](https://naf.ltdestacio.com.br/naf-scheduling) · [Portal do estudante](https://naf.ltdestacio.com.br/student-login-simple) · [Painel da coordenação](https://naf.ltdestacio.com.br/coordinator-login)

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion_12-111827?style=flat-square&logo=framer&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Expo](https://img.shields.io/badge/App_Android-000020?style=flat-square&logo=expo&logoColor=white)

</div>

> **Vai continuar o projeto (pessoa ou agente de IA)?** Leia [Arquitetura](#arquitetura), [Segurança](#segurança) e
> [Configuração e segredos](#configuração-e-segredos) antes da primeira mudança. A documentação histórica de cada
> funcionalidade fica em [`doc/`](doc/) (guias antigos de deploy em `doc/deploy-antigo/`, mantidos só como registro).

---

## Sumário

1. [Em números](#em-números)
2. [Como funciona em 30 segundos](#como-funciona-em-30-segundos)
3. [Funcionalidades](#funcionalidades)
4. [Design dos painéis (Corbel)](#design-dos-painéis-corbel)
5. [Arquitetura](#arquitetura)
6. [Um atendimento de ponta a ponta](#um-atendimento-de-ponta-a-ponta)
7. [Stack](#stack)
8. [Estrutura do repositório](#estrutura-do-repositório)
9. [Banco de dados](#banco-de-dados)
10. [API](#api)
11. [Usuários e permissões](#usuários-e-permissões)
12. [Segurança](#segurança)
13. [Configuração e segredos](#configuração-e-segredos)
14. [Rodar localmente](#rodar-localmente)
15. [Publicar](#publicar)
16. [App Android](#app-android)
17. [Testes e checklist de entrega](#testes-e-checklist-de-entrega)
18. [Problemas comuns](#problemas-comuns)
19. [Perguntas frequentes](#perguntas-frequentes)
20. [Versões e novidades](#versões-e-novidades)
21. [Licença](#licença)

---

## Em números

Conferidos no código e no banco em 15/12/2026.

| Item | Quantidade |
|---|---|
| Páginas (rotas do App Router) | 22 |
| Arquivos de rota da API (`route.ts`) | 135 |
| Componentes React | 103 |
| Tabelas no Postgres, todas com RLS ligado | 73 |
| Seções do painel da coordenação | 20, em 6 grupos (Painel, Atendimentos, Estudantes, Serviços, Análises, Sistema) |
| Seções do portal do estudante | 8, em 6 grupos (Painel, Atendimentos, Aprendizado, Desempenho, Assistente, Conta) |
| Serviços de orientação cadastrados | 22 |
| Formatos do relatório de gestão | 4 (PDF, Excel, Word e CSV) |
| Paletas do painel | 4 (Oceano, Pastel, Sálvia e Mono), cada uma em tema claro e escuro |
| Linhas de TypeScript | cerca de 97 mil |

---

## Como funciona em 30 segundos

1. A pessoa entra no site, escolhe um serviço e preenche o pedido em `/naf-scheduling`. O pedido vira uma linha em
   `fiscal_appointments` com um protocolo (`FAP-AAAAMMDD-HHMM`) e um e-mail de confirmação sai pelo Gmail (SMTP).
2. O pedido aparece na **Agenda** do painel da coordenação, que atribui um estudante. A fila se atualiza sozinha a cada
   15 segundos enquanto a aba está aberta e ao voltar para ela.
3. O estudante vê o atendimento no portal, conduz a orientação, registra as notas e conclui. A pessoa atendida pode dar
   uma nota de 1 a 5.
4. A visão geral da coordenação recalcula os indicadores (pedidos do mês, concluídos, satisfação, fila sem estudante,
   procura por horário e por serviço) direto do banco. Nada é inventado: sem dados, o gráfico fica zerado.

---

## Funcionalidades

### Site público

- Página inicial, sobre o NAF, serviços, guias fiscais, legislação, perguntas frequentes, contato, política de privacidade e termos.
- Agendamento com escolha de serviço, dia e período, respeitando a disponibilidade definida pela coordenação.
- Verificação de elegibilidade (`/eligibility`) e chat com IA para dúvidas rápidas, com pedido de atendimento humano.
- SEO: metadados por página, Open Graph, `sitemap.xml`, `robots.txt` (bloqueia a API e os painéis) e manifesto PWA.
- Favicon e ícones com o losango da Estácio (`src/app/icon.png`, `apple-icon.png`, `favicon.ico`, `public/brand/`).

### Portal do estudante

- **Visão geral**: atendimentos, concluídos, treinamentos, avaliação média, medidor de desempenho, atendimentos por mês
  (com comparação ao ano anterior), mapa de horários, tipos de atendimento e a lista dos seus atendimentos com filtro e busca.
- **Atendimentos**: os pedidos atribuídos, com registro do que foi feito, status e histórico.
- **Aprendizado**: treinamentos obrigatórios e opcionais com progresso, e cursos externos indicados pela coordenação.
- **Desempenho**: análises e relatórios exportáveis.
- **Assistente**: assistente contábil com IA (Gemini) para dúvidas de MEI, IRPF, ICMS, ISS e afins.
- **Conta**: perfil, disponibilidade e troca de senha.
- Cadastro em quatro etapas (`/student-register`) com validação de CPF, força de senha e aviso de LGPD.

### Painel da coordenação

| Grupo | Seções |
|---|---|
| Painel | Visão geral com indicadores reais, medidor de desempenho do núcleo, pedidos por mês, procura por horário, serviços procurados, pedidos recentes e exportação em CSV |
| Atendimentos | Agenda, Orientações fiscais, Histórico, Disponibilidade, Chat (atendimento humano em tempo real) e Links de chat |
| Estudantes | Estudantes (desempenho e formatura), Usuários do chat e Cursos externos |
| Serviços | Catálogo de serviços do NAF |
| Análises | Indicadores (BI), Relatórios (relatório de gestão em PDF, Excel, Word e CSV, e relatório executivo) e Anotações |
| Sistema | Segurança da conta, Backup do banco, Automação fiscal (CSV para Microsoft Forms), Domínio, Código-fonte e Zona de perigo |

A **Zona de perigo** (apagar atendimentos, conferir integridade, ver dados sensíveis) exige um código de 6 dígitos
gerado no servidor e enviado por e-mail ao coordenador. O código vale 10 minutos, libera só a ação pedida e toda
tentativa fica em `audit_logs`. Antes de apagar, o sistema gera um backup e o envia por e-mail.

---

## Design dos painéis (Corbel)

Os dois painéis seguem o system design descrito em `dashboard.md` (arquivo local, fora do Git), portado para
`src/components/corbel/`:

| Arquivo | O que tem |
|---|---|
| `styles.ts` | Tokens `--cb-*`, superfícies de vidro, fundo em malha que se move, quatro paletas em claro e escuro, e a ponte que faz os componentes shadcn (`hsl(var(--x))`) adotarem a paleta ativa |
| `CorbelShell.tsx` | A moldura: dock escuro (à esquerda no desktop, barra inferior no celular), abas em pílula com "Mais", sub-abas de vidro, título que sobe letra a letra, chip ao vivo com odômetro, notificações, aparência (tema e paleta, salvos no navegador) e avisos |
| `primitives.tsx` | KPI, contagem animada, variação, controle segmentado, medidor, barras mensais com lente, mapa de calor, rosca, painel lateral, chave e status |
| `CoordinatorOverview.tsx` | Visão geral da coordenação, alimentada por `GET /api/coordinator/overview` |
| `StudentOverview.tsx` | Visão geral do estudante, calculada a partir de `GET /api/students/dashboard-unified` |
| `ManagementReportExport.tsx` | Exportação do relatório de gestão |

Regras: fonte Urbanist (auto-hospedada via `@fontsource-variable/urbanist`), ícones lucide, animações com `motion`
respeitando `prefers-reduced-motion`, nada de gradiente azul e roxo genérico. Os módulos antigos entram dentro da
moldura com a classe `cb-legacy`, que troca fundos e bordas fixos pelos tokens do Corbel. Testado em 375, 768 e 1440 px.

---

## Arquitetura

```
 Navegador (site, portal do estudante, painel da coordenação) · App Android (Expo)
              │ HTTPS
              ▼
 ┌────────────────────────────────────────┐            ┌─────────────────────────────┐
 │ Vercel: Next.js 14 (App Router)        │  PostgREST │ Supabase                    │
 │ middleware.ts (edge): sessão do        │◄──────────►│ Postgres, 73 tabelas        │
 │ coordenador por cookie HttpOnly (jose) │  chave     │ RLS ligado em todas, sem    │
 │ rotas /api/* (Node): regras, e-mail,   │  secreta   │ políticas para anon: só o   │
 │ relatórios, IA                         │  (servidor)│ servidor lê e escreve       │
 └──────────────┬─────────────────────────┘            └─────────────────────────────┘
                │ SMTP (Gmail)  ·  Gemini (IA)  ·  Microsoft Forms (automação)
                ▼
          e-mails de confirmação, backups e códigos de verificação
```

**Princípios**

- **O navegador nunca fala com o banco.** `src/lib/supabase.ts` só funciona no servidor (lança erro se `window` existir)
  e usa a chave secreta. As telas chamam a API, que valida a sessão e o papel.
- **RLS ligado em todas as tabelas**, sem políticas para `anon` e `authenticated`: a chave pública não lê nem grava nada.
- **Atualização ao vivo sem Realtime**: `src/lib/use-live-refresh.ts` consulta de novo a cada 15 s com a aba visível e ao
  voltar o foco, já que o Realtime dependeria da chave pública com acesso às tabelas.
- **Segredos só no servidor** (variáveis da Vercel). Nada de `NEXT_PUBLIC_` com chave privada.

---

## Um atendimento de ponta a ponta

| Etapa | Onde | Erro típico e o que significa |
|---|---|---|
| 1. Pedido | `POST /api/fiscal-appointments` | 400 = campo obrigatório faltando; horário fora da disponibilidade |
| 2. Confirmação | `src/lib/email.ts` (SMTP) | E-mail não chega = `EMAIL_USER`/`EMAIL_PASS` ausentes ou senha de app revogada |
| 3. Fila | Painel → Agenda (`AppointmentsPanel`) | Lista vazia com pedidos no banco = sessão expirada (401), entre de novo |
| 4. Atribuição | `PUT /api/fiscal-appointments` | 401 sem cookie de coordenador |
| 5. Atendimento | Portal → Atendimentos | 401 = token do estudante vencido (8 h), entrar de novo |
| 6. Conclusão e nota | `fiscal_appointments.status = completed`, `client_satisfaction_rating` | Entra na visão geral na próxima atualização |

---

## Stack

| Camada | Tecnologia |
|---|---|
| App | Next.js 14 (App Router), React 18, TypeScript |
| Interface | Tailwind CSS 3 (+ container queries), shadcn/ui (Radix), lucide-react, motion 12, recharts |
| Banco | Supabase (Postgres + PostgREST), `@supabase/supabase-js` 2, chave secreta só no servidor |
| Sessão | JWT HS256 (`jsonwebtoken` nas rotas, `jose` no middleware de borda), bcrypt para senhas |
| E-mail | nodemailer com Gmail (senha de app) |
| IA | Google Gemini (chat do site e assistente do estudante) |
| Relatórios | PDF, XLSX e DOCX gerados no servidor |
| Hospedagem | Vercel (time `ssistemas`), domínio `naf.ltdestacio.com.br` no registro.br |
| App | Android (Expo), em `apk/` |

---

## Estrutura do repositório

```
naf-contabilidade-estacio/
├── src/
│   ├── app/                     páginas (App Router) e API (app/api/**/route.ts)
│   │   ├── coordinator-dashboard/   painel da coordenação (moldura Corbel + 20 seções)
│   │   ├── student-portal/          portal do estudante
│   │   ├── naf-scheduling/          agendamento público
│   │   ├── api/coordinator/         login, logout, me, overview, danger-zone…
│   │   ├── api/students/            login, dashboard, atendimentos, relatórios…
│   │   ├── icon.png · apple-icon.png · favicon.ico · manifest.ts · robots.ts · sitemap.ts
│   │   └── layout.tsx               metadados, tema, widgets globais
│   ├── components/
│   │   ├── corbel/              design system dos painéis
│   │   ├── coordinator/ admin/  módulos do painel da coordenação
│   │   ├── student/             módulos do portal do estudante
│   │   └── ui/                  shadcn/ui (só tokens do tema, sem cores fixas)
│   ├── lib/                     supabase (servidor), auth-secret, coordinator-session, coordinator-guard, email, use-live-refresh
│   └── middleware.ts            proteção das páginas e APIs da coordenação
├── supabase/migrations/         SQL aplicado no projeto (tabelas novas + RLS)
├── public/brand/                marca da Estácio (SVG e PNGs)
├── doc/                         documentação histórica das funcionalidades
├── scripts/                     utilitários (criação de usuários, checagens); leem tudo do .env
└── apk/                         app Android
```

---

## Banco de dados

Projeto Supabase `gaevnrnthqxiwrdypour`. Tabelas principais:

| Tabela | Para que serve |
|---|---|
| `fiscal_appointments` | Pedidos de orientação: serviço, dados da pessoa, data e período preferidos, status, estudante, nota |
| `students` | Estudantes (senha em bcrypt), curso, semestre, especializações, disponibilidade |
| `coordinator_users` · `coordinator_sessions` · `coordinator_login_logs` | Coordenação, sessões e tentativas de login |
| `naf_services` | Catálogo dos 22 serviços |
| `chat_conversations` · `chat_messages` · `chat_transfer_*` · `chat_notifications` | Chat do site e atendimento humano |
| `student_course_progress` · `external_courses` | Treinamentos e cursos |
| `appointment_attendance_history` · `student_attendance_summary` (view) | Histórico de atendimentos |
| `audit_logs` · `backups` | Auditoria e registro de backups |

A migração `supabase/migrations/20261215120000_tabelas_faltantes_e_rls.sql` cria as tabelas que o código usava e não
existiam, liga o RLS em todas e remove políticas abertas a `anon`, `authenticated` e `public`.

Status gravados em português (`PENDENTE`, `ATIVO`) e em inglês (`pending`, `active`) convivem no banco: a API normaliza
antes de calcular os indicadores.

---

## API

Todas as rotas ficam em `src/app/api`. As principais:

| Rota | Método | Quem pode |
|---|---|---|
| `/api/fiscal-appointments` | `POST` | público (novo pedido) |
| `/api/fiscal-appointments` | `GET` `PUT` `PATCH` `DELETE` | coordenação |
| `/api/coordinator/auth/login` · `logout` · `me` | `POST` · `POST` · `GET` | público · sessão · sessão |
| `/api/coordinator/overview` | `GET` | coordenação |
| `/api/coordinator/danger-zone` | `POST` | coordenação + código por e-mail |
| `/api/naf/management/report` | `GET` | coordenação |
| `/api/students/auth/simple-login` | `POST` | público |
| `/api/students/dashboard-unified` | `GET` | estudante (Bearer) |
| `/api/scheduling/availability` | `GET` público, escrita só coordenação | |
| `/api/chat/*` | variado | público para conversar; coordenação para aceitar, transferir e encerrar |

A lista completa de rotas protegidas está em `src/middleware.ts`.

---

## Usuários e permissões

| Papel | Como entra | Onde chega |
|---|---|---|
| Coordenação | `/coordinator-login` (e-mail e senha) → cookie `naf_coord_session` (HttpOnly, 8 h) | `/coordinator-dashboard` |
| Estudante | `/student-login-simple` → token Bearer (8 h) | `/student-portal` |
| Pessoa atendida | não precisa de conta | site e agendamento |

As páginas antigas `/dashboard/*`, `/coordenador`, `/monitor`, `/naf-management` e `/naf-login` dependiam de NextAuth e
Prisma sem banco configurado. Foram removidas e redirecionam para o painel da coordenação.

---

## Segurança

- RLS em 100% das tabelas; a chave pública não lê nem grava dados.
- Chaves do Supabase rotacionadas em 15/12/2026 para o formato novo (`sb_publishable_…` e `sb_secret_…`).
- Sessão do coordenador em cookie HttpOnly, `Secure` em produção, `SameSite=Lax`, validada no middleware de borda e nas rotas.
- `NEXTAUTH_SECRET`/`JWT_SECRET` obrigatórios (mínimo 32 caracteres): sem segredo o servidor recusa, sem valor padrão.
- Zona de perigo com código de verificação gerado e conferido no servidor (HMAC + desafio assinado de 10 min).
- Cabeçalhos: HSTS, `X-Frame-Options: SAMEORIGIN`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP; sem `X-Powered-By`.
- Removidos: rotas de teste e diagnóstico, o token fixo `test-token-123` aceito pelas APIs do estudante, os dados
  fictícios devolvidos quando o banco falhava, credenciais no bundle do navegador e senhas de e-mail no código.
- `robots.txt` bloqueia `/api` e os painéis.

---

## Configuração e segredos

Nunca commite segredos. Ficam no `.env` local (ignorado pelo Git) e nas variáveis da Vercel. Modelo em `.env.local.example`.

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | chave **secreta** (`sb_secret_…`), só no servidor |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave publicável (`sb_publishable_…`), sem acesso aos dados por causa do RLS |
| `NEXTAUTH_SECRET` · `JWT_SECRET` | assinatura das sessões (o mesmo valor nos dois) |
| `EMAIL_USER` · `EMAIL_PASS` · `SMTP_*` | envio de e-mails (Gmail com senha de app) |
| `DANGER_ZONE_EMAIL` | opcional: para onde vão os avisos da zona de perigo |
| `GEMINI_API_KEY` | IA do chat e do assistente (sem `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_APP_URL` · `NEXT_PUBLIC_BASE_URL` · `NEXTAUTH_URL` | `https://naf.ltdestacio.com.br` |

Arquivos locais que **não** vão para o Git: `.env*`, `supabase.txt`, `contas.txt` (acesso da coordenação), `github.md`,
`dashboard.md` e `backup_*.json`.

---

## Rodar localmente

```bash
npm install
cp .env.local.example .env      # preencha com as chaves do projeto
npm run dev                     # http://localhost:3000
npm run build && npm start      # igual à produção
```

Em disco exFAT, o macOS cria arquivos `._*` que quebram o build (inclusive dentro de `node_modules`). Antes de buildar:

```bash
find . -name '._*' -delete
```

---

## Publicar

```bash
vercel --prod --yes --scope ssistemas
```

O domínio `naf.ltdestacio.com.br` é um CNAME no registro.br apontando para a Vercel, verificado pelo TXT
`_vercel.ltdestacio.com.br`. Depois do deploy, rode o checklist abaixo.

---

## App Android

O APK em `apk/` (Expo) foi feito quando o banco era lido direto com a chave pública. Com o RLS ligado e as chaves
antigas desativadas, ele precisa passar a usar a API do site (`/api/students/*`) para voltar a funcionar.

---

## Testes e checklist de entrega

```bash
npm run build                                           # precisa terminar sem erro
curl -I https://naf.ltdestacio.com.br                   # 200
curl -I https://naf.ltdestacio.com.br/coordinator-dashboard   # 307 para /coordinator-login sem sessão
curl -s -o /dev/null -w '%{http_code}' https://naf.ltdestacio.com.br/api/coordinator/overview   # 401
curl -s -o /dev/null -w '%{http_code}' -H 'Authorization: Bearer test-token-123' \
  https://naf.ltdestacio.com.br/api/students/dashboard-unified                                  # 401
```

Depois: entrar como coordenação, abrir cada grupo do painel, testar tema claro e escuro e o celular (375 px).

---

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| Build falha com `slice is not valid mach-o file` | Arquivos `._*` do macOS em `node_modules`: `find . -name '._*' -delete` |
| Painel volta para o login sem parar | Cookie expirado; o login agora consulta `/api/coordinator/auth/me` antes de redirecionar |
| Lista vazia com dados no banco | Sessão vencida (401) ou chave secreta ausente na Vercel |
| E-mail não sai | Senha de app do Gmail revogada; gere outra e atualize `EMAIL_PASS` |
| Indicador zerado | Não há dados no período; os números vêm direto do banco |

---

## Perguntas frequentes

**Os números do painel são reais?** Sim. `GET /api/coordinator/overview` calcula tudo de `fiscal_appointments`,
`students`, `naf_services` e `chat_conversations` no momento da consulta.

**Como troco a senha da coordenação?** Pelo painel, em Sistema → Segurança.

**Posso mudar as cores do painel?** Sim, pelo botão de paleta no dock (Oceano, Pastel, Sálvia ou Mono). A escolha fica no navegador.

---

## Versões e novidades

**15/12/2026**: migração para a Vercel do time `ssistemas`; painéis da coordenação e do estudante refeitos no design
Corbel; visão geral com indicadores reais; RLS em todas as tabelas e rotação das chaves; sessão da coordenação em cookie
HttpOnly; 2FA real na zona de perigo; remoção de rotas de teste, painéis duplicados e credenciais expostas; novo cadastro
do estudante; favicon e ícones da Estácio; correção do menu do login do estudante.

---

## Licença

MIT. Veja [LICENSE](LICENSE).
