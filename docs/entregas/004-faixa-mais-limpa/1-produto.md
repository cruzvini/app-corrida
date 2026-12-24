# 1. Produto: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Base:** `1-produto.md` da [001](../001-meu-plano-no-celular/1-produto.md), da [002](../002-blocos-workout-e-cores/1-produto.md) e da [003](../003-ajustes-da-validacao/1-produto.md). O que não aparece aqui continua valendo. Medidas e desenho estão no [pedido](pedido.md).

## Escopo

A faixa do Hoje responde uma pergunta por dia: no que passou ou já tem resposta, **como foi**; no que ainda vem, **o que é e quanto**. O usuário escolheu a opção B, e este parecer só fecha as regras dela. Muda o que a faixa mostra. Não mudam o plano, as marcações, os dados salvos, as outras telas nem o jeito de andar pelas semanas.

## Regras de negócio

- **RN-94. Uma pergunta por dia.** O destaque do dia depende da situação do treino principal (RN-95). (ADR 0269; muda a RN-77 e a RN-88)

  | Treino principal | Destaque |
  |---|---|
  | Corrida prevista, de hoje ou futura | a distância, sem "km"; na corrida e caminhada, o tempo, com "min" |
  | Outra atividade prevista, de hoje ou futura | o ícone dela |
  | Feito, não feito ou sem resposta | só o sinal, sem distância nem ícone |

  - Vale a **situação**, não a data: treino futuro que a pessoa tirou mostra o não feito, e treino de hoje já marcado mostra o sinal.
  - O destaque acompanha a situação na hora. Desmarcar o de hoje, ou devolver ao plano um treino tirado, traz a distância de volta. Desmarcar um de dia passado mostra "sem resposta". Quando o dia vira, o previsto de ontem passa a "sem resposta" (RN-35).
- **RN-95. Qual é o principal.** (**nova**: o ADR só trata de uma corrida com outra atividade, e o app permite outros casos)
  1. Corrida vem antes de outra atividade, **mesmo não feita**.
  2. Entre duas corridas, ou entre duas outras atividades, a que não está "não feita" vem antes. Se empatar, vale a ordem do plano.

  Motivo do item 2: quem tira o leve de sexta e passa o longão para lá fica com duas corridas no dia. Sem a regra, a faixa pode mostrar o não feito do leve e esconder o longão que a pessoa vai correr.
- **RN-96. O segundo treino.** Aparece menor, com o sinal dele se não for previsto. Vale para **todo** dia com dois treinos, inclusive duas outras atividades sem corrida, e não só corrida com outra atividade. (ADR 0269; alcance **novo**, exigido pela RN-87)
  - Se o segundo é uma corrida não feita, o sinal é obrigatório. O desenho que o acompanha, se houver, é de Design.
  - **Mais de dois treinos no dia** (só acontece quando a pessoa tirou um e passou outro para lá): a faixa mostra dois, o principal e, entre os outros, primeiro o que não está "não feito". O restante fica no leitor de tela, na folha do dia e no Plano. (**nova**: três não cabem, e o que ainda vale importa mais do que o que saiu)
- **RN-97. Um nome só.** O nome curto do principal, destacado se for puxado, em qualquer situação. O segundo treino não tem nome na faixa. (ADR 0269; muda a RN-77)
- **RN-98. Situação de cada treino.** Continua a RN-87: feito, não feito e sem resposta têm formas diferentes, previsto não tem sinal e nada depende só da cor. Mudam dois pontos:
  - "Não feito aparece sempre" vale para os dois treinos mostrados. A única exceção é o dia com mais de dois (RN-96).
  - O sinal deixa de ficar junto do número do dia. O que se garante agora: nenhum sinal é cortado ou coberto dentro da coluna, e **rolando o Hoje até o fim, a coluna inteira fica acima da barra de abas**. (ADR 0269; muda a RN-87)
- **RN-99. Dia sem treino.** (RN-89, sem mudança no que se diz)
  - Descanso diz "Descanso", sem destaque.
  - "Sem plano" e "App fechado" continuam escritos por inteiro. A regra de um nome só é para treinos e não corta essas frases. Nenhum dos dois vira "Descanso".
  - Semana ainda sem os dias detalhados mantém o texto que já tem.
- **RN-100. O que saiu da faixa continua a um toque.** A distância do treino que passou e o nome do segundo treino estão no detalhe ou na folha do dia, e no Plano. Tocar continua como na RN-90: um treino abre o detalhe; dois **ou mais** abrem a escolha. (ADRs 0069 e 0269)
- **RN-101. O leitor de tela diz tudo.** Data, nome completo, distância ou tempo, se é puxado e a situação de **todos** os treinos do dia, inclusive os que a faixa não mostra. O texto de hoje não perde nada. (ADR 0269, RN-77)
- **RN-102. Mesma forma em toda semana.** Na letra padrão, a altura da faixa e a linha de cada informação são as mesmas em qualquer dia e semana, com um, dois ou nenhum treino. Marcar um treino não move os vizinhos. (pedido; ADR 0263)

## Critérios de aceitação

**O que passou e o que vem**
- **CA-110.** Dada uma corrida de 7 km de um dia passado, feita ou não feita, quando vejo a faixa, então vejo o sinal e o nome curto, e não vejo a distância.
- **CA-111.** Dada uma corrida de um dia passado sem resposta, quando vejo a faixa, então vejo o sinal de sem resposta, e não o de não feito.
- **CA-112.** Dado um longão previsto de 12,5 km no domingo, quando vejo a faixa, então vejo 12,5 e "Longão" destacado, sem "km" e sem sinal. Numa corrida e caminhada de 34 min, vejo "34 min".
- **CA-113.** Dado o limiar de hoje, de 7,5 km, quando marco como feito, então o sinal toma o lugar da distância. Quando desmarco, 7,5 volta.
- **CA-114.** Dado um leve previsto para amanhã, quando digo que não vou fazer, então a faixa mostra não feito nesse dia. Quando devolvo ao plano, a distância volta.
- **CA-115.** Dado um treino de hoje sem marcação e o app aberto, quando o dia vira, então ele passa a mostrar sem resposta, e a distância some.

**Dois treinos ou mais**
- **CA-116.** Dado um dia passado com leve não feito e superiores feito, quando vejo a faixa, então vejo o não feito em destaque, "Leve", e a segunda atividade menor com o sinal de feito. "Superior" não aparece.
- **CA-117.** Dado hoje com corrida feita e superiores previsto, quando vejo a faixa, então vejo o sinal da corrida e a segunda atividade sem sinal.
- **CA-118.** Dado um dia sem corrida com superiores e natação, quando vejo a faixa, então percebo que são duas atividades e sei a situação de cada uma.
- **CA-119.** Dado que tirei o leve de sexta e passei o longão para lá, quando vejo a faixa, então o destaque é a distância do longão, com "Longão", e ainda há um sinal de não feito nesse dia.
- **CA-120.** Dado esse mesmo dia também com superiores previsto, quando vejo a faixa, então vejo o longão e superiores. No leitor de tela e na folha do dia, encontro os três.

**Outras atividades e dias sem treino**
- **CA-121.** Dado um dia só com musculação, quando ainda vem, então vejo o ícone e o nome. Quando já tem resposta ou passou, vejo o sinal e o nome. Nunca há distância, duração nem espaço vazio no destaque.
- **CA-122.** Dados um descanso, um dia sem plano e um dia com o app fechado, quando vejo a faixa, então cada um diz o que é, por inteiro, e só o descanso diz "Descanso".
- **CA-123.** Dada uma semana sem dias detalhados, quando chego a ela, então o texto é o de antes desta entrega, e a altura da faixa não muda.

**Nada se perde**
- **CA-124.** Dada uma corrida de 7 km de um dia passado, quando toco no dia, então encontro os 7 km. Encontro também na aba Plano.
- **CA-125.** Dado um dia passado com leve de 7 km não feito e superiores feito, quando o leitor de tela passa por ele, então ouço a data, os dois nomes completos, os 7 quilômetros e as duas situações.
- **CA-126.** Dado um estado salvo pela 003, quando abro a versão nova, então plano, marcações e comentários estão iguais, e nada aparece como mudança.

**Leitura**
- **CA-127.** Dado o Hoje com pendentes e aviso, em 375 × 667 e 390 × 844, quando rolo até o fim, então a faixa inteira fica acima da barra de abas, com todos os sinais inteiros.
- **CA-128.** Dada a semana mais cheia do pedido, em 375 e na letra padrão, quando a vejo nos dois temas, então "32,5" e "42,2" aparecem inteiros, nada encosta no dia vizinho, e as linhas dos sete dias estão alinhadas.
- **CA-129.** Dada a faixa sem cores, quando a vejo, então sei qual é hoje, o que vem com a medida e a situação de cada treino mostrado.
- **CA-130.** Dada a letra do aparelho a 130% e a 200%, quando vejo a faixa, então nenhum sinal, distância ou nome é cortado ou fica sobreposto.

### Critérios anteriores que mudam

| Antes | Agora |
|---|---|
| CA-64 (medida e nome de tudo o que há em cada dia) | CA-112, 116 e 129: medida só do que vem, e nome só do principal. A parte do leitor de tela continua |
| CA-95 (marca inteira sempre que o dia está à vista) | CA-127 |
| CA-96 (ícone no dia só de musculação) | CA-121 na faixa. O alto do Hoje não muda |
| CA-94, 97, 98, 99 e 107 | continuam iguais, e servem de regressão |

## Contradições

| Onde | Conflito | O que vale e por quê |
|---|---|---|
| ADR 0260 × ADR 0269 | o 0269 diz que mantém o 0260, em que "a marca nunca fica coberta". Mas ele põe o sinal abaixo do número, e o do segundo treino na última linha, que é a primeira a ficar atrás da barra de abas. Foi essa a causa da P-301 | **ADR 0269**, por ser a escolha do usuário, com a garantia da RN-98. O custo: no meio da rolagem, o número pode aparecer sem o sinal. A perda é menor do que era: a faixa tem 42 a menos de altura, e o destaque inteiro fica cortado junto, então se percebe que falta algo |
| Pedido × ADR 0269 | o pedido põe a segunda atividade "só em dia com corrida"; o ADR diz "a segunda atividade" | **o ADR** (RN-96). Senão, um dia com superiores e natação esconderia a situação de uma delas |
| ADR 0263 × ADR 0269 | "Superior" e "Inferior" existem porque o ícone é igual; como segundo treino, o nome some | **ADR 0269**, que já registra o custo. O nome continua quando a musculação é o único treino do dia |
| ADR 0217 × ADR 0269 | atividade fora do plano seria um ícone sem selo; agora, ícone pequeno sem sinal quer dizer "prevista" | **ADR 0269**. A atividade fora do plano ainda não existe no app. Quando o Strava chegar, o ADR 0217 precisa ser revisto |
| ADRs 0070, 0071 e 0073 | contorno colorido, selo "!" e selos nos ícones ainda constam como aceitos | valem os ADRs 0260 e 0269. É só status desatualizado no índice |

## Fora desta entrega

| Fica fora | O que a pessoa vê |
|---|---|
| Quantos km eram num dia que passou | o sinal na faixa; os km no detalhe, na folha do dia e no Plano |
| Diferenciar superiores de inferiores como segundo treino | o mesmo ícone; o nome na folha do dia e no Plano |
| Setas, gesto e paradas da faixa; "Como foi?" | tudo como está |
| Alto do Hoje, Plano, detalhe e folha do dia | tudo como está, com a distância e o risco que já têm |
| E2E, backend e as pendências P-361, P-362 e P-370 | nada muda |

## Depois desta entrega

- Acertar no índice o status dos ADRs 0070, 0071 e 0073.
- Rever o ADR 0217 no épico do Strava.
- Se fizer falta no uso, separar superiores de inferiores no segundo treino: inferiores ontem pesam no treino de hoje.

## Para as próximas etapas

- **UX:** a forma de "Sem plano" e "App fechado" com um nome só por dia; atualizar UX-55 a UX-57, que descrevem as marcas no alto e o risco.
- **Design:** o segundo treino quando é uma corrida não feita, que hoje não tem ícone; medir a CA-127 e a CA-128 no app; atualizar o DS-34 (altura de 190). Registrar no ADR 0269 o que ele muda no ADR 0260 (sinal que pode ficar atrás da barra no meio da rolagem) e a exceção de mais de dois treinos.
- **Desenvolvedor:** hoje a faixa põe a corrida primeiro, mas não desempata duas corridas (`emOrdem`, em `packages/rules-engine/src/treinos.ts`). A ordem do alto do Hoje (`emOrdemDeTela`) também não serve, porque passa a atividade na frente da corrida não feita. A RN-95 é uma terceira ordem, só da faixa.
- **QA:** CA-119 e CA-120 são os casos que o protótipo não mostra.

Nada aqui gasta dinheiro, tira dado do aparelho ou muda o foco do app.

VEREDITO: aprovado
