# 1. Produto: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** concepção e requisitos
- **Base:** `1-produto.md` das entregas [001](../001-meu-plano-no-celular/1-produto.md) a [005](../005-feito-no-alto/1-produto.md). O que não aparece aqui continua valendo.

## Rodada 2

**Perder ou adiar o primeiro longão da volta deixa de encolher o plano (P-607).** O teto reduz a leve que a pessoa corre, e não o tamanho dos longões seguintes: para esse limite, a leve conta com a distância que teria sem o teto. O Avançado volta a ter longão de 12 km na semana seguinte e até 19,5 km antes do objetivo, como na `main`.

As regras da rodada 1 que mudaram foram corrigidas no lugar: RN-112, RN-113, RN-114 e CA-145 a CA-147.

| Pendência | Decisão | Onde |
|---|---|---|
| P-607 (média) | **Entra** | RN-122, CA-162 a CA-166 |
| P-602 | **Entra.** É a mesma regra, e os treinos fortes contrariavam a RN-65 | RN-123, CA-167 e CA-168 |
| P-604 | **Entra**, só no texto | tabela da volta, CA-145 |
| P-610 | **Entra.** A RN-122 dá mais peso ao campo: um valor alto demais, antes sem efeito, passaria a liberar longão grande | RN-124, CA-170 |
| P-603 | **Exceção aceita, sem código** | RN-114, CA-169 |
| P-601, P-606 e P-608 | Entram, com UX e Design | `2-ux.md` e `3-design.md` |
| P-600, P-605 e P-609 | **Ficam para depois**: já existiam e não são desta regra | `pendencias.md` |

### Regras novas

- **RN-122. O teto não conta contra o longão.** Onde uma regra usa a maior corrida dos 28 dias, a leve que o teto da RN-112 segurou vale pela distância que teria **sem o teto**. (**nova**; resolve RN-112 × RN-113. ADR 0275)
  - Vale no limite do longão (RN-39), na volta de uma pausa (RN-40) e no ponto de partida de "Mudar o plano" (RN-46), também quando a leve é de um plano anterior.
  - **Só o teto é ignorado.** O que reduziu a leve por outro motivo continua contando: com "Semana mais leve", a leve de 11 km vale 7,5, e não 11.
  - Quais corridas contam não muda: as que cada regra já aceita. Leve não feita não conta, e a da recuperação (RN-41) vale o que tem, porque não é o teto que a segura.
  - A leve que mudou de dia vale pela semana de onde saiu.
  - Na 2ª semana, a virada só reduz: o teto já calculado não é refeito. O Avançado que perdeu o longão fica com 12 km e leves de 8.
  - **Por quê é aceitável:** o longão seguinte, de 12 km, é menor que os 18 que o plano já previa depois das mesmas leves de 5.
  - **O app não diz que a pessoa correu o que não correu.** Todo texto que cita a maior corrida usa a distância real. Onde ela não explica o número, o texto diz o motivo certo. São três lugares:

    | Lugar | O que não pode acontecer |
    |---|---|
    | aviso e registro de longão menor | "A sua maior corrida das últimas 4 semanas foi de 11 km" para quem correu 5; nem 5 km como explicação de um longão de 12 |
    | corrida mais longa, em "Mudar o plano" | os 11 km virem preenchidos como "a maior que você marcou". O campo traz o ponto de partida, e a nota explica, como já faz depois de uma pausa. Corrigido à mão, vale o corrigido |
    | aviso de salto do longão (RK-7) | aparecer para um longão dentro do limite acima. Se aparecer, a diferença citada é sobre a corrida real |

- **RN-123. Os dias entre a recuperação e a volta são de recuperação.** Quando o prazo da RN-41 acaba no meio da semana, vale para o plano que começa entre ele e a segunda-feira da volta: (**nova**; completa a RN-112 e a RN-65)
  - leve de até 5 km nesses dias;
  - treino forte só a partir da **3ª semana da volta**, a do calendário. Continuam valendo também as duas primeiras semanas de qualquer plano: vale o que acabar por último.
  - O treino forte vale para todos os níveis, sempre depois de objetivo acima de 10 km. Data sugerida, longões e dias não mudam, e o app não chama esses dias de recuperação.
- **RN-124. A leve sem o teto de uma proposta é conferida.** A proposta de qualquer provedor é recusada como incoerente se, numa semana, a leve sem o teto for menor que a leve ou maior que o máximo do nível (5, 8 ou 11 km, RN-15). Vale só para proposta: plano salvo continua abrindo (RN-115). (requisito permanente 7; RN-31)

### Critérios novos

Cenário dos CA-162, CA-163 e CA-166: 42,2 km no domingo 13/06/2027, tudo feito, e plano novo de 42,2 km na segunda, com 5 corridas e a data sugerida. A volta começa em 05/07.

- **CA-162.** Dado o Avançado, quando passa o longão de domingo 11/07 para segunda, marca que não o fez ou o tira, e a semana vira, então nenhum longão da semana de 12/07 passa de 12 km, o do domingo tem 12, as leves não passam de 8, e o maior longão até o objetivo é de 19,5 km. No Intermediário, 8,5 e 18 km.
- **CA-163.** Dado qualquer nível com 3 ou 5 corridas, quando perde ou adia o primeiro longão da volta, então todos os longões dali até o objetivo são os do motor sem o teto (`main`). Quem fez o longão tem o mesmo plano da rodada 1.
- **CA-164.** Dado o Avançado que fez só as leves da 1ª semana da volta, então:
  - se deixou a semana mais leve na segunda-feira, o próximo longão é de no máximo 8 km (7,5 mais o passo);
  - se não deixou a semana mais leve e depois ficou 14 dias sem correr, o longão da volta é de no máximo 7,5 km (70% de 11);
  - se também não fez as leves, elas não sustentam longão nenhum.
- **CA-165.** Dado o Avançado que fez 42,2 km na quarta 31/03/2027 e todas as leves desde então, com plano novo desde 01/04, quando troca a idade na quinta 29/04, então o primeiro longão do plano novo é de 11 km, e a nota do campo não diz que ele correu 11.
- **CA-166.** Dado o longão que baixou de 18 para 12 km, quando leio o aviso no Hoje e o registro no Plano, então nenhum diz que corri 11 km, e o motivo dado explica os 12.
- **CA-167.** Dado um Avançado que fez 42,2 km no sábado 12/06/2027 e montou o plano no dia seguinte, quando troca a idade no domingo 04/07, então a leve do dia continua em 5 km, e o primeiro treino forte é da semana de 19/07.
- **CA-168.** Dado um objetivo acima de 10 km em qualquer dia da semana, quando a pessoa monta ou muda o plano em qualquer dia entre o fim do prazo e a segunda-feira da volta, então nenhuma leve antes dessa segunda passa de 5 km e nenhum treino forte vem antes da 3ª semana, em todo nível. Com objetivo até 10 km, o plano é igual ao de antes.
- **CA-169.** Dada a 1ª ou a 2ª semana da volta, quando levo para ela uma leve de outra semana no lugar de uma leve menor, então o app deixa, mostra a distância antes de eu confirmar, e nenhum outro treino cresce.
- **CA-170.** Dada uma proposta com a leve sem o teto igual a 0 ou a 1.000 numa semana de leve de 5 km, então ela é recusada como incoerente. Dado um plano salvo, na volta ou fora dela, então ele abre.

### Para as próximas etapas da rodada 2

- **UX:** os textos dos três lugares da RN-122, inclusive com dois longões no aviso; e a P-601.
- **Design:** P-606 e P-608.
- **Desenvolvedor:** a RN-122 numa função só, usada por todas as regras da maior corrida. As leves da volta podem estar no plano anterior, e a distância real precisa continuar disponível para os textos. O teste "RN-39: a virada só reduz a partir do valor com teto" muda, por decisão, na parte do longão não feito.
- **QA:** a `main` é o oráculo da CA-163. Os 7,5, 8 e 11 km foram calculados à mão; os 8,5, 12, 18 e 19,5 são as suas medições da P-607.

**Risco:** a RN-122 repõe o comportamento da `main`, e não o torna mais prudente. O tamanho do longão depois de semanas de 5 km continua em "Depois desta entrega".

## Resultado

- **P-140:** depois de um objetivo acima de 10 km, os longões voltam como hoje, e **as corridas leves voltam em duas semanas**, no lugar de uma. O Avançado com 5 corridas passa de 25, **62**, 62 para 25, **38**, 50 e só então 63,5 km. ADR [0275](../../decisions/0275-leves-voltam-em-duas-semanas.md).
- **P-141, P-142 e P-150:** o texto passa a dizer o que vale agora.
- **P-500 a P-502:** são exceções aceitas, porque o lugar do "Feito" é decisão do usuário. **P-503:** quem marca vê a resposta.
- **P-151:** só organização do código, antes de tudo.

Os números da P-140 foram calculados à mão, a partir das medições do `pedido.md`. O motor ainda não os produziu: o Desenvolvedor confirma.

## Regras de negócio

### Volta do volume (P-140)

- **RN-112. As leves voltam em duas semanas.** Depois de um objetivo **acima de 10 km**, nas duas primeiras semanas após a recuperação (RN-41), a corrida leve tem um teto. (**nova**, ADR 0275; muda as RN-15 e RN-16 nessas semanas **(e)**)

  | Semana da volta | Teto da leve |
  |---|---|
  | 1ª | 5 km, o mesmo da recuperação |
  | 2ª | o meio entre 5 km e a leve que a semana teria sem esta regra, para baixo, em passos de 0,5 km |
  | 3ª em diante | sem teto: a leve de hoje |

  - **Só reduz.** Leve de até 5 km não muda. Por isso nada muda para Não praticante e Iniciante, na corrida e caminhada nem com 1 corrida por semana, que faz o papel do longão.
  - **Não mudam:** longões, dias, número de corridas, data sugerida, avisos de prazo nem as semanas sem treino forte (RN-65; a RN-123 cuida de quem começa o plano logo antes da volta). Vale também depois de perder ou adiar um longão (RN-122).
  - **Por quê:** volta uma coisa por vez. Na 1ª semana, o longão; na 2ª, metade das leves; na 3ª, o resto e os treinos fortes. O limite de 10% vale para o longão, e o volume não tinha nenhum.
  - **Até 10 km fica como está:** é uma semana leve só, como uma descarga, e a P-140 não trata dela.
- **RN-113. O teto não atrasa o resto.** (**nova**)
  - O passo de 0,5 km por semana (RN-16) conta da leve **sem** o teto. Sem isso, o Avançado levaria meses para sair de 5 e chegar a 11 km.
  - Descarga e polimento (RN-17 e RN-20) usam a leve que a semana **teve**, com o teto: a semana de descanso nunca tem leve maior que a da semana anterior.
  - Se uma das duas semanas for de entrada, de polimento ou do objetivo novo, o teto vale também nela.
  - Virada, pausa e "Semana mais leve" (RN-39, RN-40 e RN-45) continuam só reduzindo **a leve**, a partir do valor com teto. O limite **do longão** conta a leve sem o teto (RN-122, rodada 2).
- **RN-114. As duas semanas são do calendário, e não do plano.** A 1ª começa na primeira segunda-feira depois do prazo da RN-41 (14 ou 21 dias). (**nova**; RN-40, "nenhuma mudança devolve o que a pausa tirou", aplicada à volta)
  - Mudar a data, o tempo ou o plano inteiro nessas semanas não tira o teto nem o recomeça.
  - **O teto limita o que o app prescreve, e não um treino que a pessoa muda de dia.** Uma leve de outra semana pode entrar no lugar de uma menor, com a distância dela à vista. A recusa da RN-44 é da semana de volta de uma pausa e da de recuperação, e não destas. (rodada 2, P-603: soma no máximo 3 km por troca, sai da outra semana, e recusar tiraria flexibilidade por uma regra que é só prudência)
  - Hoje o app esquece o objetivo quando o prazo da recuperação acaba. Para esta regra, ele precisa lembrar por mais duas semanas, **sem mudar** o ponto de partida (RN-15), a corrida que vem preenchida nem a recuperação.
  - Plano novo que começa no meio de uma delas usa o teto daquela semana. Depois da 2ª, nada se aplica.
  - Objetivo marcado como "não feito" não tem recuperação nem teto, como hoje.
- **RN-115. Plano já salvo não muda sozinho.** Ele abre com as distâncias que tinha. (RN-42.2: nada muda antes de a pessoa ver)
  - A regra vale para semanas calculadas depois da atualização: plano novo, mudança que refaz as semanas seguintes, ajuste da virada e semana nova no plano sem objetivo definido.
  - O caso deve ser raro: exige ter terminado um objetivo acima de 10 km no app, que é recente. Para ele, "Deixar a semana mais leve" continua disponível.
  - Não entra como erro de coerência (RN-31): um plano salvo pela regra antiga não pode ser recusado.

**Km por semana, com o longão entre parênteses.** Plano novo de 42,2 km, **com prazo folgado, de cerca de 27 semanas**. Com a data sugerida, o longão sobe toda semana (RN-19), e as leves são as mesmas: o Avançado com 5 corridas faz 38 (18), 51,5 (19,5) e 65 (21), e o Intermediário com 5 só difere na 3ª, com 46. "Antes" é o medido na `main`. A recuperação tem 2 semanas depois de 21,1 km e 3 depois de 42,2.

| Nível e corridas | Recuperação | 1ª antes | **1ª** | 2ª antes | **2ª** | 3ª, sem mudança |
|---|---|---|---|---|---|---|
| Avançado, 6 | 30 | 73 | **43 (18)** | 73 | **58 (18)** | 74,5 (19,5) |
| Avançado, 5 | 25 | 62 | **38 (18)** | 62 | **50 (18)** | 63,5 (19,5) |
| Avançado, 4 | 20 | 51 | **33 (18)** | 51 | **42 (18)** | 52,5 (19,5) |
| Avançado, 3 | 15 | 40 | **28 (18)** | 40 | **34 (18)** | 41,5 (19,5) |
| Intermediário, 5 | 25 | 44 | **32 (12)** | 45 | **39 (13)** | 45 (13) |
| Intermediário, 3 | 15 | 28 | **22 (12)** | 29 | **26 (13)** | 29 (13) |
| Iniciante, 5 | 20 | 22 | 22 (6) | 22,5 | 22,5 (6,5) | 25 (7) |

A leve do Avançado faz 5, 8 e 11 km; a do Intermediário, 5, 6,5 e 8.

**Plano C da 001, primeira semana de volta (longão / leves / volume).** Só estas linhas mudam; as datas sugeridas ficam iguais.

| De → para | Nível | Era | Passa a ser |
|---|---|---|---|
| 42,2 → 42,2 | Intermediário, 4 corridas | 12 / 8 / 36 | 12 / 5 / 27 |
| 42,2 → 42,2 | Avançado, 5 | 18 / 11 / 62 | 18 / 5 / 38 |
| 21,1 → 21,1 e 21,1 → 10 | Intermediário, 4 | 12 / 8 / 36 | 12 / 5 / 27 |
| 21,1 → 21,1 e 21,1 → 10 | Avançado, 5 | 17 / 11 / 61 | 17 / 5 / 37 |

### O que o app diz do plano (P-141, P-142 e P-150)

- **RN-116. O longão escrito é o que está na semana.** Em semana com os dias definidos, a lista do Plano e a faixa do Hoje dizem a distância do longão que está nela. (RN-53; P-141)
  - Longão que mudou de semana ou ficou "não feito" não aparece: a linha diz só o volume. Com dois longões, vale o maior. Longão feito continua aparecendo.
  - Com 1 corrida por semana, ela continua chamada de longão, com a distância que tem agora.
  - Semana ainda sem os dias continua com o longão previsto. O volume não muda em nenhum caso.
- **RN-117. Mudança desfeita aparece como desfeita em todo lugar.** No fim do Plano, a linha da última mudança diz que ela foi desfeita e quando. Ela continua sendo a mais recente: não some nem dá lugar à anterior. (RN-47 e RN-49; P-142)
- **RN-118. Antes de confirmar, nada é dito como já feito.** (RN-42.2; P-150)
  - Vale para toda mudança que se confirma: mover, trocar, tirar, passar para o lugar de uma leve, semana mais leve, data, tempo ou meta e plano novo. Vale também para o leitor de tela.
  - Depois de confirmar, a confirmação, o detalhe e o registro continuam no passado. O ajuste da semana, que o app já fez, também.

### "Feito" no alto (P-500 a P-503)

O lugar escolhido pelo usuário na 005 **não muda**: no alto, à direita, sem barra embaixo da linha.

- **RN-119. O nome inteiro vem antes do lugar fixo.** Se a situação não cabe ao lado do nome, ela usa o próximo lugar livre da lista do ADR 0274. São exceções aceitas das RN-107 e RN-110: (P-500, P-501 e P-502)
  - em **outra atividade**, "Feito" e "Não feito" podem ficar em linhas diferentes, e com letra grande a situação pode abrir uma linha própria;
  - em **corrida**, a linha própria é o último recurso, só quando nenhum outro lugar serve. O caso conhecido é "Corrida e caminhada" com "Não feito";
  - "ao lado do nome" quer dizer ao lado da **última** linha dele, como já diz o ADR 0274;
  - a linha própria abre no toque, antes de a linha do treino encher. Nada é cortado, abreviado nem sobreposto;
  - reservar um espaço vazio no treino previsto continua fora: mudaria a tela de todo dia por um caso raro (CA-144).
- **RN-120. Quem responde vê a resposta.** No Hoje, se "Feito" ou "Não feito" do treino do topo entra fora da parte visível, a tela o traz para a vista. Se ele já está à vista, a tela não se mexe. Desmarcar não move a tela. (**nova**; P-503)

### Código (P-151)

- **RN-121. Dividir não muda nada para quem usa.** Vem antes das outras, em commit próprio, com os testes atuais passando sem alteração além de importação. (`pedido.md`)

## Critérios de aceitação

**Volta do volume**

- **CA-145.** Dado um Avançado com 5 corridas que completou 21,1 ou 42,2 km, quando monta no dia seguinte um plano de 42,2 km para daqui a cerca de 27 semanas, então as três semanas depois da recuperação têm 38, 50 e 63,5 km, com longões de 18, 18 e 19,5. Com a data sugerida, depois de 42,2 km, têm 38, 51,5 e 65, com longões de 18, 19,5 e 21. Nos dois casos, as leves são de 5, 8 e 11 km, e os treinos fortes só voltam na terceira.
- **CA-146.** Dada cada linha das duas tabelas acima, quando o plano é gerado com o prazo dela, então os volumes são os da tabela, e longões, dias, data sugerida e aviso de prazo são os de antes da regra.
- **CA-147.** Dado um Não praticante ou Iniciante, um objetivo anterior de até 10 km, um "não feito" ou um primeiro plano, quando o plano é gerado, então ele é igual ao de antes da regra. A exceção é o treino forte de quem começa o plano logo antes da volta (RN-123).
- **CA-148.** Dado que estou na 1ª ou na 2ª semana da volta, quando troco a idade, a data ou o número de corridas, então nenhuma leve passa do teto daquela semana do calendário, e a terceira semana tem a leve sem teto.
- **CA-149.** Dado que tenho 60 anos ou mais e a terceira semana da volta é de descarga, quando vejo o plano, então a leve dela não é maior que a da segunda.
- **CA-150.** Dado que uma das duas semanas é de entrada, de polimento ou a do objetivo novo, quando vejo o plano, então a leve respeita o teto, e a véspera do objetivo continua livre.
- **CA-151.** Dado um plano salvo pela versão anterior, em recuperação ou na volta, quando abro a versão nova, então ele abre com os mesmos treinos e distâncias, nada entra em "Mudanças no plano", e consigo mudar um treino.
- **CA-152.** Dado esse mesmo plano, quando mudo a data do objetivo, então as semanas refeitas seguem a regra, e vejo os dias que mudam antes de confirmar.

**Textos do plano**

- **CA-153.** Dado que deixei mais leve uma semana de 8 km de longão e ele ficou com 5,5, quando vejo a lista das semanas e a faixa, então leio longão de 5,5 km.
- **CA-154.** Dado que passei o longão para a outra semana ou disse que não vou fazê-lo, quando vejo a semana que o perdeu, então nenhum longão é citado, e o volume é o mesmo de antes desta entrega.
- **CA-155.** Dada uma semana que ficou com dois longões, quando a vejo na lista, então leio o maior. Dado um plano de 1 corrida por semana, então leio a distância atual dela.
- **CA-156.** Dado que desfiz a última mudança, quando abro o Plano, então a linha dela diz que foi desfeita e quando, também no leitor de tela. Dada uma mudança que vale, a linha é a de hoje.
- **CA-157.** Dado cada tipo de mudança, quando vejo o antes e o depois, então nenhuma frase diz que ela já aconteceu; quando confirmo, então a confirmação e o registro dizem que sim.

**"Feito" no alto**

- **CA-158.** Dadas todas as outras atividades e "Corrida e caminhada", feitas e não feitas, com letra de 100 a 200%, em 375 e 390, quando vejo o Hoje, então nome, sinal e palavra aparecem inteiros, à direita, sem se encostar, e sem faixa embaixo da linha.
- **CA-159.** Dada uma corrida, quando a marco como feita com qualquer desses tamanhos, então a linha do treino não muda de lugar. Só "Não feito" pode abrir a linha própria.
- **CA-160.** Dado que rolei o Hoje para achar "Marcar como feito", quando marco ou digo que não vou fazer, então vejo a situação sem rolar. Se ela já estava à vista, a tela não se mexe. Com movimento reduzido, a tela muda sem percurso.

**Código**

- **CA-161.** Dado o commit da divisão, quando rodo os testes que já existiam, então passam sem mudança além de importação.

## Contradições

| Onde | Conflito | O que vale e por quê |
|---|---|---|
| P-140 na 001 × RN-65 e ADR 0247 | a pendência diz que a volta tem dois treinos fortes | **ADR 0247**: essa metade já foi resolvida na 002. A última consequência do ADR 0246 ficou antiga |
| RN-16 × RN-112 | a leve sobe no máximo 0,5 km por semana, e na volta sobe cerca de 3 | **RN-112**, só nessas duas semanas. A distância já era habitual, e nenhuma leve passa do longão da mesma semana |
| RN-39 × ADR 0246 | o longão não passa em mais de 10% a maior corrida de 28 dias, mas volta de 5 para 12 ou 18 km | **ADR 0246**, decisão já tomada na 001. Mudar isso muda as datas sugeridas e não foi pedido. Ver "Depois desta entrega" |
| RN-112 × RN-113 (rodada 2) | uma diz que os longões não mudam; a outra mandava a virada partir da leve com teto, e isso encolhia os longões | **RN-112**. A RN-122 separa as duas contas: a leve parte do valor com teto, e o limite do longão, do valor sem ele |
| RN-46 × RN-122 (rodada 2) | o campo traz a maior corrida marcada, e o ponto de partida pode ser maior que ela | **RN-122**, com a nota dizendo a verdade. A pausa já trata o campo assim (RN-40) |
| UX-83 × ADR 0274 | primeira ou última linha do nome | **ADR 0274**, a última. UX corrige o critério |
| ADR 0274 × P-502 | a linha própria é só de outra atividade | **RN-119**. Design registra a revisão no ADR |

## Limite do que sabemos

A fonte da 001 liga lesão ao salto de **uma corrida**, e não à variação do volume semanal. Então a RN-112 é prudência de treino, com números de partida **(e)**, e não proteção comprovada. O app não deve prometer que ela evita lesão.

## Fora desta entrega

| Fica fora | O que a pessoa vê |
|---|---|
| Explicar o teto das leves num texto novo | os km de cada semana no Plano; a nota da recuperação continua verdadeira. Só os três textos da RN-122 mudam, para não ficarem falsos |
| Limite de volume em outras situações | como está |
| Lugar do "Feito", detalhe do treino e faixa de dias, fora do longão escrito | como está |

## Depois desta entrega

- **Rever o tamanho do primeiro longão depois de uma prova longa** (5 para 12 ou 18 km). É o que a evidência mais questiona, e a primeira que eu traria. Alonga o plano, então precisa de entrega própria.
- Conferir a RN-112 na proposta de um provedor de IA, quando ele existir (RN-31).

## Para as próximas etapas

- **UX:** palavras da RN-117 e da RN-118, inclusive a frase embaixo da linha desfeita; como a tela anda na RN-120; UX-83 com "última linha".
- **Design:** revisar o ADR 0274 com o último recurso da corrida. Se uma folga menor resolver a P-502 sem apertar a leitura, melhor.
- **Desenvolvedor:** P-151 primeiro. Na P-140, a leve guardada na semana passa a ter o teto, e quem continua o plano a partir dela precisa da leve sem teto (RN-113).
- **QA:** as tabelas acima são o oráculo. Os testes do Plano C e o oráculo mudam por decisão, só nas linhas listadas. Os pontos frágeis são CA-148, CA-149 e CA-151.

Nada aqui gasta dinheiro, tira dado do aparelho, é irreversível ou muda o foco do app.

VEREDITO: aprovado
