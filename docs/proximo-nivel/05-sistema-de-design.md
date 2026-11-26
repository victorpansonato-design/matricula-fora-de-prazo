# Sistema de design · Expediente

## Identidade

O produto usa a marca oficial no shell e nas mensagens. A versão transparente preserva o contorno azul das letras sobre as superfícies dos dois temas. O filete amarelo de 36 × 3 px acompanha o título da página. Na navegação, a posição atual se distingue pelo fundo e pelo traço na margem. Contagens de fila são texto secundário.

## Adotar em outro sistema

1. Como ADMIN, abra **Laboratório → Baixar tokens CSS**. A aplicação disponibiliza o [mesmo arquivo que importa no build](../../public/anchieta-tokens.css).
2. Carregue o arquivo uma vez no documento. Aplique a classe `dark` no elemento raiz ao trocar de tema. Os componentes consomem os papéis semânticos. O CSS funciona com ou sem Tailwind.
3. Reserve `--primary` para ações, navegação e foco, `--accent` para a assinatura e `--destructive` para falha ou atraso acompanhados de texto e ícone. A identidade institucional, os cinzas azulados e as superfícies usam OKLCH.
4. Copie nomes ou exemplos pelo Laboratório. Para reproduzir os componentes React, use as primitivas de [interface](../../src/components/ui/) e a [tabela de status](../../src/features/processos/lib/status-apresentacao.ts). Para o e-mail, use a [skill de comunicações](../../.agents/skills/unianchieta-email-transacional/SKILL.md).

```css
@import "./anchieta-tokens.css";

body {
  font-family: var(--anchieta-sans);
  background: var(--canvas);
  color: var(--foreground);
}
.painel {
  padding: var(--space-block);
  border-radius: var(--radius-panel);
  background: var(--primary-soft);
}
.prazo { font-variant-numeric: tabular-nums; }
```

## Tipografia, espaço e material

| Papel | Token | Uso |
| --- | --- | --- |
| Página | `--type-page` | Título único, fluido entre 1,85 e 2,6 rem |
| Seção | `--type-section` | Um grupo de dados ou trabalho |
| Corpo | `--type-body` | Texto de leitura contínua |
| Apoio | `--type-meta` | Identificação breve, prazo e metadados |
| Identificador | `--anchieta-mono` | RA, protocolo e ID |
| Superfícies | `--shell`, `--canvas`, `--surface`, `--primary-soft` | Moldura, área de leitura, agrupamento neutro e trabalho do dia |
| Espaço | `--space-inline`, `--space-block`, `--row-height` | Intervalos reutilizáveis dentro de linhas e entre regiões |
| Material | `--radius`, `--radius-panel`, `--elevation-panel` | Controles, grupos e superfícies elevadas |

Segoe UI Variable, Segoe UI e a sans do dispositivo formam a pilha local. A primeira pintura usa a fonte disponível no equipamento, sem requisição de webfont. Os valores numéricos das filas e dos painéis usam algarismos tabulares. A densidade acompanha o papel da tela. No celular, os controles principais têm espaço para o toque. A fila desktop favorece comparação.

## Componentes

- **Cabeçalho de página e grupo.** O H1 orienta a chegada. Um H2 nomeia o trabalho ou conjunto de dados. Descrições informam prazo, escopo ou instrução quando isso muda a ação.
- **Posse e prazo.** O componente `StatusBadge` combina ícone e texto. Aluno assina, coordenação decide, responsável efetiva, AVA libera. Acesso liberado, pedido negado e cancelado encerram o percurso. O prazo é um dado separado e só adquire vermelho se houver atraso.
- **Fila de trabalho.** A entrada e o prazo comum sobem ao cabeçalho do grupo. A linha traz os dados que permitem escolher o pedido. Um botão com nome acessível abre o passaporte. O foco retorna à origem ao fechar.
- **Passaporte.** Cabeçalho com aluno e protocolo copiável, lista de campos com pares `dt/dd`, atividade por data e próxima ação ao alcance. A etapa do processo e o perfil controlam quais ações aparecem.
- **Estados.** A leitura de uma lista anuncia carregamento imediatamente. O skeleton entra após 150 ms. O erro tem recuperação, a ausência de itens explica a fila e a conclusão identifica o resultado. Um envio em andamento bloqueia repetição. Uma falha mantém os dados disponíveis para nova tentativa.
- **Comando.** Ctrl/Cmd K abre busca por RA, nome ou protocolo, destinos permitidos e mudança de tema. As decisões sobre alunos exigem entrar na jornada correspondente.
- **Comunicações.** Apresentar logo, assunto, destinatário, ação e íntegra preservada. No estúdio, diferenciar a mensagem simulada de um envio e o recibo de uma decisão em andamento.

## Movimento

O [módulo de movimento](../../src/lib/motion.ts) define 120 ms para confirmação breve, 200 ms para entrada, 140 ms para saída e 260 ms para conclusão expressiva. O Laboratório reproduz mudança de detalhe, atualização de fila e confirmação. Cada exemplo oferece a versão reduzida. A preferência do dispositivo também vale nas demonstrações.

Na fila, a mudança de posição explica a saída de um pedido. No detalhe, a transição mantém o vínculo com o processo aberto. Na conclusão, o ícone acompanha uma mensagem que permanece legível. O estado de negócio, o foco e a ação seguinte independem da duração da animação.
