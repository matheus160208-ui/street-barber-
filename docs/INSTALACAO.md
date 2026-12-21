# Instalação, banco de dados e publicação

## 1. Supabase (banco, autenticação e arquivos)

1. Crie um projeto em <https://supabase.com> (região **South America (São Paulo)**). Guarde a senha do banco num gerenciador de senhas.
2. **SQL Editor** → cole e execute, nesta ordem:
   1. `supabase/migrations/20261221000000_initial.sql` (tabelas, RLS, auditoria, bucket `media`)
   2. `supabase/seed.sql` (conteúdo inicial: os seis planos, contatos, horários, textos)
3. **Authentication → Sign In / Providers → Email**: mantenha e-mail/senha ativo e **desative “Allow new users to sign up”** (não há cadastro público).
4. **Authentication → URL Configuration**:
   - Site URL: o endereço do site (ex.: `https://streetcompany.com.br`)
   - Redirect URLs: `https://SEU-DOMINIO/auth/confirm` e `http://localhost:3000/auth/confirm`
5. **Authentication → Emails → Reset password** — troque o link do modelo por:
   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/nova-senha
   ```
   (faça o mesmo em **Invite user** com `type=invite`).
6. **Project Settings → API Keys**: copie *Project URL*, a chave **publishable** e a chave **secret** para o `.env.local`.

> O envio de e-mails padrão do Supabase tem limite baixo de mensagens por hora. Para recuperação de senha confiável
> em produção, configure um SMTP próprio em Authentication → Emails → SMTP (ex.: Resend, Brevo).

## 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha. Nada disso vai para o Git (`.env*` está no `.gitignore`).

| Variável | Onde é usada |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | SEO, sitemap, links de e-mail |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Leitura pública e sessão do painel (protegidas por RLS) |
| `SUPABASE_SECRET_KEY` | **Só servidor**: limite de tentativas de login e script do admin |
| `RATE_LIMIT_PEPPER` | Anonimiza e-mail/IP no registro de tentativas |
| `ADMIN_IDLE_MINUTES` | Encerramento por inatividade (padrão 120) |
| `GOOGLE_SITE_VERIFICATION` | Meta tag do Search Console (opcional) |
| `DEMO_*` | Apenas no projeto da demonstração (ver DEMO.md) |

## 3. Administrador único

```powershell
npm run admin:create -- email-do-dono@exemplo.com
```

O script registra o usuário como único administrador e imprime um **link de uso único** para definir a senha
(mín. 12 caracteres, letras e números). Nenhuma senha é digitada pelo script nem fica no código.
Depois, a troca de senha e “Sair de todos os dispositivos” ficam em **Configurações → Conta**; a recuperação, em
“Esqueci minha senha” na tela de login.

## 4. Primeira publicação

1. Entre em `/admin`, confira **Configurações** (endereço só aparece quando marcado como confirmado).
2. Ajuste preços/durações em **Serviços** (vazios aparecem como “Consulte”).
3. **Publicação e histórico → Publicar**. Até a primeira publicação o site mostra o conteúdo inicial.

## 5. Logo

A logo original fornecida está em `public/brand/logo-street-company.png` (PNG 1536×1024, cópia idêntica, byte a byte). Para trocar por outro arquivo oficial, substitua-o e atualize `src/lib/brand.ts` com caminho, largura e
altura reais. O arquivo é usado sem alteração (sem recolorir/distorcer). Sem ele, o site mostra só o nome em texto.

## 6. Vercel

1. Importe o repositório Git na Vercel (Framework: Next.js; comandos padrão).
2. Cadastre as variáveis de ambiente (Production). `NEXT_PUBLIC_SITE_URL` = domínio final.
3. Deploy. Depois, em **Domains**, aponte o domínio próprio.
4. Em Supabase → URL Configuration, inclua o domínio final.

**Plano:** a Vercel restringe o plano Hobby (gratuito) a uso pessoal e não comercial — o site de uma empresa exige o
plano **Pro**. Detalhes em [CUSTOS-E-SERVICOS.md](CUSTOS-E-SERVICOS.md).

## 7. Google Search Console

1. Adicione a propriedade do domínio (verificação por DNS, recomendada) ou use a meta tag via `GOOGLE_SITE_VERIFICATION`.
2. Envie `https://SEU-DOMINIO/sitemap.xml`.
3. Crie/reivindique o **Perfil da Empresa no Google** com o endereço confirmado e informe o link em Configurações.
SEO não garante posição em buscas; os dados estruturados (`HairSalon`) só incluem o endereço depois de confirmado.

## 8. Verificação antes de publicar

```powershell
npm run check
npm start   # em outro terminal: npm run test:e2e
```
