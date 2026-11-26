# Matrícula fora de prazo · UniAnchieta

## Executar

- Instale as dependências com `npm ci`. Inicie o Vite com `npm run dev` e abra `/matricula-fora-de-prazo/`. Outra porta pode ser indicada com `-- --port 5188`.
- Execute `npm run typecheck`, `npx tsc -p tsconfig.app.json --noEmit`, `npm run lint`, `npm test` e `npm run build`. O tsconfig da raiz referencia os projetos. A chamada explícita verifica os fontes do app.
- Para inspecionar o cache TanStack em desenvolvimento, habilite `VITE_QUERY_DEVTOOLS=true`. Para trocar perfil use **Acessar como**. Aparência oferece os temas claro, escuro e do sistema.

## Estrutura e contratos

React, TypeScript e Vite. `src/features/<domínio>` contém apresentação e API pública em `index.ts`. Camadas externas importam pela API pública. Os componentes compartilhados ficam em `src/components/ui`, o shell em `src/layout` e as páginas em `src/pages`.

As jornadas rodam sobre dados locais simulados. Preserve schemas, assinaturas e comentários `Endpoint:` dos serviços, a máquina de transições e seus testes. Preserve as permissões, o recorte por perfil e curso, a íntegra jurídica e os endereços existentes. A folha de processo usa `?id=`, os filtros ficam na URL e os protótipos de laboratório exigem ADMIN.

## Interface e comunicações

Consulte as skills [Anchieta UI](.agents/skills/anchieta-ui-next/SKILL.md) e [e-mail transacional](.agents/skills/unianchieta-email-transacional/SKILL.md) antes de editar a respectiva superfície. O [briefing](docs/proximo-nivel/README.md), a [direção](docs/proximo-nivel/04-direcao.md), o [sistema de design](docs/proximo-nivel/05-sistema-de-design.md) e a [especificação de negócio](docs/ESPECIFICACAO-TI.md) documentam as decisões.

O CSS institucional está em `public/anchieta-tokens.css` e as transições em `src/lib/motion.ts`. Compare os resultados no navegador com as [capturas da base](docs/proximo-nivel/assets/prints-sistema/) e os [roteiros de QA](docs/proximo-nivel/qa/).
