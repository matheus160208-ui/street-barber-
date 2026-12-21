# Instalação, banco de dados e publicação

## 1. Supabase (banco, autenticação e arquivos)

1. Crie um projeto em <https://supabase.com> (região **South America (São Paulo)**). Guarde a senha do banco num gerenciador de senhas.
2. **SQL Editor** → cole e execute, nesta ordem:
   1. `supabase/migrations/20261221000000_initial.sql` (tabelas, RLS, auditoria, bucket `media`)
   2. `supabase/migrations/20261221010000_grants.sql` (permissões: projetos novos do Supabase não liberam as tabelas sozinhos)
   3. `supabase/migrations/20261221020000_login_rpc.sql` (limite de tentativas de login sem chave secreta)
   4. `supabase/seed.sql` (conteúdo inicial: os seis planos, contatos, horários, textos)

   Se o editor avisar que as tabelas ficarão sem RLS, escolha **Run and enable RLS** (o arquivo já ativa o RLS; o aviso é só do detector).
3. **Authentication → Sign In / Providers → Email**: mantenha e-mail/senha ativo e **desative “Allow new users to sign up”** (não há cadastro público).
4. **Authentication → URL Configuration**:
   - Site URL: o endereço do site (ex.: `https://streetcompany.com.br`)
   - Redirect URLs: `https://SEU-DOMINIO/auth/confirm**` e `http://localhost:3000/auth/confirm**`
5. **Sem SMTP próprio** o Supabase não deixa editar os modelos de e-mail. Tudo bem: com o modelo padrão a recuperação
   de senha funciona, desde que o link do e-mail seja aberto **no mesmo navegador** em que a recuperação foi pedida.
   **Com SMTP próprio** (recomendado, ver abaixo), em **Authentication → Emails → Reset password** troque o link por
   (assim o link funciona em qualquer aparelho):
   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/nova-senha
   ```
   (faça o mesmo em **Invite user** com `type=invite`).
6. **Project Settings → API Keys**: copie *Project URL* e a chave **publishable** para o `.env.local`. O site não usa a
   chave **secret**; não é preciso copiá-la.

> O envio de e-mails padrão do Supabase tem limite baixo de mensagens por hora. Para recuperação de senha confiável
> em produção, configure um SMTP próprio em Authentication → Emails → SMTP (ex.: Resend, Brevo).

## 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha. Nada disso vai para o Git (`.env*` está no `.gitignore`).

| Variável | Onde é usada |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | SEO, sitemap, links de e-mail |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Leitura pública e sessão do painel (protegidas por RLS) |
| `SUPABASE_SECRET_KEY` | Opcional: só para o script `npm run admin:create` |
| `RATE_LIMIT_PEPPER` | **Obrigatório**, 32+ caracteres aleatórios: protege o limite de tentativas de login |
| `ADMIN_IDLE_MINUTES` | Encerramento por inatividade (padrão 120) |
| `GOOGLE_SITE_VERIFICATION` | Meta tag do Search Console (opcional) |
| `DEMO_*` | Apenas no projeto da demonstração (ver DEMO.md) |

## 3. Administrador único

Sem chave secreta, pelo painel do Supabase:

1. **Authentication → Users → Add user → Create new user**: e-mail do dono, senha criada por ele
   (mín. 12 caracteres, letras e números) e **Auto Confirm User** marcado.
2. **SQL Editor** → marque esse usuário como o administrador único:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'email-do-dono@exemplo.com';
   ```

Alternativa com a chave secret no `.env.local`: `npm run admin:create -- email-do-dono@exemplo.com`, que imprime um
link de uso único para definir a senha.
Depois, a troca de senha e “Sair de todos os dispositivos” ficam em **Configurações → Conta**; a recuperação, em
“Esqueci minha senha” na tela de login.

## 4. Primeira publicação

1. Entre em `/admin`, confira **Configurações** (endereço só aparece quando marcado como confirmado).
2. Ajuste preços/durações em **Serviços** (vazios aparecem como “Consulte”).
3. **Publicação e histórico → Publicar**. Até a primeira publicação o site mostra o conteúdo inicial.

## 5. Logo

A logo original fornecida está em `public/brand/logo-street-company.png` (PNG 1536×1024, cópia idêntica, byte a byte). Para trocar por outro arquivo oficial, substitua-o e atualize `src/lib/brand.ts` com caminho, largura e
altura reais. O arquivo é usado sem alteração (sem recolorir/distorcer). Sem ele, o site mostra só o nome em texto.

## 6. Hospedagem na Netlify (gratuita)

1. Em netlify.com, entre com o GitHub → **Add new project → Import an existing project** → escolha o repositório.
   As configurações de build vêm do `netlify.toml` (não altere).
2. **Environment variables**: cadastre as variáveis do `.env.local` (`RATE_LIMIT_PEPPER` marcada como *secret*;
   a chave secret do Supabase não é necessária). `NEXT_PUBLIC_SITE_URL` = endereço final do site.
3. **Deploy**. O endereço inicial é `NOME.netlify.app` (o nome se escolhe em *Project configuration → Change project name*).
4. Domínio próprio (opcional): *Domain management → Add a domain*.
5. Em Supabase → URL Configuration, inclua o endereço final (`https://NOME.netlify.app/auth/confirm`).

A cada envio (push) para a branch `main` no GitHub, a Netlify publica a nova versão sozinha.

**Manter o banco gratuito ativo:** no GitHub, em *Settings → Secrets and variables → Actions*, crie
`SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`. A tarefa `.github/workflows/supabase-keepalive.yml` lê o banco a cada
3 dias para o Supabase Free não pausar o projeto. Se ainda assim o banco ficar fora do ar, o site mostra o conteúdo
inicial em vez de uma página de erro e volta ao normal sozinho em poucos minutos depois que o banco voltar.

**Alternativa paga:** o projeto também roda na Vercel sem mudanças, mas o plano gratuito dela (Hobby) é restrito a
uso não comercial; para a barbearia seria o Pro. Detalhes em [CUSTOS-E-SERVICOS.md](CUSTOS-E-SERVICOS.md).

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
