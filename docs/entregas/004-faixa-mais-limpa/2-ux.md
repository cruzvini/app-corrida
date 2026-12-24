# 2. UX: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Etapa do SDLC:** design (experiência)
- **Base:** `2-ux.md` da [003](../003-ajustes-da-validacao/2-ux.md), seções 3 e 4. O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md); medidas de partida no [`pedido.md`](pedido.md).

**Como ler:** texto entre aspas é o texto exato da interface. Cor, ícone, fonte e espaço são do Design. "Principal" e "segundo" são os treinos da RN-95 e da RN-96.

## Resultado

A opção B é viável, e nada nela precisa voltar ao usuário. Percorri os casos da RN-94 à RN-99 no papel e no código, sem abrir o app. Quatro pontos ficaram decididos aqui:

1. **Um sinal pequeno nunca aparece sozinho.** Ao lado dele há sempre o desenho do treino a que pertence, e isso inclui a corrida.
2. **"Sem plano" e "App fechado"** usam as linhas 3 e 4 da coluna.
3. **O leitor de tela fala na ordem da faixa:** principal, segundo, e depois os que ela não mostra.
4. **"km" não volta com letra grande.** Hoje ele reaparece a partir de 130%.

## Pesquisa e o que ela mudou

| Achado | Fonte | O que muda aqui |
|---|---|---|
| Um usuário pediu para esconder o gráfico dos treinos planejados que passaram sem ser feitos, "to be more clean", mantendo um aviso de que faltaram e o gráfico dos futuros | [Fórum do Intervals.icu](https://forum.intervals.icu/t/hide-chart-for-past-planned-workouts/94331) | É a mesma troca da opção B. Confirma que a medida só faz falta no que vem, desde que o sinal fique |
| No Garmin Connect para Android, o dia com corrida e outra atividade mostra só a corrida. Na web, aparecem as duas | [Fórum da Garmin](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-web/372491/training-plan-missing-activity-in-agenda) | Limpar não pode esconder o segundo treino. O dia com mais de dois é a única exceção, e o leitor de tela e a folha dizem o resto |
| No celular, o calendário da Garmin mostra só um bloco colorido, e é preciso tocar em cada dia para saber o que há. O autor pede os nomes, e outra pessoa concorda | [Fórum da Garmin](https://forums.garmin.com/developer/connect-iq/f/discussion/437475/garmin-connect-mobile-calendar-needs-better-overview-simple-notes) | O nome do principal fica em toda situação, inclusive ao lado do sinal |
| Depois de uma mudança no calendário do TrainerRoad, duas pessoas reclamam que o visto de feito quase não se vê, e outra, que o visto e o ícone ocupam espaço demais | [Fórum do TrainerRoad](https://trainerroad.com/forum/t/whats-with-companies-making-terrible-calendar-updates-today/44630) | Sinal grande no lugar da distância, e não a mais. O pequeno precisa ser reconhecido sem esforço (UX-79) |
| Poucos ícones são universais, e o rótulo deve ficar sempre visível | [NN/g](https://www.nngroup.com/articles/icon-usability/) | O segundo treino fica sem rótulo na tela, custo já aceito no ADR 0269. Por isso, o desenho dele é sempre um que o app já mostra com o nome em outra tela, ou uma figura correndo |
| Situação não pode depender só da cor. Forma ou texto resolvem | [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | As três formas de sinal valem também no tamanho pequeno |

**Limites:** li as páginas pelo resumo da ferramenta. São relatos de uma a quatro pessoas cada, e nenhum é de app igual ao nosso. A ajuda da Runna não descreve os sinais do calendário, e a do TrainingPeaks não abriu. A busca não trouxe Reddit nem avaliação de loja.

## O que muda no design existente

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Uma marca por treino, no alto da coluna | O sinal do principal no lugar da distância, e o do segundo ao lado do desenho dele | o sinal estava a quatro linhas do treino | 0269 |
| Dois nomes | Um, o do principal | pedido | 0269 |
| Risco na distância ou no nome do não feito | Sem risco na faixa | o sinal grande já diz | 0269 |
| "A segunda atividade vira um ícone pequeno" | Vale também quando o segundo treino é uma corrida: figura correndo, com o sinal | veja "Por que a corrida precisa de desenho" | acrescentar ao 0269 |
| "km" aparece a partir de 130% de letra | "km" não aparece em nenhum tamanho | a mesma faixa para todos; o rótulo falado diz "quilômetros" | 0269 |
| O leitor de tela segue a ordem do plano | Segue a ordem da faixa | quem ouve e quem vê recebem primeiro o mesmo treino | acrescentar ao 0269 |

**Mantido:** as três formas de sinal, os nomes curtos, o destaque de hoje, o cabeçalho com as setas, o toque e a folha do dia.

---

## 1. A coluna

Quatro linhas, sempre no mesmo lugar, em qualquer dia e semana (RN-102). Linha sem conteúdo guarda o espaço.

| Linha | Conteúdo | Prioridade |
|---|---|---|
| 1. Data | "Seg 21". Hoje, só "Hoje" | 3 |
| 2. Destaque | distância, tempo, ícone ou sinal do principal | 1 |
| 3. Nome | nome curto do principal, destacado se for puxado | 2 |
| 4. Segundo | desenho pequeno do segundo e o sinal dele, se não for previsto | 4 |

- **"Hoje" sem o número:** a data completa está no alto da tela, e os vizinhos têm número. O leitor de tela diz a data inteira.
- **A coluna inteira é o alvo do toque**, com 50 × 104 em 375. O segundo treino não é um alvo separado: tocar nele abre a folha do dia.

### Todos os estados

| Dia | Linha 2 | Linha 3 | Linha 4 | Toque |
|---|---|---|---|---|
| Corrida prevista | "7,5" | "Limiar" | – | detalhe |
| Corrida e caminhada prevista | "34 min" | "Corrida" | – | detalhe |
| Outra atividade prevista | ícone | "Superior" | – | detalhe |
| Um treino feito, não feito ou sem resposta | sinal | nome | – | detalhe |
| Corrida prevista e outra atividade prevista | "32,5" | "Longão" | ícone | folha |
| Corrida prevista e outra atividade respondida | "32,5" | "Longão" | ícone e sinal | folha |
| Corrida feita e outra atividade prevista, só hoje | sinal | "Limiar" | ícone, sem sinal | folha |
| Dois treinos, ambos com resposta ou de dia passado | sinal | nome | desenho e sinal | folha |
| Duas atividades sem corrida | ícone ou sinal da primeira | nome da primeira | ícone da segunda, e sinal se houver | folha |
| Longão que veio para o dia de um leve não feito | "12,5" | "Longão" | figura correndo e não feito | folha |
| O mesmo dia, também com superiores previsto | "12,5" | "Longão" | ícone de superiores, sem sinal | folha, com os três |
| Descanso | – | "Descanso" | – | nenhum |
| Fora de um plano | – | "Sem" | "plano" | nenhum |
| App fechado | – | "App" | "fechado" | nenhum |
| Dia ainda sem detalhe, numa semana com outros dias | – | – | – | nenhum |
| Objetivo que ainda vem | "42,2" | "Objetivo" | como nos outros | detalhe ou folha |

- **Num dia passado, todo treino mostrado tem sinal.** Desenho pequeno sem sinal só existe de hoje em diante e quer dizer "ainda falta".
- **Carregando e erro:** a faixa sai do que já está no aparelho e não tem esses estados. Se marcar não salvar, a marcação volta atrás, como hoje, e a distância volta junto. "Não consegui salvar. Tente de novo." aparece no alto da tela.
- **Sem plano ou com o plano concluído:** a faixa não aparece, como hoje.

### Por que a corrida precisa de desenho

No dia em que o longão entrou no lugar do leve, a coluna seria "12,5", "Longão" e um não feito embaixo. Quem lê entende que o longão não foi feito, o contrário do que o dia diz. Com a figura correndo ao lado do sinal, são claramente dois treinos: este vem, aquele não foi feito.

- A mesma figura vale para qualquer corrida que seja o segundo treino, em qualquer situação. Com um não feito como principal, mostra que há outra corrida no dia.
- Ela não diz qual corrida é. O leitor de tela e a folha do dia dizem.
- Só aparece na linha 4. O destaque da corrida continua sendo a distância ou o sinal.

### "Sem plano" e "App fechado"

A primeira palavra fica na linha 3, alinhada com os nomes e com "Descanso". A segunda fica na 4, que nesses dias está livre. Em uma linha só, as frases não cabem na coluna de 50, e cortar é proibido (RN-99). Os dois dias ficam sem destaque e sem desenho, como na 003. As duas palavras devem ser lidas juntas: se o vão entre as linhas 3 e 4 separar demais, Design aproxima a segunda, sem mudar a altura da coluna.

### Semana sem os dias

Os textos e as condições são os da 003, seção 4. Os dias aparecem na linha 1, apagados e sem toque, e o texto ocupa o espaço das linhas 2 a 4. Mesma altura das outras semanas, na letra padrão.

---

## 2. Quando algo muda

| Acontece | A faixa |
|---|---|
| "Marcar como feito" hoje | o sinal toma o lugar da distância. Nada se move: nem o nome, nem a linha 4, nem os vizinhos |
| "Desmarcar" hoje | a distância volta |
| "Desmarcar" num dia passado | sem resposta, e não a distância |
| Não vou fazer, num dia futuro | não feito. "Voltar para o plano" devolve a distância |
| Responder um treino em dia de duas atividades ou duas corridas | se a ordem da RN-95 mudar, os dois trocam de lugar na hora |
| O treino foi para outro dia | a coluna de origem fica com o que sobrou nela, ou "Descanso". A de destino segue a RN-95 |
| O dia virou | a faixa volta a hoje, e o previsto de ontem passa a sem resposta |

- **A troca é direta**, sem animação própria. A confirmação de que marcou está no alto da tela, com o campo "Feito" e a vibração, e a faixa só acompanha.
- **O leitor de tela não anuncia a mudança da faixa:** o botão já anuncia. O rótulo do dia muda junto.

---

## 3. Percurso: "o que eu faço hoje?"

| Passo | O que a pessoa vê | Atrito |
|---|---|---|
| Abre o app | o treino de hoje no alto, com "Marcar como feito" | nenhum: a resposta nunca depende da faixa |
| Olha a semana | à esquerda de hoje, sinais; à direita, distâncias | nenhum: a coluna de hoje separa o que foi do que vem |
| Vê "?" num dia passado | toca e responde no detalhe, ou nos pendentes | nenhum |
| Quer saber os km de um dia que passou | um toque no dia | aceito pelo usuário (ADR 0269) |
| Quer saber se a musculação de ontem foi de perna | com corrida no dia, um toque | aceito pelo usuário (ADR 0269) |
| Rola em 375 × 667 | no meio da rolagem, a data pode aparecer sem o sinal | aceito por Produto (RN-98). No fim da rolagem, tudo aparece |
| Toca no dia do longão que veio para o lugar do leve | a folha lista o leve primeiro, na ordem do plano | baixo: são duas ou três linhas, com nome, medida e situação. A folha fica como está |

---

## 4. Acessibilidade

**Ordem de leitura:** cabeçalho (seta, semana, seta) e os dias da parada atual, da esquerda para a direita. Cada dia é uma parada só, e desenhos e sinais ficam fora da leitura.

**O rótulo do dia:** data, e cada treino com nome completo, medida, "treino puxado" se for, e situação. Primeiro o principal, depois o segundo, depois os que a faixa não mostra. As frases são as de hoje; só a ordem pode mudar.

| Dia | Texto |
|---|---|
| Um treino | "Segunda, 21 de dezembro. Leve, 7 quilômetros. Não feito" |
| Hoje | "Hoje, quinta, 24 de dezembro. Limiar, 7,5 quilômetros, treino puxado. Previsto" |
| Corrida e outra atividade | "Segunda, 21 de dezembro. Leve, 7 quilômetros, não feito. Superiores, feito" |
| Longão no dia do leve, com superiores | "Sexta, 25 de dezembro. Longão, 12,5 quilômetros, treino puxado, previsto. Superiores, previsto. Leve, 7 quilômetros, não feito" |
| Corrida e caminhada | "Sábado, 26 de dezembro. Corrida e caminhada, 34 minutos. Previsto" |
| Objetivo | "Domingo, 27 de dezembro. Dia do objetivo, 42,2 quilômetros. Previsto" |
| Sem treino | a data e "Descanso", "Sem plano", "O plano ainda não começou", "O app ficou fechado" ou "Ainda sem treinos" |

- **Papel:** botão nos dias com treino. Nos outros, texto.
- **Letra grande:** a partir de 130%, a semana rola por dentro, como hoje. Dia e número continuam numa linha, desenho e sinal crescem juntos, e os sete dias seguem alinhados. A altura pode crescer.
- **Sem cor:** feito, não feito e sem resposta se distinguem pela forma nos dois tamanhos. Feito e sem resposta são dois discos cheios, e o que os separa é o desenho de dentro. No tamanho pequeno, esse é o par a conferir.

---

## 5. Critérios para o QA

Substituem o UX-55, o UX-56 e a parte da faixa do UX-57. O alto do Hoje e o detalhe, no UX-57, continuam. UX-58 a UX-60 e UX-67 valem como regressão.

| # | Critério |
|---|---|
| UX-72 | Toda linha da tabela "Todos os estados" aparece como descrita, em 375 × 667 e 390 × 844, nos dois temas |
| UX-73 | Nenhum sinal pequeno aparece sem um desenho ao lado. Com longão previsto e leve não feito no mesmo dia, há a figura correndo com o não feito, e a distância do longão continua em destaque |
| UX-74 | Num dia passado, todo treino mostrado tem sinal. De hoje em diante, treino previsto não tem |
| UX-75 | "km", risco e segundo nome não aparecem na faixa em 100, 130 e 200% de letra. "min" aparece nos três |
| UX-76 | "Sem plano" e "App fechado" aparecem inteiros, em duas linhas, sem destaque, desenho nem toque, com a primeira palavra alinhada a "Descanso" |
| UX-77 | Marcar e desmarcar o treino de hoje troca só a linha 2 dele. Nenhuma outra linha ou coluna muda de lugar, e o leitor de tela não anuncia nada além do que o botão já diz |
| UX-78 | O rótulo de cada dia segue a ordem principal, segundo e demais, com as frases da seção 4. No dia com três treinos, os três são ditos |
| UX-79 | Em tons de cinza, no tamanho pequeno e nos dois temas, feito e sem resposta se distinguem, e não feito não se confunde com nenhum dos dois |
| UX-80 | Tocar em qualquer ponto da coluna, inclusive no desenho pequeno, abre o detalhe com um treino e a folha com dois ou mais |
| UX-81 | A 130 e a 200%, "Qua 23", "Descanso", "Objetivo", "fechado" e o par desenho e sinal aparecem inteiros na coluna, e os sete dias ficam alinhados |

## Para as próximas etapas

- **Design:**
  - escolher a figura correndo da linha 4, que hoje não existe no app, e conferir se ela se distingue do ícone de ioga ou pilates no tamanho pequeno;
  - conferir em 375 se "Qua 23" e "Qui 24", lado a lado, não viram uma frase só;
  - registrar no ADR 0269 o desenho para corrida como segundo treino e a ordem do leitor de tela, junto com o que Produto já pediu.
- **Desenvolvedor:** a ordem da RN-95 é uma só para a faixa e para o rótulo falado, e não muda a folha do dia nem o Plano. O texto de `diaFalado` não muda, só a ordem dos treinos que ele recebe.
- **QA:** os testes que esperam a marca no alto, o risco, "km" e o segundo nome mudam por decisão, e não por regressão.

VEREDITO: aprovado
