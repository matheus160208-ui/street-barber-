# Serviços externos e custos

Valores e regras consultados em dezembro/2026 nas páginas oficiais; confirme antes de contratar, pois mudam.

| Serviço | Para quê | Plano recomendado | Custo aproximado | Observações |
|---|---|---|---|---|
| **Vercel** | Hospedagem do site e do painel | **Pro** | US$ 20/mês por membro | O Hobby (grátis) é restrito a uso **pessoal e não comercial**; site de empresa exige Pro. Hobby pode ser pausado ao exceder limites. |
| **Supabase** | Banco PostgreSQL, login, imagens | Free para começar; **Pro** recomendado em produção | Free: US$ 0 · Pro: a partir de US$ 25/mês | Free: 500 MB de banco, 1 GB de arquivos, 2 projetos, e **pausa projetos com pouca atividade por uma semana** (o site deixaria de carregar até reativar). Pro não pausa e tem backups diários. |
| **Domínio .com.br** | Endereço próprio | Registro.br | ~R$ 40/ano | Registrado no CPF/CNPJ do cliente. |
| **SMTP** (opcional, recomendado) | E-mails de recuperação de senha | Resend / Brevo (planos grátis) | R$ 0 no volume do painel | O e-mail padrão do Supabase tem limite baixo de envios. |
| **CashBarber** | Agendamento | Contrato atual da barbearia | — | Apenas link (sem API pública encontrada). |
| **WhatsApp / Instagram** | Contato | — | R$ 0 | Links diretos (wa.me / instagram.com). |
| Google Places API (opcional) | Importar avaliações do Google | Pago por uso, exige cartão | Varia | Não implementado; ver INTEGRACOES.md. |

Fontes: [Vercel — Hobby plan](https://vercel.com/docs/plans/hobby) · [Vercel — Fair use](https://vercel.com/docs/limits/fair-use-guidelines) ·
[Supabase — Pricing](https://supabase.com/pricing) · [Supabase — pausa de projetos grátis](https://supabase.com/kb/faqs/platform/free-project-pausing).

## Uso estimado do projeto

- Banco: poucos MB (textos, histórico e snapshots JSON).
- Arquivos: depende das fotos da galeria; as imagens são servidas otimizadas (AVIF/WebP) pelo Next.
- O site público é cacheado e só consulta o banco ao publicar ou a cada hora.

## Não incluído

Sem módulos financeiros, faturamento ou gestão de assinantes (conforme escopo). A adesão aos planos acontece pelo WhatsApp.
