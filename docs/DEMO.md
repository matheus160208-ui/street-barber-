# Demonstração privada

A demo é o mesmo código com `DEMO_MODE=true`. O proxy do servidor (`src/proxy.ts`):

- exige senha (hash PBKDF2-SHA256, 210 mil iterações; nunca a senha em texto) antes de qualquer página;
- grava um cookie `httpOnly` assinado (HMAC) que expira junto com a demo (no máximo 7 dias por acesso);
- bloqueia `/admin` e `/auth` (404) — o painel não fica exposto;
- envia `X-Robots-Tag: noindex` em tudo e serve um `robots.txt` que bloqueia indexação;
- limita tentativas de senha por IP;
- após `DEMO_EXPIRES_AT`, mostra “demonstração expirada” para todos.

## Configurar

1. `npm run demo:hash` → digite a senha da demo (não aparece na tela). Copie `DEMO_PASSWORD_HASH` e `DEMO_COOKIE_SECRET`.
2. No projeto da demo na Vercel, defina:
   ```
   DEMO_MODE=true
   DEMO_PASSWORD_HASH=...
   DEMO_COOKIE_SECRET=...
   DEMO_EXPIRES_AT=2027-01-31T23:59:00-03:00
   ```
   e as variáveis públicas do Supabase (pode apontar para o mesmo banco — o painel fica bloqueado na demo).
3. Para prorrogar ou encerrar, altere `DEMO_EXPIRES_AT` e faça *Redeploy*. Para invalidar todos os acessos já
   concedidos, troque `DEMO_COOKIE_SECRET`.

## Endereço `streetcompany.vercel.app`

O subdomínio `*.vercel.app` vem do nome do projeto; só é possível usar `streetcompany` se o nome estiver livre na
Vercel no momento da criação (a disponibilidade só se confirma ao criar o projeto).

**Plano:** a política da Vercel limita o Hobby a uso não comercial. Uma demonstração feita para vender o projeto
pode ser considerada uso comercial; o caminho seguro é hospedar a demo num time **Pro** (do desenvolvedor ou do
cliente). A proteção por senha nativa da Vercel é recurso pago; por isso a demo usa a proteção própria descrita acima,
que funciona em qualquer plano.
