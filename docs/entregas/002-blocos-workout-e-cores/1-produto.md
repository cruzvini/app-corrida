# 1. Produto: Blocos, .workout e cores

- **Rodada:** 2
- **Data:** 2026-12-23
- **Base:** [`1-produto.md` da 001](../001-meu-plano-no-celular/1-produto.md). O que não aparece aqui continua valendo. **(e)** = número escolhido por mim, num só lugar do motor.

## Rodada 2
As regras foram corrigidas no lugar. Sem escopo novo.

| Pendência | Decisão | Onde |
|---|---|---|
| P-201, P-202 | as correções da rodada 1 são o que a regra pede | RN-60, 66, 69 |
| P-210 | no Hoje, zona e pace só onde há ritmo a manter; no detalhe, em todos | RN-64, CA-52 |
| P-212 | o tempo recente é de esforço máximo. O app orienta e não confere | RN-66 |
| P-220 | a faixa mostra distância e nome curto, como o usuário escolheu | RN-77, CA-64 |
| P-230 | mudar só a data mantém a meta, também a sugerida | RN-68, CA-69 |
| P-240 | meta que muda sempre tem frase; tempo igual não é mudança | RN-68, CA-67, 68 |
| P-241 | faixa que o corte reduz a um número só vira palavras; se nem o leve tem pace, o app diz por quê | RN-66, 72, CA-70 |
| P-242 | a nota do longão só sai quando o ritmo é a causa | RN-68, CA-71 |
| P-243 | corrida com os blocos antigos não mostra "Como fazer" | RN-69, CA-72 |
| P-244 | a cópia fica cerca de 1 min depois que a folha fecha | RN-76, CA-73 |
| P-250 | treino que não se atualiza fica como estava; se nem assim abrir, dá para apagar | RN-69, CA-74 |
| P-251 | "Apagar tudo" tenta o plano e a cópia, sempre os dois | RN-76, CA-75 |

## Escopo
Toda corrida passa a dizer como ser feita, trecho a trecho, com esforço em palavras, zona cardíaca e, para quem informa um tempo recente, pace. A corrida pode ir para o Apple Watch em `.workout`. O usuário não via blocos por causa da regra, e não do estágio do projeto: leve e longão tinham um bloco só, e quem já corre só tem esses dois nas duas primeiras semanas.

## Regras de negócio
### Blocos
- **RN-60. Leve e longão.** Ganham aquecimento e desaquecimento **tirados da própria distância**, que não muda. A parte principal fica sempre com 2/3 ou mais do treino. O final moderado do longão (RN-26) continua em 25% da distância e vem antes do desaquecimento. (**nova**, revisa o ADR 0024; **(e)**; ADR 0247)

  | Distância | Aquecimento | Principal | Desaquecimento |
  |---|---|---|---|
  | menos de 3 km | 0,5 km | o resto | não tem: o treino já é curto e leve |
  | de 3 a 4,5 km | 0,5 km | o resto | 0,5 km |
  | 5 km ou mais | 1 km | o resto | 0,5 km |
- **RN-61. Treinos fortes.** As doses da RN-26 não mudam. (ADR 0247; **(e)**)
  - **Progressivo:** aquecimento e desaquecimento da RN-60, tirados da parte leve, que nunca some (mínimo de 0,5 km).
  - **Limiar, intervalado e ritmo do objetivo:** o aquecimento fica em 1,5 km e a sobra vira um bloco leve antes das repetições. Sobra menor que 0,5 km continua no aquecimento. Desaquecimento de 1 km, como hoje.
- **RN-62. Um bloco só** é o certo apenas no **dia do objetivo**: a distância é a da prova. Corrida e caminhada continua com três (caminhada, repetições, caminhada).
- **RN-63. Esforço, zona e pace.** Cinco esforços, um para cada zona. `P60` é o da RN-27, e valem o corte e o arredondamento dela. (**nova**, revisa o ADR 0216; zonas: prática, **(e)**; ADR 0247)

  | Esforço em palavras | Onde | Zona | Com tempo recente | Só para estimar a duração |
  |---|---|---|---|---|
  | Bem leve, dá para cantar | aquecimento e desaquecimento | 1 a 2 | `P60` × 1,25 a 1,40 | leve × 1,08 |
  | Bem leve, dá para cantar | trote entre repetições | não mostra: o coração não baixa a tempo | igual ao de cima | leve × 1,08 |
  | Leve, dá para conversar | principal do leve e do longão; trecho corrido da corrida e caminhada (sem pace) | 2 | `P60` × 1,15 a 1,30 | o do nível (RN-28) |
  | Moderado, frases curtas | meio do progressivo; final do longão; objetivo em "Completar"; objetivo e ritmo do objetivo acima de 30 km | 3 | `P60` × 1,06 a 1,14 | leve × 0,92 |
  | Forte, só palavras soltas | limiar; fim do progressivo; objetivo e ritmo do objetivo até 30 km em "Melhorar o tempo" | 4 | `P60` × 1,00 a 1,05 | leve × 0,87 |
  | Muito forte, sem conversa | intervalado | 5 | previsto de 5 km × 0,97 a 1,01 | leve × 0,82 |

  Trecho caminhado: zona 1, sem pace. Objetivo e ritmo do objetivo usam o pace da meta; sem meta, a faixa do esforço da linha.
- **RN-64. O que o bloco mostra.** O que é, a medida (distância ou tempo), o esforço, a zona e, se houver, o pace. No detalhe, todos os blocos (o trote, sem zona). **No Hoje, zona e pace só onde há ritmo a manter:** aquecimento, trote, desaquecimento e caminhada mostram a medida e o esforço (ADR 0250). **A palavra manda:** se zona, pace e sensação discordam, vale a palavra, e o app diz isso. A zona é a do relógio da pessoa. **O app não mostra bpm nem pede frequência máxima, de repouso ou outro dado:** nenhuma regra usaria. (ADR 0234)
- **RN-65. Treino forte só da 3ª semana em diante: confirmado.** As duas primeiras são de adaptação, e o estranhamento se resolve com a RN-60, que dá blocos desde o primeiro dia. **Muda um caso (P-140 da 001):** depois de um objetivo acima de 10 km, as 2 semanas contam de quando os longões voltam, e não do começo do plano. O rodízio da RN-29 começa na primeira semana que aceita treino forte.

### Pace
- **RN-66. Pace nos três objetivos**, com tempo recente informado (limites da RN-10). Sem ele, palavras e zona. "Completar" e "Sem objetivo" continuam **sem meta de tempo**: o pace é referência de treino. Pace nunca sai do nível. (revisa os ADRs 0103 e 0234; ADR 0248)
  - **O tempo recente é de esforço máximo**, em prova ou treino: com um tempo leve, todos os paces saem lentos demais. A ajuda do campo diz isso; o app não confere nem recusa. (completa a RN-10)
  - **Faixa cortada:** se o corte em 2:30 ou 15:00/km deixa um número só, o bloco fica em palavras e zona, como já ficava quando a faixa passava inteira do limite. **Pace de um número só é sempre o da meta, e só existe com meta.** (muda a RN-27)
  - **Tempo lento demais** (cerca de 13:05/km ou mais, em 5 km): se nem o leve tem pace, o app diz isso onde a pessoa informa o tempo, no setup e na prévia da RN-68. Diz que o leve dela passa de 15:00/km, o limite do app para mostrar pace, e que essas corridas seguem pelo esforço e pela zona. É informação, sem tom de aviso e sem pedir outro tempo. Os blocos mais rápidos que couberem no limite mostram pace. (**nova**: sem isso, o pace pedido some sem motivo)
- **RN-67. No setup**, em "Completar" e "Sem objetivo", o tempo recente é uma oferta opcional junto de "como você corre hoje", menos para o Não praticante. Quem não tem não vê passo, campo nem pergunta a mais. Como vem antes da data, e o ritmo define o teto do longão em horas (RN-18), mudá-lo refaz a data sugerida. Em "Melhorar o tempo", nada muda de lugar.
- **RN-68. Informar depois.** O tempo recente também se informa, corrige e tira com o plano em andamento. **Mudou só data, tempo recente ou meta, em qualquer combinação: o plano continua de onde está**, e não recomeça na semana 1. (muda a RN-46; ADR 0248)
  - As corridas de hoje em diante trocam de pace e de duração estimada. Se a data é a mesma, dia, tipo e distância só mudam depois da semana atual e só se o teto em horas da RN-18 mudar o longão de pico; se ela também mudou, vale o que a RN-46 já diz da data. Exemplo: Iniciante, 42,2 km, informa 5 km em 28:00, e o pico vai de 26 para 29 km.
  - A prévia mostra o pace do leve antes e depois, a meta e o maior longão, se mudarem. Não lista dia que só mudou de pace. Vale desfazer (RN-47) e o registro (RN-49).
  - **Causa do longão:** a prévia só atribui ao ritmo a mudança do maior longão se, com a data nova e o tempo antigo, ele seria outro.
  - **Meta sugerida** só é refeita em dois casos: o tempo recente muda, ou a pessoa troca a meta que pôs à mão pela sugestão. Aí conta as semanas cheias que faltam até a data (a nova, se ela também mudou). **Mudar só a data mantém a meta**, sugerida ou não, e os riscos são refeitos: meta não muda sem a pessoa pedir. Meta posta à mão fica. Data do objetivo não muda sozinha.
  - **O que vale é o resultado, e não o toque:** o mesmo tempo digitado de novo, ou uma sugestão igual à meta atual, não é mudança, e o app diz que nada mudou. Meta que a pessoa trocou, digitando ou voltando à sugestão, aparece com o valor novo na confirmação e no registro (RN-49). Nenhuma mudança fica sem frase.
- **RN-69. Plano já salvo.** Ao abrir a versão nova, toda corrida de hoje em diante não marcada como feita ganha os blocos e as zonas, com o mesmo dia, tipo, distância e repetições. Se a atualização falhar, o plano abre como estava: nunca se perde. (**nova**, ADR 0247)
  - **A falha é por treino:** o que não se atualiza fica como estava, e os outros se atualizam. Vale também para a cópia de desfazer. Se o plano não abrir por qualquer outro erro, aparece a tela de falha, que deixa apagar os dados. O app nunca fica preso na abertura nem apaga sozinho.
  - Treino feito e dia passado ficam como estavam, sem zona, mesmo se desmarcados. Corrida com esses blocos antigos **não mostra "Como fazer"**: o texto novo fala de zona e de trechos que ela não tem, e ela já passou.
  - **Não conta como mudança:** sem aviso, sem registro, sem nota de "Era" e sem perder o desfazer.
  - O que volta depois também vem com os blocos novos: desfazer, treino tirado que retorna e pendente refeito em outro dia.

### .workout
- **RN-70. De quais treinos.** Corrida prevista, de hoje em diante, nas duas semanas detalhadas: todos os tipos, inclusive corrida e caminhada e o objetivo. Feita, tirada, passada, sem detalhe, musculação e outras atividades: a ação não existe. Pendente: primeiro traz para hoje. (**nova**, ADR 0249)
- **RN-71. Passos.** Mesma ordem e mesmas medidas dos blocos, e **a soma é a do treino**. Tipo: corrida ao ar livre. Aquecimento e desaquecimento usam os passos próprios do formato, e bloco sem repetição é um passo de trabalho.
  - `n` repetições com trote viram **`n` − 1 vezes (trabalho + recuperação) e mais um trabalho**: o plano não tem trote depois da última, e repetir `n` vezes aumentaria a distância.
  - Corrida e caminhada: 5 min de caminhada, `n` × (corrida + caminhada), 5 min de caminhada. Meta por **tempo**; nos demais, por **distância**.
- **RN-72. Um alerta por passo, escolhido pelo app pelo esforço**, sem perguntar. (**nova**, ADR 0249)

  | Passo | Com pace | Sem pace |
  |---|---|---|
  | Leve e moderado | zona 2 e zona 3 | zona 2 e zona 3 |
  | Forte (limiar e fim do progressivo) | faixa de pace | zona 4 |
  | Muito forte (intervalado) | faixa de pace | nenhum: a repetição acaba antes de o coração responder |
  | Ritmo do objetivo e objetivo | pace da meta, 10 s para cada lado **(e)**, ou a faixa do bloco | nenhum |
  | Aquecimento, desaquecimento, recuperação e corrida e caminhada | nenhum | nenhum |

  A coluna é a do bloco: sem pace por causa do corte (RN-66), vale "Sem pace". Os 10 s são só do pace da meta; faixa vai ao arquivo como está na tela.

  Por quê: no leve, o que protege é o esforço, e no calor o mesmo pace pesa mais. No forte, o coração demora a responder, e o pace orienta melhor. O pace do alerta é o atual, não o médio.
- **RN-73. Nomes.** No relógio: tipo, medida e repetições ("Limiar 7,5 km, 3 × 1 km"). O longão com final moderado diz isso no nome, para não se confundir com o comum. Arquivo: `live-run-` e o mesmo, em minúsculas, sem acento e com hífen. Sem data, porque o treino pode mudar de dia, e sem nome de pessoa nem meta de tempo.
- **RN-74. O que a pessoa sabe antes de enviar.** Precisa de iPhone pareado com um Apple Watch, e quem recebe é o app Exercício. Se o treino mudar no plano, o do relógio não muda: é preciso enviar de novo. **O app não promete** que o relógio vai aceitar (a Apple não documenta o formato) e não diz "enviado", "no relógio" nem "feito", porque não tem como saber. Marcar continua à mão (RN-36).
- **RN-75. Onde não aparece.** Android e web: nem a ação nem explicação, e os blocos bastam (ADR 0232). iPhone sem Apple Watch: o app não tem como saber, então a condição vem junto da ação, antes do toque.
- **RN-76. O arquivo.** Tem só nome, passos e alertas. É criado no toque e só sai quando a pessoa escolhe para onde. Cancelar não muda nada; falha avisa e deixa tentar de novo. Funciona sem internet. (RN-52; ADR 0254)
  - **A cópia é temporária**, para dar tempo de o outro app ler. Sai cerca de 1 min depois que a folha fecha **(e)**, contado com o app aberto; antes de cada nova cópia; ao abrir o app; e em "Apagar tudo". Se a folha nem abre, sai na hora. Nunca há mais de uma, ela fica fora da cópia de segurança do aparelho, e o prazo de uma não apaga a seguinte. Falha ao apagar é muda, e a próxima abertura tenta de novo.
  - **"Apagar tudo" (RN-51) tenta sempre os dois**, o plano e a cópia, e um não segura o outro. Se só a cópia ficar, o app volta ao setup vazio, diz que um treino compartilhado ainda não saiu e que tenta de novo na próxima abertura, e não diz que apagou tudo. Se o plano ficar, vale a falha de hoje, que deixa tentar de novo.

### Faixa de dias
- **RN-77.** A faixa precisa dizer, por dia: a data, qual é hoje, se tem corrida, outra atividade, objetivo ou nada, se a corrida é puxada, e a situação (previsto, feito, não feito ou pendente), sem depender só da cor. **A forma é a que o usuário escolheu em 23/12: cada dia com a distância (ou o tempo) e um nome curto** (ADR 0252). O nome é palavra inteira, nunca abreviação, e é ele que diz se a corrida é puxada. O leitor de tela diz o nome completo, a medida e a situação. Superiores e inferiores podem dividir o mesmo nome curto: o completo está no Hoje, no Plano e no detalhe. As palavras são de UX.

## Cruzamentos
| Situação | Blocos e zona | Pace | .workout |
|---|---|---|---|
| Semana mais leve (RN-45) | refeitos pela distância nova: leve de 8 vira 5,5 (1 + 4 + 0,5); treino forte vira leve | continua | reflete o novo; o já enviado fica velho |
| Longão reduzido na virada ou na volta (RN-39, 40) | refeito pela distância; **não ganha** final moderado que não tinha | continua | idem |
| Treino movido ou trocado (RN-44) | os mesmos, com as mesmas repetições | continua | o mesmo arquivo serve |
| Pendente refeito | os novos, mesmo que o original seja antigo | o de hoje | só no dia novo |
| Corrida e caminhada | três blocos, zona 2 correndo e 1 caminhando | nunca, mesmo com tempo recente; aparece depois da etapa 9 | por tempo, sem alerta |
| Dia do objetivo | um bloco | meta; em "Completar", a faixa do moderado, ou só palavras se o corte não deixar faixa, **sem chamar de meta** | um passo |
| Plano antigo salvo | RN-69 | só se já havia tempo recente | exporta com os blocos novos |
| Tempo recente informado depois | não mudam | RN-68, também nas semanas ainda sem detalhe | o já enviado fica com o alerta antigo |
| Desfazer | volta dia, tipo e distância, com blocos novos | o de antes, se a mudança desfeita foi o tempo | reflete o que voltou |

## Critérios de aceitação
- **CA-50.** Dado um leve de 2 km, quando o abro, então vejo 0,5 km bem leve e 1,5 km leve, cada um com a zona, e o total continua 2 km.
- **CA-51.** Dada qualquer corrida gerada ou mudada, fora o dia do objetivo, quando vejo os blocos, então são dois ou mais, somam a distância (ou o tempo) do treino, e no leve e no longão a parte principal tem 2/3 ou mais.
- **CA-52.** Dado que não informei tempo recente, quando vejo os blocos no detalhe, então cada um tem esforço e zona (o trote, só esforço), nenhum tem pace, e nada me pede frequência cardíaca. No Hoje, aquecimento, trote, desaquecimento e caminhada têm só o esforço.
- **CA-53.** Dado "Completar 10 km" com 5 km em 28:00, quando o plano é gerado, então o aquecimento vai de 7:20 a 8:10/km, o leve de 6:45 a 7:35/km, e nenhuma tela fala em meta de tempo.
- **CA-54.** Dado "Completar" ou "Sem objetivo" sem tempo recente, quando faço o setup, então passo pelo mesmo número de passos e de respostas de antes.
- **CA-55.** Dado o Plano B, feito até ali, na segunda 15/02/2027, quando informo 5 km em 27:00, então continuo na semana 7, com os mesmos dias, tipos e distâncias até o fim, o leve vai para 6:30 a 7:20/km, e a meta sugerida, de 56:50 para 55:40.
- **CA-56.** Dado um plano salvo na versão anterior, com treinos feitos, quando abro a nova, então os de hoje em diante têm os blocos novos nos mesmos dias e distâncias, os feitos e passados estão iguais, e nada aparece como mudança.
- **CA-57.** Dado esse plano com uma mudança ainda desfazível, quando desfaço, então dias, tipos e distâncias voltam, com os blocos novos. O mesmo vale ao refazer um pendente em outro dia.
- **CA-58.** Dado um primeiro plano, quando vejo as duas primeiras semanas, então não há treino forte, e toda corrida tem blocos.
- **CA-59.** Dado um Avançado com 5 corridas que fez 42,2 km e aceitou as sugestões do plano seguinte, quando vejo as semanas 4 e 5, então elas têm longão e nenhum treino forte.
- **CA-60.** Dado um limiar de 7,5 km com 3 × 1 km, quando abro o arquivo exportado, então ele tem 8 passos em sequência, nenhuma recuperação depois da última repetição e 7,5 km no total. Em qualquer treino, nenhum passo tem mais de um alerta, e cada um segue a tabela da RN-72.
- **CA-61.** Dada uma atividade que não é corrida, um treino feito, tirado ou passado, o Android ou a web, quando abro o treino, então não há como exportar.
- **CA-62.** Dado que exportei ou cancelei, quando volto ao app, então o treino continua como estava, e nada diz que ele está no relógio. Se a semana fica mais leve e exporto de novo, o arquivo tem as medidas novas.
- **CA-63.** Dado um arquivo exportado, quando leio o nome e o conteúdo, então não há data, nome de pessoa, idade nem tempo recente; e, depois de "Apagar tudo", não resta arquivo no app.
- **CA-64.** Dada a faixa de dias, quando a vejo sem cores, então sei qual é hoje, a medida e o nome do que há em cada dia e a situação de cada um. No leitor de tela, ouço o nome completo e a medida.
- **CA-67.** Dado o Plano B na semana 7, com meta de 55:00 posta à mão, quando volto à sugestão e confirmo, então a confirmação e o registro dizem que a meta agora é 57:40.
- **CA-68.** Dado o Plano B na semana 7, com a meta sugerida de 56:50, quando apago e digito de novo os mesmos 28:00, então o app diz que nada mudou, a meta continua 56:50 e nada entra no registro.
- **CA-69.** Dado o Plano B com a meta sugerida de 56:50, quando mudo só a data, de 14/03 para 11/04, então a meta continua 56:50. Se mudo a data e o tempo, então ela é refeita com a data nova.
- **CA-70.** Dado "Completar 10 km", Iniciante, quando informo 5 km em 1:11:30, então o app diz que o leve fica sem pace e por quê, o dia do objetivo tem só esforço e zona, nada fala em ritmo da meta, e o arquivo desse dia não tem alerta. Em qualquer plano, pace de um número só aparece apenas onde há meta, e a faixa do alerta é a da tela.
- **CA-71.** Dado o Plano B na semana 4, quando mudo a data de 14 para 28/03 e o tempo de 28:00 para 27:59, então a prévia mostra o longão de 12 para 13 km sem dizer que foi pelo ritmo. No exemplo da RN-68 (de 26 para 29 km), ela diz.
- **CA-72.** Dada uma corrida feita antes da atualização, quando a abro, então vejo os blocos como eram e nenhum "Como fazer". Numa corrida com os blocos novos, ele aparece.
- **CA-73.** Dado que a folha de compartilhar fechou, quando passam alguns segundos, então a cópia ainda pode ser lida; e, passado cerca de 1 min com o app aberto, ou ao reabri-lo, não há mais cópia. Se compartilho outro treino antes disso, só existe a cópia dele, e ela tem o próprio prazo.
- **CA-74.** Dado um plano salvo com um treino que não se atualiza, quando abro o app, então o plano aparece, com esse treino como estava. Se o plano não puder ser aberto, então vejo a falha e consigo apagar os dados.
- **CA-75.** Dado que a cópia do treino não sai, quando apago tudo, então o plano, as respostas e o histórico são apagados mesmo assim, o app diz que a cópia ficou, e a próxima abertura tenta de novo.

## Exemplos para os testes
Pessoa do Plano B da 001 (Intermediário, 5 km em 28:00, meta de 56:50 em 10 km). As semanas citadas são as dele; os leves de 2 e de 8 km e a corrida e caminhada estão fora dele. Paces: bem leve 7:20 a 8:10, leve 6:45 a 7:35, moderado 6:10 a 6:40, forte 5:50 a 6:10, muito forte 5:25 a 5:40. Entre colchetes, o alerta; "/" separa com e sem tempo recente; Z = zona, R = recuperação.

| Treino | Blocos (km) e zona | Aprox. | Passos do .workout |
|---|---|---|---|
| Leve 2 km | 0,5 bem leve (1 a 2) + 1,5 leve (2) | 15 min | aquecimento 0,5; 1,5 [Z2]. **2 passos** |
| Leve 8 km | 1 + 6,5 leve (2) + 0,5 | 58 min | aquecimento 1; 6,5 [Z2]; desaquecimento 0,5. **3** |
| Longão 12 km (semana 9) | 1 + 10,5 leve (2) + 0,5 | 87 min | aquecimento 1; 10,5 [Z2]; desaquecimento 0,5. **3** |
| Longão 11 km, final moderado (semana 8) | 1 + 6,5 leve (2) + 3 moderado (3) + 0,5 | 77 min | aquecimento 1; 6,5 [Z2]; 3 [Z3]; desaquecimento 0,5. **4** |
| Progressivo 6 km (semana 4) | 1 + 1,5 leve (2) + 2 moderado (3) + 1 forte (4) + 0,5 | 41 min | aquecimento 1; 1,5 [Z2]; 2 [Z3]; 1 [5:50 a 6:10 / Z4]; desaquecimento 0,5. **5** |
| Limiar 7,5 km (semana 9) | 1,5 + 1,5 leve (2) + 3 × 1 forte (4), trote 0,25 + 1 | 52 min | aquecimento 1,5; 1,5 [Z2]; 2 × (1 [5:50 a 6:10 / Z4] + R 0,25); 1 [igual]; desaquecimento 1. **8** |
| Intervalado 7 km (semana 8) | 1,5 + 1,3 leve (2) + 3 × 0,8 muito forte (5), trote 0,4 + 1 | 48 min | aquecimento 1,5; 1,3 [Z2]; 2 × (0,8 [5:25 a 5:40 / nenhum] + R 0,4); 0,8 [igual]; desaquecimento 1. **8** |
| Ritmo do objetivo 5 km (semana 10) | 1,5 + 2 × 1 a 5:41 (4), trote 0,5 + 1 | 35 min | aquecimento 1,5; 1 [5:31 a 5:51 / nenhum] + R 0,5; 1 [igual]; desaquecimento 1. **5** |
| Objetivo 10 km | 10 a 5:41 (4) | 57 min | 10 [5:31 a 5:51 / nenhum]. **1** |
| Corrida e caminhada, etapa 1 | 5 min caminhando (1) + 8 × (1 min leve (2) + 2 min caminhando) + 5 min caminhando | 34 min | aquecimento 5 min; 8 × (1 min + R 2 min); desaquecimento 5 min, sem alerta. **18** |

Outros: Iniciante, progressivo de 5 km: 1 + 1,5 leve + 2 moderado + 0,5. Limiar de 5 km com 2 repetições: aquecimento de 1,75 km, sem bloco leve. Nomes: `live-run-leve-2-km.workout`, `live-run-limiar-7-5-km-3x1-km.workout`, `live-run-corrida-e-caminhada-8x1-min.workout` (com as repetições, porque as etapas 1 e 3 duram 34 min).

## O que muda na 001, e as contradições
| Regra | O que muda |
|---|---|
| RN-10, 12, 34, 50 | tempo recente de esforço máximo e em qualquer objetivo, mostrado no resumo e oferecido no Perfil; meta continua só em "Melhorar o tempo"; o Hoje mostra a zona |
| RN-25 | as 2 semanas sem treino forte, depois de objetivo acima de 10 km (RN-65) |
| RN-26 | leve e longão deixam de ter bloco único; aquecimento de 1,5 km (RN-60, 61) |
| RN-27, 28 | cinco esforços. Limiar e fim do progressivo tinham o mesmo pace e palavras diferentes ("moderado" e "forte"): **vale "forte"** para os dois, e o intervalado passa a "muito forte". O "como fazer" do limiar acompanha. CA-06 e CA-07 continuam certos. Faixa que o corte reduz a um número só vira palavras (RN-66) |
| RN-31, item 6 | bloco sem esforço também é erro; treino antigo com bloco único não é |
| RN-46, 47, CA-28 | tempo recente e meta seguem a regra da data (RN-68); desfazer volta "exatamente ao que era" em dia, tipo e distância (RN-69) |
| ADRs 0024, 0103, 0216 | diziam bloco único no leve, sem pace em "Completar" e sem zona no MVP. **Vale o pedido do usuário**, registrado nos ADRs 0247 e 0248. O ADR 0009 continua: o app não lê nada do Apple Health |

## Fora desta entrega
Ler o relógio ou enviar sozinho (a pessoa exporta e marca à mão); faixas em bpm (vê a zona); escolher o alerta a cada treino (vale a RN-72); Garmin, Wear OS e outros relógios (vê os blocos no app).

## O que o usuário decide
1. **Faixa de dias e cores**, entre as propostas.
2. **Alerta do leve e do longão quando há pace: zona ou pace?** Recomendo zona, pelo motivo da RN-72. Para quem está começando, a zona 2 pode tocar demais; se incomodar no uso, troca-se só essa linha.
3. **O arquivo leva os seus paces de treino para fora do app**, só quando você compartilha e para onde escolher. Recomendo aceitar.
4. **Abrir um arquivo de teste no seu iPhone com Apple Watch antes de as telas serem feitas** (P-200). É a única prova de que o formato funciona.

## Depois desta entrega
Escolher zona ou pace por treino; aquecimento antes da prova, fora da distância; acelerações curtas no leve; avisar que o tempo recente tem mais de 3 meses ou que veio antes de uma pausa longa; outros relógios.

## Para as próximas etapas
**Rodada 2.** UX: textos do pace que não vem (RN-66), da cópia que ficou em "Apagar tudo" (RN-76) e nomes curtos (RN-77). Desenvolvedor: P-240 a P-244, P-250 e P-251. QA: em `mesmoTreino.test.ts`, os casos cortados no limite deixam de ser exceção.

Pendências P-200 a P-204 em [`pendencias.md`](pendencias.md). Zonas, multiplicadores e a exigência de iOS 17 e watchOS 10 são conhecimento corrente, sem conferência em fonte nesta etapa; o formato vem da pesquisa do [`pedido.md`](pedido.md). As contas dos exemplos foram feitas à mão, pelas fórmulas da RN-27: se o motor divergir, conferir antes de mudar a tabela.

VEREDITO: aprovado
