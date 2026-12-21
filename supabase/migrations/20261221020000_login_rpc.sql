-- Street Company Barbearia — limite de tentativas de login sem chave secreta
-- O site registra e consulta tentativas por estas duas funções; a tabela
-- login_attempts continua fechada a leituras e escritas diretas.
-- As chaves são SHA-256 de e-mail/IP com um "pepper" que só o servidor conhece,
-- então quem chama as funções não consegue descobrir nem bloquear contas alheias.

create or replace function public.record_login_attempts(p_keys text[], p_success boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_keys is null or cardinality(p_keys) = 0 or cardinality(p_keys) > 4 then
    raise exception 'chaves inválidas';
  end if;
  if exists (select 1 from unnest(p_keys) k where k !~ '^[0-9a-f]{64}$') then
    raise exception 'chaves inválidas';
  end if;
  insert into public.login_attempts (key_hash, success)
  select k, p_success from unnest(p_keys) k;
  if random() < 0.05 then
    delete from public.login_attempts where at < now() - interval '2 days';
  end if;
end;
$$;

create or replace function public.recent_login_attempts(p_keys text[])
returns table (key_hash text, success boolean, at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select a.key_hash, a.success, a.at
  from public.login_attempts a
  where a.key_hash = any (p_keys[1:4])
    and a.at > now() - interval '15 minutes'
  order by a.at desc
  limit 40;
$$;

revoke all on function public.record_login_attempts(text[], boolean) from public;
revoke all on function public.recent_login_attempts(text[]) from public;
grant execute on function public.record_login_attempts(text[], boolean) to anon, authenticated, service_role;
grant execute on function public.recent_login_attempts(text[]) to anon, authenticated, service_role;
