# ADR 0252: Faixa de 7 dias e listas só com texto, sem silhueta

- **Status:** Aceita (revisada pelos ADRs 0260, 0263, 0265 e 0269)
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0240](0240-marcar-e-mudar-o-treino-onde-ele-aparece.md) (texto da faixa) e [ADR 0242](0242-a-linha-do-treino.md) (silhuetas da semana)

## Contexto

O usuário não gostou da silhueta de cada treino na faixa e escolheu a opção "Só texto", com distância, nome curto e marca. O ADR 0240 tinha tirado a abreviação, e o UX desta entrega pedia a faixa sem texto. Vale a escolha dele. A mesma prancha mostrava o Plano com a distância em número.

## Decisão

- **Cada dia:** dia da semana, número, medida, nome curto e marca de situação.
- **Nome curto é palavra, não abreviação:** "Tiros", "Acelera", "Ritmo", "Força", "Bike". O nome completo fica nas outras telas e no leitor de tela, que volta a dizer a medida.
- **Situação por forma:** visto em disco cheio, X em círculo vazado com o número riscado, "?" em círculo cheio e meio círculo para dois treinos com situações diferentes.
- **Hoje** é a coluna em `topo`, com a palavra "Hoje".
- **A silhueta sai também** do Plano, do antes e depois, do próximo treino e dos pendentes. No Plano, a distância vai para a direita, em número grande.

Descartado: um símbolo para treino puxado, que devolveria à faixa um desenho para aprender. O nome já diz.

## Consequências

- Perde-se a comparação de tamanho de olho; o número grande a substitui em parte.
- Superiores e inferiores são os dois "Força" na faixa.
- Dezena com decimal aparece sem "km" na faixa, com a letra padrão.
- A faixa passa de 112 para 132 de altura, ou 149 com dois treinos no mesmo dia.
- A linha do treino fica só no Hoje e no detalhe, e a do plano, no gráfico.
