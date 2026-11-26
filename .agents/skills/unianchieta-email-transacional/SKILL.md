---
name: unianchieta-email-transacional
description: Cria e revisa os e-mails transacionais, pushes e prévias estilo Outlook/app do sistema de Matrícula Fora de Prazo da UniAnchieta. Use ao editar templates, assuntos, preheaders, o banner com a logo, botões de aprovação, a landing da decisão por e-mail ou a tela "E-mails e push". Não use para telas do painel.
license: Proprietary
metadata:
   owner: unianchieta-cx
   version: "0.1"
---

# E-mail transacional UniAnchieta

Código: `src/features/comunicacoes/` (catálogo `lib/catalogo.ts`, renderização `lib/render.ts` + `components/rich-text.tsx`, prévia `components/email-preview.tsx`, banner `components/email-banner.tsx`, push `components/push-preview.tsx`, landing `components/decisao-landing.tsx`).

## Logo

- Use a **logo real**: `assets/unianchieta-logo-transparente.png` (440×111, PNG transparente com contorno branco; funciona sobre o azul da marca). Versão para e-mail 2× em `assets/unianchieta-logo-email-360w.png` (exibir a 180 px de largura).
- Substitua a recriação em texto `UniAnchietaWordmark`. Copie o arquivo para `src/assets/brand/` e importe pelo Vite.
- Sempre `alt="UniAnchieta"`, `width` e `height` explícitos. Em produção, o HTML do e-mail usa URL absoluta HTTPS hospedada (não base64 nem SVG; o suporte a SVG em clientes de e-mail é baixo).
- Não distorça, não recolora e não aplique sombra. Se o contraste num fundo específico falhar, use um chip branco atrás da logo ou peça ao marketing a versão negativa oficial.
- O balão "Grupo Anchieta: tradição e inovação!" não pode competir com a logo; avalie removê-lo ou movê-lo para o rodapé.

## Regras do e-mail

1. Largura máxima de 600 px; corpo de 16 px com entrelinha 1,5; alinhado à esquerda, **nunca justificado**.
2. Assunto diz a ação; preheader completa o assunto (não repete).
3. **Uma** ação principal por e-mail, em botão bulletproof (funciona no Outlook), com texto que diz o que acontece ("Assinar declaração").
4. A ação vem **antes** de textos longos. A declaração jurídica: resumo de 1–2 linhas + botão; a íntegra abaixo ou na página de assinatura. **O texto legal não muda.**
5. Coordenação: Aprovar e Negar com o mesmo peso de tamanho, cores semânticas e texto (nunca só cor); prazo e SLA explícitos.
6. Funciona com imagens bloqueadas (texto alternativo, cor de fundo no banner) e em modo escuro (logo transparente com contorno, sem fundo branco chapado).
7. Rodapé com remetente institucional, motivo do envio e contato.
8. Respeite o markdown limitado do motor de envio; o que a prévia mostra precisa ser possível de enviar.

## Push

Título ≤ ~40 caracteres, corpo ≤ ~110, verbo de ação, sem jargão interno ("efetivação", "AVA" só quando o aluno conhece o termo).

## Fontes

`docs/proximo-nivel/referencias/03-email-acessibilidade-dados-e-skills.md` (seção A e checklist 1).
