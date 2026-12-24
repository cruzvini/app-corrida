# ADR 0269: Na faixa, o que passou mostra só o sinal, e o que vem mostra a distância

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0252](0252-faixa-e-listas-so-com-texto.md) (medida, "km", número riscado e nomes na faixa), [ADR 0260](0260-situacao-por-treino-verde-e-amarelo.md) (só "a marca nunca fica coberta" e "não feito aparece sempre"), [ADR 0263](0263-faixa-que-anda-e-marca-junto-do-numero.md) (lugar da marca e uma marca por treino em fila) e [ADR 0265](0265-a-linha-desenha-a-outra-atividade.md) (ícone na faixa)
- **Mantém:** [ADR 0258](0258-outras-semanas-no-hoje.md) (outras semanas) e, do ADR 0260, a situação de cada treino, as cores e a regra de não depender só da cor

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

### Detalhes fechados na entrega 004

- **Principal:** corrida antes de outra atividade, mesmo não feita. Entre dois do mesmo tipo, o que não está "não feito"; no empate, a ordem do plano.
- **O segundo treino aparece em todo dia que tem dois**, inclusive sem corrida. **Se ele é uma corrida, o desenho é uma figura correndo.** Sem ela, longão previsto e leve não feito no mesmo dia pareceriam um longão não feito.
- **Mais de dois treinos no dia:** a faixa mostra dois. É a única exceção a "não feito aparece sempre". Os outros ficam no leitor de tela, na folha do dia e no Plano.
- **O sinal pode ficar atrás da barra de abas no meio da rolagem.** Com o Hoje rolado até o fim, a coluna inteira fica acima dela.
- **O leitor de tela segue a ordem da faixa:** principal, segundo e os que ela não mostra.
- **"km" não volta com letra grande.** Antes, voltava a partir de 130%.
- **Entre 100 e 130% de letra, as sete colunas ficam no tamanho padrão.** Com 124%, "Sáb 26" encostava em "Dom 27", e "Descanso" entrava em "Longão". A partir de 130%, a semana rola por dentro e tudo cresce.

Descartado: **tirar todos os nomes**, que deixaria tiros e leve iguais; e **só dia, número e sinal, com o dia tocado por extenso embaixo**, que pede um toque a mais para saber o que vem e repete o treino que já está no alto.

## Consequências

- A faixa cai de 190 para 148 de altura, e sobra mais tela para o treino de hoje.
- **Não dá mais para ver na faixa quantos km eram num dia que passou.** Isso fica no detalhe, na folha do dia e no Plano.
- Quem enxerga sabe que a segunda atividade é musculação, mas não se é de superiores ou inferiores. O leitor de tela, a folha do dia e o Plano dizem.
- A figura correndo não diz qual é a segunda corrida. O leitor de tela e a folha do dia dizem.
- Quem usa a letra entre 100 e 130% não vê as colunas crescerem. O cabeçalho e o texto da semana sem os dias crescem.
- Ícone pequeno sem sinal passa a querer dizer "previsto". O [ADR 0217](0217-atividade-fora-do-plano.md) usa o mesmo desenho para atividade fora do plano e precisa ser revisto no épico do Strava.
