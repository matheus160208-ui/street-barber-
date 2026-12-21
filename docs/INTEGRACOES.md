# Integrações avaliadas

## CashBarber

- **Situação:** não foi encontrada API pública nem documentação para desenvolvedores do CashBarber (busca em dez/2026).
- **Implementado:** todos os botões de agendamento abrem `https://cashbarber.com.br/streetcompanybarbearia/login`
  (editável em Configurações). Não há calendário próprio, simulação, scraping nem dados inventados.
- **Próximo passo, se o cliente quiser indicadores** (agendamentos, serviços mais procurados, horários de pico): pedir
  ao CashBarber, pela conta da barbearia, acesso oficial (API ou exportação) com documentação e autorização por escrito.
  Com isso, um módulo de indicadores pode ser adicionado ao Dashboard.

## Avaliações do Google

- **Implementado:** cadastro manual de depoimentos reais no painel (nome, nota opcional, texto, origem, link, data),
  com aprovação, ativação/desativação, ordenação e confirmação obrigatória de que o depoimento é real e autorizado.
  O site também mostra o botão “Ver no Google” quando o link do Perfil da Empresa é informado.
- **Integração automática possível:** Google Places API (New) — retorna no máximo 5 avaliações por local, exige chave de
  API com faturamento ativo e tem regras de exibição/atribuição e de armazenamento. Não foi implementada por exigir
  conta e cobrança do cliente; pode ser adicionada depois com autorização.
