# Serviços externos e custos

Valores e regras consultados em dezembro/2026 nas páginas oficiais; confirme antes de contratar, pois mudam.

| Serviço | Para quê | Plano recomendado | Custo aproximado | Observações |
|---|---|---|---|---|
| **Netlify** | Hospedagem do site e do painel | **Free** | US$ 0 | A Netlify informa que o plano grátis pode ser usado em projetos comerciais. Limite de 300 créditos/mês; um site deste porte tende a ficar bem abaixo. Se exceder, é preciso esperar o mês seguinte ou contratar um plano pago. |
| Vercel (alternativa) | Hospedagem | Pro | US$ 20/mês | O Hobby (grátis) é restrito a uso **pessoal e não comercial**; por isso não é a opção gratuita escolhida. |
| **Supabase** | Banco PostgreSQL, login, imagens | **Free** | US$ 0 (Pro: a partir de US$ 25/mês) | Free: 500 MB de banco, 1 GB de arquivos, 2 projetos, sem backups diários, e **pausa projetos com pouca atividade por uma semana**. O projeto inclui uma tarefa gratuita no GitHub que lê o banco a cada 3 dias para evitar a pausa, e o site mostra o conteúdo inicial se o banco estiver indisponível. |
| Domínio .com.br (opcional) | Endereço próprio | Registro.br | ~R$ 40/ano | Único custo, e só se desejado; sem ele o endereço é `NOME.netlify.app`. |
| GitHub | Código e tarefa que mantém o banco ativo | Free | US$ 0 | Repositório privado; a tarefa usa segundos dos minutos gratuitos do GitHub Actions. |
| **SMTP** (opcional, recomendado) | E-mails de recuperação de senha | Resend / Brevo (planos grátis) | R$ 0 no volume do painel | O e-mail padrão do Supabase tem limite baixo de envios. |
| **CashBarber** | Agendamento | Contrato atual da barbearia | — | Apenas link (sem API pública encontrada). |
| **WhatsApp / Instagram** | Contato | — | R$ 0 | Links diretos (wa.me / instagram.com). |
| Google Places API (opcional) | Importar avaliações do Google | Pago por uso, exige cartão | Varia | Não implementado; ver INTEGRACOES.md. |

Fontes: [Netlify — plano grátis](https://www.netlify.com/blog/introducing-netlify-free-plan.md) · [Netlify — planos por créditos](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [Netlify — Next.js](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) ·
[Vercel — Hobby plan](https://vercel.com/docs/plans/hobby) · [Vercel — Fair use](https://vercel.com/docs/limits/fair-use-guidelines) ·
[Supabase — Pricing](https://supabase.com/pricing) · [Supabase — pausa de projetos grátis](https://supabase.com/kb/faqs/platform/free-project-pausing).

## Uso estimado do projeto

- Banco: poucos MB (textos, histórico e snapshots JSON).
- Arquivos: depende das fotos da galeria; as imagens são servidas otimizadas (AVIF/WebP) pelo Next.
- O site público é cacheado e só consulta o banco ao publicar ou a cada hora.

## Não incluído

Sem módulos financeiros, faturamento ou gestão de assinantes (conforme escopo). A adesão aos planos acontece pelo WhatsApp.
