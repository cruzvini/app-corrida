# ADR 0269: Na faixa, o que passou mostra só o sinal, e o que vem mostra a distância

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0252](0252-faixa-e-listas-so-com-texto.md) (medida, "km", número riscado e nomes na faixa), [ADR 0263](0263-faixa-que-anda-e-marca-junto-do-numero.md) (lugar da marca e uma marca por treino em fila) e [ADR 0265](0265-a-linha-desenha-a-outra-atividade.md) (ícone na faixa)
- **Mantém:** [ADR 0258](0258-outras-semanas-no-hoje.md) (outras semanas) e [ADR 0260](0260-situacao-por-treino-verde-e-amarelo.md) (situação de cada treino)

## Contexto

O usuário achou os dias com dois treinos poluídos. Um dia chegava a nove peças: dois sinais, dia, número, distância, "km", dois nomes e um risco, com o sinal a quatro linhas do treino dele. Ele comparou três opções e escolheu esta.

## Decisão

- **Cada dia responde uma pergunta só.** Treino respondido, ou de dia que passou, mostra o **sinal** grande. Treino que ainda vem mostra a **distância** ou, sem corrida, o ícone da atividade.
- **Dia e número na mesma linha** ("Seg 1"). Hoje é só "Hoje".
- **Um nome curto só**, o do treino principal.
- **A segunda atividade vira um ícone pequeno** embaixo do nome, com o sinal dela ao lado.
- **Saem da faixa** o "km", o risco, o segundo nome e a fila de sinais do alto. "min" fica, porque é a exceção.
- O X do não feito passa a traço forte.
- O leitor de tela continua dizendo dia, treino, distância e situação dos dois treinos.

Descartado: **tirar todos os nomes**, que deixaria tiros e leve iguais; e **só dia, número e sinal, com o dia tocado por extenso embaixo**, que pede um toque a mais para saber o que vem e repete o treino que já está no alto.

## Consequências

- A faixa cai de 190 para 148 de altura, e sobra mais tela para o treino de hoje.
- **Não dá mais para ver na faixa quantos km eram num dia que passou.** Isso fica no detalhe, na folha do dia e no Plano.
- Quem enxerga sabe que a segunda atividade é musculação, mas não se é de superiores ou inferiores. O leitor de tela, a folha do dia e o Plano dizem.
