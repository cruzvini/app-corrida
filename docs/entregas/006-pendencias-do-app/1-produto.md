# 1. Produto: pendências do app

- **Rodada:** 1
- **Data:** 2026-12-30
- **Etapa do SDLC:** concepção e requisitos
- **Base:** `1-produto.md` das entregas [001](../001-meu-plano-no-celular/1-produto.md) a [005](../005-feito-no-alto/1-produto.md). O que não aparece aqui continua valendo.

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
  - **Não mudam:** longões, dias, número de corridas, data sugerida, avisos de prazo nem as semanas sem treino forte (RN-65).
  - **Por quê:** volta uma coisa por vez. Na 1ª semana, o longão; na 2ª, metade das leves; na 3ª, o resto e os treinos fortes. O limite de 10% vale para o longão, e o volume não tinha nenhum.
  - **Até 10 km fica como está:** é uma semana leve só, como uma descarga, e a P-140 não trata dela.
- **RN-113. O teto não atrasa o resto.** (**nova**)
  - O passo de 0,5 km por semana (RN-16) conta da leve **sem** o teto. Sem isso, o Avançado levaria meses para sair de 5 e chegar a 11 km.
  - Descarga e polimento (RN-17 e RN-20) usam a leve que a semana **teve**, com o teto: a semana de descanso nunca tem leve maior que a da semana anterior.
  - Se uma das duas semanas for de entrada, de polimento ou do objetivo novo, o teto vale também nela.
  - Virada, pausa e "Semana mais leve" (RN-39, RN-40 e RN-45) continuam só reduzindo, a partir do valor com teto.
- **RN-114. As duas semanas são do calendário, e não do plano.** A 1ª começa na primeira segunda-feira depois do prazo da RN-41 (14 ou 21 dias). (**nova**; RN-40, "nenhuma mudança devolve o que a pausa tirou", aplicada à volta)
  - Mudar a data, o tempo ou o plano inteiro nessas semanas não tira o teto nem o recomeça.
  - Hoje o app esquece o objetivo quando o prazo da recuperação acaba. Para esta regra, ele precisa lembrar por mais duas semanas, **sem mudar** o ponto de partida (RN-15), a corrida que vem preenchida nem a recuperação.
  - Plano novo que começa no meio de uma delas usa o teto daquela semana. Depois da 2ª, nada se aplica.
  - Objetivo marcado como "não feito" não tem recuperação nem teto, como hoje.
- **RN-115. Plano já salvo não muda sozinho.** Ele abre com as distâncias que tinha. (RN-42.2: nada muda antes de a pessoa ver)
  - A regra vale para semanas calculadas depois da atualização: plano novo, mudança que refaz as semanas seguintes, ajuste da virada e semana nova no plano sem objetivo definido.
  - O caso deve ser raro: exige ter terminado um objetivo acima de 10 km no app, que é recente. Para ele, "Deixar a semana mais leve" continua disponível.
  - Não entra como erro de coerência (RN-31): um plano salvo pela regra antiga não pode ser recusado.

**Km por semana, com o longão entre parênteses.** Plano novo de 42,2 km. "Antes" é o medido na `main`. A recuperação tem 2 semanas depois de 21,1 km e 3 depois de 42,2.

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

- **CA-145.** Dado um Avançado com 5 corridas que completou 21,1 ou 42,2 km, quando monta no dia seguinte um plano de 42,2 km, então as três semanas depois da recuperação têm 38, 50 e 63,5 km, com longões de 18, 18 e 19,5, e os treinos fortes só voltam na terceira.
- **CA-146.** Dada cada linha das duas tabelas acima, quando o plano é gerado, então os volumes são os da tabela, e longões, dias, data sugerida e aviso de prazo são os de antes da regra.
- **CA-147.** Dado um Não praticante ou Iniciante, um objetivo anterior de até 10 km, um "não feito" ou um primeiro plano, quando o plano é gerado, então ele é igual ao de antes da regra.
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
| UX-83 × ADR 0274 | primeira ou última linha do nome | **ADR 0274**, a última. UX corrige o critério |
| ADR 0274 × P-502 | a linha própria é só de outra atividade | **RN-119**. Design registra a revisão no ADR |

## Limite do que sabemos

A fonte da 001 liga lesão ao salto de **uma corrida**, e não à variação do volume semanal. Então a RN-112 é prudência de treino, com números de partida **(e)**, e não proteção comprovada. O app não deve prometer que ela evita lesão.

## Fora desta entrega

| Fica fora | O que a pessoa vê |
|---|---|
| Explicar o teto das leves num texto novo | os km de cada semana no Plano; a nota da recuperação continua verdadeira |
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
