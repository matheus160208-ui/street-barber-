-- Street Company Barbearia — permissões das tabelas
-- Projetos novos do Supabase não concedem acesso automático às tabelas do schema
-- public: cada papel precisa de GRANT explícito. O GRANT só abre a porta; quem
-- decide QUAIS linhas cada um vê ou altera continua sendo o RLS da migração inicial.

-- Visitantes do site: apenas a versão publicada.
grant select on public.releases to anon;

-- Usuários logados (o RLS restringe tudo a administradores).
grant select on public.admin_users to authenticated;
grant select, insert, update, delete on
  public.site_settings,
  public.content_sections,
  public.services,
  public.plans,
  public.gallery_categories,
  public.gallery_items,
  public.reviews
to authenticated;
grant select, insert on public.releases to authenticated;
grant select on public.change_log to authenticated;

-- Servidor (chave secreta): limite de tentativas de login e criação do administrador.
grant select, insert, delete on public.login_attempts to service_role;
grant select, insert, update, delete on public.admin_users to service_role;
grant select on public.releases to service_role;
grant usage on all sequences in schema public to authenticated, service_role;
