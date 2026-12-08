# Matrícula fora de prazo · UniAnchieta

## Executar

- Instale as dependências com `npm ci`. Inicie o Vite com `npm run dev` e abra `/matricula-fora-de-prazo/`. Outra porta pode ser indicada com `-- --port 5188`.
- Execute `npm run typecheck`, `npx tsc -p tsconfig.app.json --noEmit`, `npm run lint`, `npm test` e `npm run build`. O tsconfig da raiz referencia os projetos. A chamada explícita verifica os fontes do app.
- Para inspecionar o cache TanStack em desenvolvimento, habilite `VITE_QUERY_DEVTOOLS=true`. Para trocar perfil use **Acessar como**. A coordenação não acessa o sistema: aprova ou nega pelos botões do e-mail no Outlook. Aparência alterna claro (sol) e escuro (lua) com revelação circular; sem escolha salva, o tema segue o sistema.

## Estrutura e contratos

React, TypeScript e Vite. `src/features/<domínio>` contém apresentação e API pública em `index.ts`. Camadas externas importam pela API pública. Os componentes compartilhados ficam em `src/components/ui`, o shell em `src/layout` e as páginas em `src/pages`.

As jornadas rodam sobre dados locais simulados. Preserve schemas, assinaturas e comentários `Endpoint:` dos serviços, a máquina de transições e seus testes. Preserve as permissões, o recorte por perfil, a íntegra jurídica e os endereços existentes. A folha de processo usa `?id=` e os filtros ficam na URL. Os popups do portal são a aba `?aba=popups` de Vínculos encerrados; `/popups` redireciona para ela. Códigos de entrada: Presencial 2027/1 e 2027/2, Híbrido 2027/21 a 2027/24, EAD 2027/71 a 2027/74. O calendário guarda o período (EAD e Híbrido compartilham datas) e `codigoEntrada`/`rotuloEntrada` derivam o código de cada modalidade.

## Interface e comunicações

Consulte as skills [Anchieta UI](.agents/skills/anchieta-ui-next/SKILL.md) e [e-mail transacional](.agents/skills/unianchieta-email-transacional/SKILL.md) antes de editar a respectiva superfície. O [briefing](docs/proximo-nivel/README.md), a [direção](docs/proximo-nivel/04-direcao.md), o [sistema de design](docs/proximo-nivel/05-sistema-de-design.md) e a [especificação de negócio](docs/ESPECIFICACAO-TI.md) documentam as decisões.

O CSS institucional está em `public/anchieta-tokens.css` e as transições em `src/lib/motion.ts`. Compare os resultados no navegador com as [capturas da base](docs/proximo-nivel/assets/prints-sistema/) e os [roteiros de QA](docs/proximo-nivel/qa/).
