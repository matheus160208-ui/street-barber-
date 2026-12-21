-- GERADO por scripts/generate-seed.ts — não edite à mão.
-- Conteúdo inicial: apenas dados fornecidos pelo cliente. Idempotente (não sobrescreve edições).

insert into public.site_settings (id, data) values (1, '{"businessName":"Street Company Barbearia","whatsappNumber":"5544999117528","whatsappDisplay":"(44) 99911-7528","instagramHandle":"streetcompanybarbearia","cashbarberUrl":"https://cashbarber.com.br/streetcompanybarbearia/login","address":{"street":"","number":"","complement":"","district":"","city":"Umuarama","state":"PR","postalCode":"","confirmed":false},"googleBusinessUrl":"","hours":[{"label":"Segunda a sexta","days":["Mo","Tu","We","Th","Fr"],"opens":"09:00","closes":"20:00"},{"label":"Sábado","days":["Sa"],"opens":"09:00","closes":"19:00"}],"socialLinks":[],"seo":{"title":"Street Company Barbearia | Barbearia em Umuarama-PR","description":"Barbearia em Umuarama-PR: corte masculino, barba e os planos Street Unlimited e Street Week. Agende seu horário online."}}'::jsonb) on conflict (id) do nothing;

insert into public.content_sections (key, data) values ('hero', '{"visible":true,"eyebrow":"Umuarama, PR","title":"MAIS QUE BARBEARIA.\nUMA EXPERIÊNCIA STREET.","subtitle":"Corte, barba e planos de assinatura. Agende online em poucos cliques.","body":"","ctaLabel":"AGENDAR HORÁRIO","secondaryCtaLabel":"CONHECER OS PLANOS","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('about', '{"visible":true,"eyebrow":"","title":"ESTILO É CULTURA.","subtitle":"","body":"Na Street Company o visual é tratado com a mesma atenção que a cultura urbana dá a cada detalhe: precisão na máquina, acabamento limpo e um ambiente feito para quem leva o próprio estilo a sério.","ctaLabel":"","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('services', '{"visible":true,"eyebrow":"","title":"O CORTE CERTO PARA CADA ESTILO.","subtitle":"Escolha o serviço e agende direto pelo CashBarber.","body":"","ctaLabel":"AGENDAR","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('plans', '{"visible":true,"eyebrow":"","title":"ENTRE PARA A STREET.","subtitle":"Dois jeitos de manter o visual em dia: Street Unlimited e Street Week.","body":"","ctaLabel":"QUERO FAZER PARTE DA STREET.","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('gallery', '{"visible":true,"eyebrow":"","title":"TRABALHOS E AMBIENTE.","subtitle":"","body":"","ctaLabel":"","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('reviews', '{"visible":true,"eyebrow":"","title":"QUEM PASSOU PELA CADEIRA.","subtitle":"","body":"","ctaLabel":"","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('location', '{"visible":true,"eyebrow":"","title":"COLA NA STREET.","subtitle":"","body":"","ctaLabel":"","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('contact', '{"visible":true,"eyebrow":"","title":"FALA COM A GENTE.","subtitle":"Dúvidas sobre planos e horários pelo WhatsApp. Agendamentos pelo CashBarber.","body":"","ctaLabel":"CHAMAR NO WHATSAPP","secondaryCtaLabel":"AGENDAR HORÁRIO","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;
insert into public.content_sections (key, data) values ('footer', '{"visible":true,"eyebrow":"","title":"","subtitle":"","body":"Street Company Barbearia — Umuarama, PR.","ctaLabel":"","secondaryCtaLabel":"","image":null,"imageAlt":""}'::jsonb) on conflict (key) do nothing;

insert into public.plans (family, modality, name, price_cents, conditions, position) values ('unlimited', 'corte', 'Street Unlimited Corte', 8990, 'Uso ilimitado nos dias em que a barbearia estiver aberta, conforme a modalidade.', 1) on conflict (family, modality) do nothing;
insert into public.plans (family, modality, name, price_cents, conditions, position) values ('unlimited', 'barba', 'Street Unlimited Barba', 8990, 'Uso ilimitado nos dias em que a barbearia estiver aberta, conforme a modalidade.', 2) on conflict (family, modality) do nothing;
insert into public.plans (family, modality, name, price_cents, conditions, position) values ('unlimited', 'corte_barba', 'Street Unlimited Corte + Barba', 16990, 'Uso ilimitado nos dias em que a barbearia estiver aberta, conforme a modalidade.', 3) on conflict (family, modality) do nothing;
insert into public.plans (family, modality, name, price_cents, conditions, position) values ('week', 'corte', 'Street Week Corte', 7490, 'Uso ilimitado de segunda a quarta, todas as modalidades.', 4) on conflict (family, modality) do nothing;
insert into public.plans (family, modality, name, price_cents, conditions, position) values ('week', 'barba', 'Street Week Barba', 7490, 'Uso ilimitado de segunda a quarta, todas as modalidades.', 5) on conflict (family, modality) do nothing;
insert into public.plans (family, modality, name, price_cents, conditions, position) values ('week', 'corte_barba', 'Street Week Corte + Barba', 15490, 'Uso ilimitado de segunda a quarta, todas as modalidades.', 6) on conflict (family, modality) do nothing;

-- Serviços conhecidos (preço e duração a confirmar no painel). Só insere se a tabela estiver vazia.
do $$ begin
  if not exists (select 1 from public.services) then
    insert into public.services (category, name, position) values ('cortes', 'Corte', 1);
    insert into public.services (category, name, position) values ('barba', 'Barba', 2);
    insert into public.services (category, name, position) values ('combos', 'Corte + Barba', 3);
  end if;
end $$;

insert into public.gallery_categories (name, slug, position) values ('Cortes', 'cortes', 1) on conflict (slug) do nothing;
insert into public.gallery_categories (name, slug, position) values ('Barba', 'barba', 2) on conflict (slug) do nothing;
insert into public.gallery_categories (name, slug, position) values ('Ambiente', 'ambiente', 3) on conflict (slug) do nothing;
