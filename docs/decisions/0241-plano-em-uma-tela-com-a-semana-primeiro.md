# ADR 0241: Plano em uma tela só, com a semana atual primeiro

- **Status:** Aceita (revisada pelo ADR 0261)
- **Data:** 2026-12-22
- **Revisa:** [ADR 0081](0081-tela-inicial-do-plano.md), [ADR 0082](0082-fases-em-faixa-com-rolagem.md), [ADR 0083](0083-detalhe-do-plano.md), [ADR 0167](0167-card-do-objetivo.md), [ADR 0168](0168-faixa-de-fases.md), [ADR 0170](0170-linhas-de-semana.md) e [ADR 0173](0173-cabecalho-do-detalhe-do-plano.md)
- **Complementa:** [ADR 0171](0171-grafico-de-volume-semanal.md) e [ADR 0236](0236-replanejar-por-regras-sem-ia.md)

## Contexto

O Plano desenhado são duas telas. A inicial põe objetivo, fases e semanas anteriores antes da semana atual, que é o que a pessoa mais consulta. A segunda repete o objetivo e as fases para mostrar o gráfico de volume. As fases aparecem com nome de treinador ("Construção", "Específica") e sem explicação.

## Decisão

- **Uma tela só**, nesta ordem: objetivo, semana atual por dia, próxima semana recolhida, plano inteiro e mudanças no plano. O detalhe do plano deixa de existir.
- **Plano inteiro** junta o gráfico de volume e a lista de semanas, agrupada por fase. Cada fase tem uma frase que diz para que serve. A faixa horizontal de fases sai.
- Botão **"Mudar o plano"** junto do objetivo, com três caminhos: a data do objetivo, a semana mais leve e as outras respostas.
- Dia com dois treinos mostra duas linhas, cada uma com o próprio toque.
- "Feito" soma a distância prevista dos treinos marcados (RN-38), e a tela diz isso.

## Consequências

- A semana atual aparece sem rolar.
- Menos uma tela para construir e testar.
- Num plano longo a lista cresce: as semanas passadas ficam recolhidas numa linha.
