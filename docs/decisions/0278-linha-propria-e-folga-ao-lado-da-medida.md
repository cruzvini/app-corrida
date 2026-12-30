# ADR 0278: "Não feito" pode abrir uma linha própria na corrida, e a folga ao lado da medida cai para 8

- **Status:** Aceita
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0274](0274-situacao-no-alto-do-treino.md) (lista de lugares e folga)
- **Mantém:** a peça (palavra em 26 e sinal de 22), à direita, e nada embaixo da linha cheia

## Contexto

O ADR 0274 reservava a linha própria à outra atividade. "Corrida e caminhada" com "Não feito" e letra um pouco maior não cabe em nenhum dos três lugares da corrida (P-502 da entrega 005). A folga de 12 vinha de "Esporte com feito", um problema de nome sem seta, e valia também ao lado do número, onde não há essa leitura.

## Decisão

- **A linha própria é o último recurso também na corrida**, só com "Não feito" (RN-119).
- **A folga é de 8 ao lado da medida** (número com unidade, ou "Hoje não tem corrida.") e depois da seta. Continua em **12** só depois de um nome sem seta.

Descartado: **reservar o espaço no treino previsto**, que mudaria a tela de todo dia por um caso raro; **encolher a peça ou abreviar "Não feito"**; e **folga de 4**, que ainda não resolve em 375 e cola o sinal na unidade.

## Consequências

- Em 390 e 393, "Não feito" cabe sem linha própria nas durações que o plano gera hoje.
- Em 375 e 360, a linha própria continua em algumas letras entre 111 e 130%, inclusive 123,5%, que é um tamanho do iPhone.
- Na outra atividade, a linha própria começa no mesmo tamanho de letra ou um pouco depois.
