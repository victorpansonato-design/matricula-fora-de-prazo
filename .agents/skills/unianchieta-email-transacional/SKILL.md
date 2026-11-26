---
name: unianchieta-email-transacional
description: Cria e revisa modelos de e-mail, avisos no app, prévias no estúdio e a decisão da coordenação por e-mail no sistema de Matrícula Fora de Prazo da UniAnchieta.
license: Proprietary
metadata:
   owner: unianchieta-cx
   version: "1.0"
---

# Comunicações da UniAnchieta

Os 16 modelos, os destinatários e os endereços provisórios estão em `src/features/comunicacoes/lib/catalogo.ts`. Preserve a declaração literal, as regras de disparo e o assunto com prioridade alta exigido pela especificação para a Coordenação. Confirme os contratos em `docs/ESPECIFICACAO-TI.md`.

## Mensagem

- Use `EmailBanner` com `src/assets/brand/unianchieta-logo-email-360w.png`, PNG transparente exibido a 180 × 45 px sobre azul com filete amarelo. O texto alternativo é “UniAnchieta”. Para um serviço real de envio, a instituição deve fornecer a URL HTTPS absoluta da imagem.
- Mostre a ação, o prazo e o curso antes da íntegra jurídica. Para a Secretaria, identifique o arquivo a conferir e o destino de arquivamento. Preserve os textos jurídicos e as variáveis `{{CHAVE}}`.
- O corpo tem até 600 px, texto alinhado à esquerda, fonte de sistema de 16 px e entrelinha de 24 px. Faça a prévia em tela estreita e com imagens bloqueadas. A mensagem precisa continuar identificável pelo remetente e pelo assunto.
- Para cada e-mail escreva um preheader que acrescente contexto ao assunto. O bloco `link` representa uma ação principal com URL e texto independentes. O renderer usa link HTML, tabela de apresentação e estilos em linha para essa ação. Preserve as informações institucionais e o contato do rodapé.
- No push, procure títulos com até 40 caracteres e corpo com até 110 após substituir as variáveis de exemplo. Coloque a explicação no detalhe do aviso e nomeie o destino do link.

## Decisão por e-mail

Aprovar e Negar têm a mesma área de toque. O motivo da negativa usa o schema existente, aparece uma única vez e é preservado após uma falha. No processo pendente, passe ao preview a Promise da mutação. Mostre o recibo apenas após a confirmação local. Durante a gravação, impeça reenvio. No histórico, use `somenteLeitura`. No estúdio, a exceção explícita `somenteLeitura={false}` permite simular a decisão com dados de exemplo.

A prévia exibe o destino dos links provisórios em diálogo. O retorno leva ao controle acionado ou ao assunto após uma decisão já registrada. Mantenha `?modelo=` e `?canal=push` compartilháveis.

## Verificação

Rode `npm test -- tests/components/email-preview.test.tsx`. Percorra a assinatura, a negativa com recuperação, o histórico e a troca de canal pelo teclado. Para validar entrega e renderização no Outlook de produção, será necessário um serviço de envio autorizado e clientes reais. A pesquisa do produto está em `docs/proximo-nivel/referencias/04-pesquisa-astra.md`.
