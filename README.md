# Street Company Barbearia — site e painel

Site comercial (Umuarama-PR) com abertura cinematográfica, Planos Street, galeria e avaliações administráveis,
e um painel administrativo próprio com rascunho → pré-visualização (desktop e celular) → publicação e histórico.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Supabase (PostgreSQL, Auth, Storage, RLS) · Netlify (plano gratuito).
Dependências de produção: `next`, `react`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `server-only`.

## Estrutura

```
src/app/(site)/page.tsx          Site público (lê só a última versão PUBLICADA)
src/app/admin/(painel)/*         Painel: dashboard, editor, serviços, planos, galeria, conteúdo, avaliações, configurações, histórico
src/app/admin/login|recuperar-senha|nova-senha   Autenticação (sem cadastro público)
src/app/admin/preview            Pré-visualização do rascunho (só admin)
src/app/admin/_actions/*         Server Actions (validação Zod + verificação de admin em cada ação)
src/app/auth/confirm             Links de convite/recuperação do Supabase
src/app/demo-acesso + api/demo-acesso   Demonstração privada com senha
src/proxy.ts                     Sessão do painel, inatividade, bloqueio da demo, noindex
src/components/site/*            Abertura, menu, seções, cartões 3D
src/lib/site/*                   Esquemas, conteúdo inicial, links (WhatsApp/CashBarber), SEO
supabase/migrations/*.sql        Tabelas, RLS, auditoria, storage
supabase/seed.sql                Conteúdo inicial (gerado de src/lib/site/defaults.ts)
scripts/                         create-admin, demo-password-hash, generate-seed
tests/unit · tests/db · tests/e2e
docs/                            Guias de instalação, publicação, demo, custos e transferência
```

## Rodar localmente

Requisitos: Node 22.18+ (testado no 26), npm, e um projeto Supabase.

```powershell
npm install
copy .env.example .env.local   # preencha as chaves do Supabase
npm run dev                    # http://localhost:3000
```

Sem as variáveis do Supabase o site público abre com o conteúdo inicial e o painel mostra o aviso de configuração.

Configuração do banco, do administrador e da publicação: **[docs/INSTALACAO.md](docs/INSTALACAO.md)**.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Testes unitários (preços, links, limite de login, criptografia da demo, validação de imagem) |
| `npm run test:db` | Migração + seed + RLS num PostgreSQL embutido (PGlite) |
| `npm run test:e2e` | Navegador (Playwright/Python) desktop, celular e movimento reduzido — exige o site rodando |
| `npm run check` | lint + typecheck + testes + build |
| `npm run admin:create -- email` | Opcional (exige a chave secret): cria o administrador e imprime o link para definir a senha |
| `npm run demo:hash` | Gera o hash da senha da demonstração |
| `npm run db:seed:generate` | Regenera `supabase/seed.sql` |

## Como o painel altera o site

1. Toda edição grava no **rascunho** (tabelas do Supabase), com auditoria automática (quem, quando, antes/depois).
2. **Pré-visualizar** renderiza o site com o rascunho (desktop e celular lado a lado no editor).
3. **Publicar** grava um snapshot em `releases` e invalida o cache — o site público passa a mostrar a nova versão.
4. **Histórico** lista versões e alterações; é possível republicar uma das 10 últimas versões.

## Documentação

- [docs/INSTALACAO.md](docs/INSTALACAO.md) — banco, admin, variáveis, Netlify, domínio, Search Console
- [docs/DEMO.md](docs/DEMO.md) — demonstração privada com senha e validade
- [docs/CUSTOS-E-SERVICOS.md](docs/CUSTOS-E-SERVICOS.md) — serviços externos, planos e limites verificados
- [docs/TRANSFERENCIA.md](docs/TRANSFERENCIA.md) — entrega às contas do cliente e garantia
- [docs/INTEGRACOES.md](docs/INTEGRACOES.md) — CashBarber e avaliações do Google
- [docs/SEGURANCA.md](docs/SEGURANCA.md) — autenticação, RLS, sessões, cabeçalhos
- [docs/PENDENCIAS.md](docs/PENDENCIAS.md) — o que depende de confirmação do cliente
