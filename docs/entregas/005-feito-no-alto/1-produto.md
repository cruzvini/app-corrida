# 1. Produto: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Base:** `1-produto.md` das entregas [001](../001-meu-plano-no-celular/1-produto.md) a [004](../004-faixa-mais-limpa/1-produto.md). O que não aparece aqui continua valendo.

## Escopo

Muda **onde** o topo diz a situação do treino, no Hoje e no detalhe. Não mudam o que é feito, como se marca e desmarca, os dados salvos, a faixa de dias, as listas nem os textos do chão.

## Regras de negócio

- **RN-103. A linha cheia fecha o topo.** Com o treino feito, nada vem embaixo dela no topo. (pedido; muda os ADRs 0242, 0244 e 0264)
- **RN-104. "Feito" fica no alto, à direita, com sinal e palavra.** Vale no Hoje e no detalhe, para corrida, corrida e caminhada, outra atividade e dia do objetivo, inclusive em treino de dia passado e de plano anterior. (pedido; ADRs 0244 e 0264)
- **RN-105. O "Feito" é do treino, não do dia nem da semana.** Não pode ser lido como "Semana 1, feita", nem como parte de um aviso. Em dia com dois treinos, fala só do que está no topo; o outro continua com a situação na linha dele. (**nova**: o lugar escolhido é vizinho de "Semana 1", e antes a linha separava os dois)
- **RN-106. A data e o rótulo da semana não se perdem.** Continuam inteiros com o treino feito, com qualquer rótulo. Se faltar largura, quebra-se em mais linhas: nada é cortado, abreviado ou escondido. (**nova**, pelo mesmo motivo)
- **RN-107. Marcar não mexe no topo.** Data, semana, nome, medida e linha ficam no mesmo lugar antes, durante e depois de marcar ou desmarcar. O que está no chão troca, como hoje. (pedido; alcance **novo**)
  - **A duração estimada do Hoje** ("cerca de 50 min") só existe no previsto e some ao marcar. Quando ela está embaixo do número, a saída dela não pode puxar a linha para cima.
  - No dia do objetivo, "É hoje:" vira o nome do treino no mesmo lugar, como já acontece.
  - **Exceções, que já acontecem e não mudam:** aviso que entra ou sai por regra própria, como o de volta depois de pausa, que sai com a primeira corrida feita (RN-40); e, no detalhe, a frase embaixo de "Sem resposta" e de "Não feito", que some ao marcar.
- **RN-108. A sequência continua.** A linha enche, depois o sinal entra. Desmarcar tira os dois na hora. Abrir a tela com o treino já feito não anima. (ADR 0242)
- **RN-109. "Feito" é situação, não botão.** Tocar nele nunca desmarca. "Desmarcar" continua à parte, onde está. (ADR 0240, RN-82)
- **RN-110. Feito e não feito no mesmo lugar.** Dentro de cada tela, as duas respostas aparecem na mesma posição, porque respondem à mesma pergunta. No Hoje, o "Não feito" sai do chão e acompanha o "Feito"; no detalhe, os dois também ficam juntos. O "Não feito" continua neutro, sem verde e sem tom de bronca, com o texto e os botões do chão iguais. (**nova**: o pedido manda conferir; ADRs 0033 e 0260)
  - No detalhe, que já escreve também "Previsto" e "Sem resposta", todas seguem a mesma posição, para não haver dois lugares. O Hoje continua sem escrever "Previsto": ali quem fala é o botão.
- **RN-111. O leitor de tela não perde nada.** Quem ouve a tela sabe a situação junto do treino, nas duas telas, e ouve a resposta ao marcar e ao desmarcar. (RN-101, ADR 0242)

### Limite das "outras sugestões"

Entra o que couber nestas quatro condições: só com o treino feito, sem dado novo, sem toque novo e sem mudar RN. O que não couber vai para "Sugestões para depois", para o usuário escolher. Nenhuma sugestão pode criar outra faixa no topo nem pôr mais texto nele.

## Critérios de aceitação

- **CA-131.** Dado o treino de hoje feito, quando vejo o topo, então ele termina na linha cheia, e "Feito", com o sinal, está no alto à direita.
- **CA-132.** Dado o treino de hoje previsto, quando marco como feito, então a linha enche, depois o "Feito" entra, e data, semana, nome, medida e linha não mudam de lugar, inclusive com a duração estimada embaixo do número. No detalhe do treino de hoje, vale o mesmo.
- **CA-133.** Dado o treino de hoje feito, quando desmarco, então o "Feito" some e a linha volta a prevista na hora, sem nada do topo se mover.
- **CA-134.** Dado um treino feito, quando toco no "Feito", então o treino continua feito.
- **CA-135.** Dados os rótulos "Semana 1", "Semana 3 de 10, fase de base" e o mais longo que o app gera, com a data mais longa, quando o treino está feito, em 375 × 667 e 390 × 844, então data, rótulo e "Feito" aparecem inteiros e sem se encostar.
- **CA-136.** Dada a corrida de hoje feita e superiores ainda previsto, quando vejo o Hoje, então "Feito" está ligado à corrida, e superiores continua com o botão de marcar.
- **CA-137.** Dado um dia só com musculação, ou o dia do objetivo, quando marco como feito, então valem a CA-131 e a CA-132.
- **CA-138.** Dado um treino feito com confirmação, recado ou aviso de volta no topo, quando vejo a tela, então o aviso aparece inteiro, e o "Feito" continua sendo do treino.
- **CA-139.** Dado um treino feito de hoje, de dia passado ou de plano anterior, quando abro o detalhe, então vejo "Feito" no alto à direita, nada embaixo da linha cheia no topo, e o texto de apoio, se houver, no chão.
- **CA-140.** Dado o treino de hoje não feito, quando vejo o Hoje e depois o detalhe, então "Não feito" está onde estaria o "Feito" em cada tela, sem verde, e aparece uma vez só. "Voltar para o plano" continua onde estava.
- **CA-141.** Dado o leitor de tela, quando passo pelo treino feito no Hoje e no detalhe, então ouço o nome e "feito". Ao marcar e ao desmarcar, ouço a resposta.
- **CA-142.** Dada a letra do sistema a 130% e a 200%, quando o treino está feito, então nada do topo é cortado ou sobreposto. Com movimento reduzido, o "Feito" aparece sem percurso.
- **CA-143.** Dado o treino feito, nos temas claro e escuro, quando vejo o topo, então o verde está só no sinal e não toca a área vermelha nem o fundo de um aviso. Sem cores, ainda leio "Feito".
- **CA-144.** Dado o Hoje com treino previsto, dia de descanso, antes do início ou plano concluído, quando comparo com a versão anterior, então nada mudou.

## Contradições

| Onde | Conflito | O que vale e por quê |
|---|---|---|
| ADR 0242 × pedido | a cor "desce para o campo com 'Feito'" | **o pedido**. A linha que enche continua; o campo sai |
| ADR 0244 × pedido | o campo de feito vai de borda a borda | **o pedido**. O resto da lista do ADR continua |
| ADR 0264 × pedido | o campo "Feito" é o próprio topo, com a linha em cima dele | **o pedido** quanto ao lugar. As regras de cor do ADR continuam inteiras |

Um ADR novo (0274) registra o lugar da situação e revisa esses três. A DS-29 (003) e a frase da `2-ux.md` da 004 sobre o "campo 'Feito'" passam a se ler com o lugar novo.

## Fora desta entrega

| Fica fora | O que a pessoa vê |
|---|---|
| Faixa vermelha com o resumo no plano concluído | como está: ela traz texto próprio, não repete uma situação |
| Situação na faixa de dias, nos pendentes, no Plano e na linha da outra atividade | tudo como está |
| "Desmarcar", "Como foi?" e os textos da semana e do próximo treino | no mesmo lugar, com as mesmas palavras |
| Previsto × feito, com distância e tempo reais | nada: chega com o Strava |

## Para as próximas etapas

- **UX:** o encaixe com "Semana 1" e a linha em que cada um fica. "Feito" na altura do nome do treino, abaixo do rótulo, é o caminho que mais facilmente cumpre as RN-105 a RN-107, mas a escolha é sua. No detalhe, conferir a convivência com o botão de voltar.
- **Design:** o fundo atrás do sinal quando há aviso no topo.
- **Desenvolvedor:** no detalhe, quem diz "feito" ao leitor de tela hoje é só o campo que sai. No Hoje, o rótulo do treino já diz: conferir para não repetir.
- **QA:** CA-132 com a duração embaixo do número, CA-135, CA-136 e CA-138 são os casos que a captura do usuário não mostra.

Nada aqui gasta dinheiro, tira dado do aparelho, é irreversível ou muda o foco do app.

VEREDITO: aprovado
