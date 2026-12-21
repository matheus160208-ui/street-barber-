# Segurança

- **Sem credenciais no código.** Chaves só em variáveis de ambiente; `.env*` fora do Git. O site não usa a chave
  secreta do Supabase: tudo passa pela chave pública, limitada pelo RLS e por GRANTs explícitos.
- **Autenticação:** Supabase Auth (e-mail/senha), sem cadastro público. Administrador único registrado em `admin_users`.
- **Login:** mensagem genérica de erro; bloqueio após 5 falhas em 15 min por e-mail **e** por IP (hash SHA-256 com
  pepper obrigatório; a tabela fica fechada e o site só registra/consulta por duas funções do banco que validam o formato); usuários que não são admin são desconectados.
- **Sessão:** cookies `httpOnly` do `@supabase/ssr`, JWT validado no servidor (`getClaims`) no proxy e em cada
  página/ação; encerramento por inatividade (`ADMIN_IDLE_MINUTES`); “sair de todos os dispositivos”; troca de senha
  encerra as outras sessões.
- **Autorização em camadas:** proxy → layout do painel → cada Server Action (`requireAdminAction`) → **RLS** no banco
  (`is_admin()`), testada em `tests/db/rls.test.ts`.
- **Validação no servidor:** Zod em todas as entradas; imagens validadas pela assinatura dos bytes (JPG/PNG/WebP/AVIF,
  até 8 MB) — SVG e outros formatos são recusados; nomes de arquivo gerados pelo servidor.
- **Storage:** bucket `media` com leitura pública e escrita apenas por admin (RLS em `storage.objects`).
- **Auditoria:** gatilhos gravam toda criação/alteração/exclusão e publicação em `change_log` (usuário, antes, depois).
- **Cabeçalhos:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`,
  HSTS; `/admin` com `noindex`.
- **Demonstração:** ver DEMO.md.
