# Pesquisa complementar

Páginas abertas em 26 de novembro de 2026. Cada referência orienta uma decisão que pode ser verificada na interface.

| Fonte | O que observar | Aplicação no sistema |
| --- | --- | --- |
| [GOV.UK Design System · Confirmation pages](https://design-system.service.gov.uk/patterns/confirmation-pages/) | O recibo reúne resultado, referência da transação e a pessoa ou área que assume a etapa seguinte. | Na decisão por e-mail, o protocolo identifica a solicitação. Após aprovação, o texto nomeia o responsável pela efetivação. O recibo aparece depois que o registro local termina. |
| [GOV.UK Design System · Summary list](https://design-system.service.gov.uk/components/summary-list/) | O HTML de exemplo associa cada nome ao valor com `dt` e `dd`. O agrupamento se mantém na leitura linear. | Usar a mesma ordem de leitura no recibo, nos dados da matrícula e no passaporte. A largura decide quando o valor passa para a linha de baixo. |
| [W3C APG · Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Abertura move o foco para o conteúdo. Tab percorre o diálogo, Escape fecha e o foco volta à origem ou ao próximo ponto lógico. | O motivo da negativa recebe foco na entrada. Ao voltar, a origem é o botão do e-mail. Se a decisão já foi registrada, o assunto da mensagem recebe foco. |
| [Mailchimp · Accessibility in Email Marketing](https://mailchimp.com/help/accessibility-in-email-marketing/) | Estrutura de leitura linear, links que nomeiam o destino e informações essenciais em texto atendem tanto leitores de tela quanto clientes que bloqueiam imagens. | Manter prazo e assinatura como texto HTML. A logo recebe texto alternativo. A íntegra continua disponível na mesma mensagem, abaixo da ação. |
| [W3C · Focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | Cabeçalhos e rodapés fixos podem cobrir o componente que recebe foco. | Verificar a posição da ação ao navegar por Tab dentro do detalhe e a restauração à origem após Escape. |
| [GOV.UK · Task list](https://design-system.service.gov.uk/components/task-list/) | A associação entre a tarefa, a descrição e o status continua disponível na leitura por teclado. | Manter um responsável e um verbo na linha e agrupar informações idênticas de cada entrada. |
| [Motion · Accessibility](https://motion.dev/docs/react-accessibility) | A configuração global de movimento reduzido suprime transformações e animações de layout. | Configurar Motion na raiz e prever uma variante de opacidade nos exemplos do Laboratório. |
