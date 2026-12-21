# Entrega e transferência para as contas do cliente

Modelo: pagamento único; o cliente fica dono de código, contas e dados.

## Contas que devem estar no nome do cliente

1. **GitHub** (ou GitLab): repositório privado com o código. Transferir em *Settings → Transfer ownership*.
2. **Supabase**: criar a organização no e-mail da barbearia. Se o projeto foi criado em outra conta, usar
   *Project Settings → General → Transfer project* para a organização do cliente.
3. **Netlify**: conta (team) do cliente; importar o repositório e cadastrar as variáveis, ou transferir o site em
   *Project configuration → General → Transfer project*.
4. **Domínio**: Registro.br no CPF/CNPJ do cliente; apontar o DNS para a Netlify.
5. **E-mail do administrador**: endereço controlado pela barbearia (recebe a recuperação de senha).

## Checklist de entrega

- [ ] Código no repositório do cliente, com este README e a pasta `docs/`
- [ ] Banco criado com a migração e o seed; RLS ativo (Supabase → Advisors sem alertas de segurança)
- [ ] Cadastro público desativado no Supabase; URLs de redirecionamento configuradas
- [ ] Administrador criado pelo próprio cliente (ver INSTALACAO.md, seção 3), senha definida por ele
- [ ] Variáveis de ambiente cadastradas na Netlify e segredos do GitHub Actions configurados; nenhuma chave em arquivos do repositório
- [ ] Logo original instalada; endereço, preços e durações confirmados no painel e publicados
- [ ] Domínio apontado; Search Console verificado; sitemap enviado
- [ ] Chaves usadas durante o desenvolvimento **rotacionadas** (Supabase → API Keys) após a transferência
- [ ] Desenvolvedor removido das contas do cliente ao fim da garantia

## Garantia técnica (30 dias)

Correção de defeitos no que foi entregue, por 30 dias a partir da publicação. Não inclui manutenção contínua, novas
funcionalidades, conteúdo, nem custos de serviços de terceiros.
