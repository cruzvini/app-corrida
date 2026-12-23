# 2. UX: Ajustes da validação

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Base:** `2-ux.md` da [001](../001-meu-plano-no-celular/2-ux.md) e da [002](../002-blocos-workout-e-cores/2-ux.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md).

**Como ler:** texto entre aspas é o texto exato da interface. `{chaves}` são valores. Cor, ícone, fonte e espaço são do Design. Medidas em pt são conta minha sobre as capturas, ainda não medidas no app.

## Rodada 2

Sem pesquisa nova e sem escopo novo. O detalhe foi corrigido na seção indicada, e os critérios são os UX-63 a UX-71. Nada pede desenho novo: a coluna "Peça" diz o que já existe e serve.

| Pendência | Decisão | Onde | Peça |
|---|---|---|---|
| P-330 | os dois textos valem como estão | 1.7 e 2 | as de hoje |
| P-331 | os três textos valem como estão. "O app ficou fechado" passa a aparecer também na tela (P-344) | 1.6 e 4 | as de hoje |
| P-340 | trocou a distância, o campo da meta mostra na hora a sugestão nova | 1.2 | campo da meta |
| P-341 | a folha não fecha se não salvou, e diz isso acima dos botões | 1.3 e 1.7 | `MensagemDeErro`, como na prévia e em "Como foi?" |
| P-342 | no Perfil, o botão vira "Montar um plano novo" | Regras do fluxo | o mesmo botão, com outro rótulo |
| P-343 | o motivo aparece embaixo da data na tela única e na prévia, com a mesma frase da tela do objetivo | 1.1, 1.2 e 1.6 | a nota de `LinhaDeMudanca` |
| P-344 | "App fechado" na coluna da faixa e "O app ficou fechado" na lista do Plano | 4 | as duas linhas de nome, como "Sem plano"; `LinhaDeLista` inativa, como "Descanso" |
| P-345 | sair da tela com a meta vazia repõe a última válida | 1.2 e 1.4 | campo da meta |
| P-346 | a seta no limite se diz indisponível também na web, e não perde o foco | 4 | a mesma seta |
| P-350 | texto de Segurança, nos dois diálogos | 2 | o mesmo diálogo |

## Pesquisa e o que ela mudou

| Achado | Fonte | O que mudou aqui |
|---|---|---|
| Um corredor passou de 4 para 5 treinos por semana no Garmin Coach, viu o plano voltar ao teste inicial e perguntou se era para ser assim | [Fórum da Garmin](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-web/282405/coaching-plan-restarts-when-i-change-settings) | "Recomeça" aparece **antes** da prévia, no título dela e no botão, com o que não se perde |
| Mexer no objetivo empurrou a data da prova, e desistir da troca não a trouxe de volta. Duas pessoas contam o mesmo | [Fórum da Garmin](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-mobile-andriod/305514/garmin-coach-changed-date-of-race-while-i-am-changing-goal) | É o nosso defeito. Além da RN-78, a prévia ganha a linha "Não muda:" |
| Quatro pessoas tocam em salvar uma meta nova, o botão apaga e nada acontece | [Fórum da Garmin](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-web/406972/can-t-change-garmin-coach-time-goal) | Nenhum botão fica mudo: sem mudança, o app diz por quê |
| Na Runna, a data da prova tem item próprio e o plano segue em frente com ela. A ajuda não fala em prévia, e voltar atrás nas preferências é escolher tudo de novo à mão | [Data](https://support.runna.com/en/articles/14666402-how-to-change-your-race-date-or-plan-end-date), [preferências](https://support.runna.com/en/articles/10393191-how-to-use-training-preferences-in-the-runna-app) | "Data" continua com caminho curto, em quatro toques. A prévia e o "Desfazer" ficam |
| O padrão de conferir respostas do governo do Yukon manda reabrir a tela já preenchida e resolver ali as perguntas que a troca criou | [Yukon](https://guide.yukon.ca/en/content-and-design/online-design-patterns/check-answers-page) | O que o objetivo pede fica **na tela do objetivo**. Diferença: depois de editar, vamos direto à prévia, que já é a conferência |
| Em carrossel, deslizar perto da borda pode virar "voltar", bolinhas avisam pouco, e o fim deveria estar a 3 ou 4 passos | [NN/g](https://www.nngroup.com/articles/mobile-carousels/) | Setas e nome da semana, sem bolinhas. Um impulso forte passa várias semanas, e o plano todo continua na aba Plano |
| Gesto de deslizar precisa de um equivalente por toque simples. O exemplo é um carrossel com botões dos dois lados | [WCAG 2.5.1](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures) | As setas não são opcionais |
| No Strava, os músculos entram e se corrigem depois da atividade. Um leitor reclama de não conseguir salvar o mapa sem nenhum | [Strava](https://support.strava.com/en-us/articles/15401529-muscle-map-for-strength-activities), [the5krunner](https://the5krunner.com/2026/05/21/strava-strength-training/) | O registro vem depois de "Feito", se edita sempre, e tirar todos os grupos salva |

**Limites:** li essas páginas pelo resumo da ferramenta, e não o texto inteiro. As reclamações são de uma a quatro pessoas cada. A busca pelo TrainAsONE não trouxe página dele. Não li Reddit nem avaliações de loja.

## O que muda no design existente

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Folha com três opções e, na terceira, lista com cinco "Editar" | uma tela só, com linhas que se tocam inteiras | duas listas para a mesma pergunta | 0261 |
| Editar, "Salvar", lista, "Ver o que muda", confirmar | editar, "Ver o que muda", confirmar | "Salvar" não salvava, e a volta à lista não decidia nada | 0261 |
| Título "O que muda" nos dois casos | "O plano continua de onde está" ou "O plano recomeça {hoje}" | é a primeira coisa a saber | 0261 |
| "Trocar", nos pendentes | "Desmarcar" | a palavra do app inteiro, e a volta que faltava (RN-82) | 0262 |
| – | uma folha "Como foi?" para grupos e comentário, que nunca abre sozinha | marcar continua em um toque | 0262 |
| Uma marca por dia, na última linha da coluna | uma por treino, no alto da coluna | a barra de abas cobre o que está embaixo | 0263 |
| Faixa parada | faixa que anda por semana, com setas | pedido; o gesto sozinho ninguém descobre | 0263 |

---

## 1. Mudar o plano

### Mapa

**Antes:** Plano → folha (3 opções) → lista (5 "Editar") → objetivo → data → folha da data → tempo → lista → "O que muda" → Hoje

**Depois:** Plano → **Mudar o plano** → **a resposta** → **a prévia** → Hoje

| Tarefa | Toques antes | Telas antes | Toques depois | Telas depois |
|---|---|---|---|---|
| Completar → melhorar o tempo, com o tempo já informado | 11, com a data de novo | 7 | **5** | 3 |
| A mesma, sem tempo recente | 12 | 8 | **5** | 3 |
| A mesma, informando o tempo no caminho | 14, mais digitar | 8 | **8**, mais digitar | 3 |
| Mudar a data | 4 | 2 | 4 | 2 |
| Semana mais leve | 3 | 2 | 3 | 2 |
| Corridas por semana | 7 | 5 | **5** | 3 |
| Informar o tempo | 8, mais digitar | 5 | **6**, mais digitar. Pelo treino, 5 | 3 |

Conta do toque em "Mudar o plano" até confirmar, com a data no mês aberto do calendário. "Telas" inclui folhas e voltas à mesma tela.

### Regras do fluxo

1. **Uma entrada.** "Mudar o plano", no Plano, no Perfil e no Hoje antes do início, abre a mesma tela. A folha de três opções deixa de existir. A de "Mudar treino" não muda.
2. **Só um botão muda o plano:** o da prévia, que diz o que faz. Exceção: "Data", sozinha, tem a prévia na própria folha.
3. **Voltar nunca joga fora.** Da prévia, volta à resposta; da resposta, à tela "Mudar o plano", com o que mudou guardado. Só **sair** do fluxo com algo mudado pergunta.
4. **Várias mudanças juntas:** voltar, ou "Mudar outra coisa" na prévia, e tocar em outra linha. Continua sendo uma mudança só no registro.
5. **O efeito aparece cedo.** Assim que algo muda, a linha acima do botão diz se o plano continua ou recomeça.
6. **Plano concluído não se muda (P-342).** Do dia seguinte ao objetivo em diante, o botão do Perfil é "Montar um plano novo", no mesmo lugar, e abre o mesmo caminho da aba Plano. "Fechar", no primeiro passo, descarta e deixa o plano concluído igual. "Tempo recente", no Perfil, continua sem "Informar" nem "Editar". Se o dia virar com "Mudar o plano" aberto e o plano tiver terminado, o fluxo fecha no Hoje, que já mostra "Plano concluído" e o botão certo.

### 1.1 Tela "Mudar o plano"

Título: "Mudar o plano". Apoio: "Toque no que quer mudar. Nada vale antes de você confirmar."

| Linha, toda tocável, com seta | Valor | Abre |
|---|---|---|
| "Objetivo" | "{Completar 10 km}", em destaque | 1.2 |
| "Data do objetivo" | "{Domingo, 11 abr}" | 1.3. Não aparece em "Sem objetivo" |
| "Tempo recente"; em "Melhorar o tempo", "Tempo recente e meta" | "{5 km em 28:00}. Meta de {56:50}" ou "Não informado" | 1.4 |
| "Corridas e outras atividades" | "{3 corridas, superiores 2 vezes}" | 1.5 |
| "Sua corrida hoje" | "{Iniciante, corrida mais longa de 8 km, 34 anos}" e a nota da 001 | 1.5 |
| Seção "Só esta semana" | | |
| "Deixar a semana mais leve" | "As corridas até domingo ficam 30% menores." ou o motivo de não valer | a folha da 001, com "Voltar" |

No fim: "Para mudar um treino só, toque nele e em Mudar treino."

- **Linha que mudou:** o valor novo, e o de antes riscado, como hoje.
- **Data que mudou porque a de antes não cabe mais (P-343):** embaixo da data nova, a frase da 1.2: "{24 jan}, a data de antes, ficou {antes do começo do plano novo}. Esta é a sugerida." Vale para qualquer resposta que a tenha trocado, e também na linha "Datas". Some se a pessoa escolher outra data ou voltar atrás.
- **Antes do início do plano:** no lugar de "Data do objetivo", "Datas", que abre o passo com o início e o fim.
- **Semana mais leve com algo mudado:** linha apagada, "Confirme ou descarte antes o que você mudou."

**Rodapé**, uma linha de texto e o botão:

| Estado | Linha | Botão |
|---|---|---|
| Nada mudou ainda | – | sem rodapé: não há o que confirmar |
| Só data, tempo ou meta | "O plano continua de onde está." | "Ver o que muda" |
| Outra resposta | "O plano recomeça na semana 1, {hoje}." ou "{amanhã}". Antes do início: "O plano novo começa {segunda, 4 jan}." | "Ver o que muda" |
| Falta a distância | "Falta só a distância do objetivo." | "Escolher a distância", que abre 1.2 no campo |
| Mudou e voltou ao que era | "O plano já está assim. Nada muda." | nenhum |

**Tamanho:** em 375 × 667, sem mudança, as cinco linhas e "Deixar a semana mais leve" terminam em 658, medido no protótipo do Design. Com o rodapé, a última rola. Em 390 × 844, tudo aparece nos dois casos.

### 1.2 Objetivo

Uma tela com tudo o que pertence à decisão. Título "Qual é o seu objetivo?", sem apoio.

1. **As três opções**, com a distância dentro da marcada, como hoje.
2. **"Data do objetivo"**, em "Completar" e "Melhorar o tempo": uma linha com "{Domingo, 11 abr}" e "Trocar".
3. **Tempo recente**, só em "Melhorar o tempo".
4. **Riscos** que a mudança criou, com os botões da 001. Todos aqui, porque a causa está aqui.

**Linha da data**

| Caso | Texto embaixo da data |
|---|---|
| Ficou a do plano | "É a data que o seu plano já tem." |
| Trocada pela pessoa | "Antes era {11 abr}." e o link "Voltar para {11 abr}" |
| Sugerida, porque não havia | o texto da 001: "Sugerida: {13} semanas cheias para…" |
| A do plano não cabe mais | "{11 jan}, a data de antes, ficou {antes do começo do plano novo / a mais de 52 semanas do começo}. Esta é a sugerida." |
| Falta a distância | "A data sugerida aparece quando você escolher a distância." Sem "Trocar" |

"Trocar" abre a folha do calendário, com "Usar esta data" e "Cancelar".

**Tempo recente**

| Caso | O que aparece |
|---|---|
| Não há | linha "Tempo recente, opcional" / "Com ele, cada treino vem com o pace, e o app sugere uma meta. Sem ele, valem o esforço e a zona." e "Informar" |
| "Informar" | abre ali os campos e a ajuda da 002, com o foco no título. Link "Seguir sem o tempo", que limpa e fecha |
| Tempo válido, ou já informado antes | "{5 km em 28:00}" e "Trocar"; embaixo, o campo "Sua meta para {10 km}", já preenchido, com a nota e "Voltar à sugestão" |

É a oferta única da RN-79: fica na tela, não interrompe, e "Ver o que muda" funciona sem ela.

**A meta, ao trocar a distância ou apagar**

| Caso | O campo da meta |
|---|---|
| Outra distância, mesmo com uma meta recém-digitada (P-340) | mostra na hora a sugestão da distância nova, com a nota dela e sem "Voltar à sugestão". Sem aviso à parte: o rótulo já diz "Sua meta para {21,1 km}" |
| De volta à distância do plano | a meta do plano, e não a que foi digitada no meio |
| "Outra" aberta, sem distância válida ainda | nada muda. A troca vale quando a distância é válida e diferente |
| Apagada ou incompleta, e "Ver o que muda" | o erro da 002, no campo |
| Apagada ou incompleta, e voltar (P-345) | volta a última válida: a que estava no campo antes de a pessoa mexer nele. Sem nenhuma, a sugestão. Um número que passou pelo campo no meio da digitação não conta. Se só isso mudou, nada mudou: sem rodapé e sem pergunta ao sair |

Leitor de tela: se a troca de distância tirou uma meta digitada, anuncia uma vez "Sua meta para 21,1 quilômetros, 2 horas, 6 minutos e 10 segundos." Em "Outra", só ao sair do campo da distância.

**De "Sem objetivo" para outro:** se algum plano teve distância, ela vem marcada. Se nenhum teve, abaixo de "Distância": "Falta só a distância. A data vem sugerida, e você pode trocar."

**Botão:** "Ver o que muda", sempre ativo, com a linha da 1.1 acima dele.

| Ao tocar | Acontece |
|---|---|
| Tudo certo | a prévia. Passando de 0,4 s, "Montando seu plano" |
| Sem distância | "Escolha a distância.", com rolagem e foco |
| Tempo pela metade | os erros da 002, com "Seguir sem o tempo" à vista |
| Nada mudou | acima do botão: "O plano já está assim. Nada muda." Substitui "Você ainda não mudou nada." no app todo, inclusive no UX-36 |

**Tamanho:** em 375 × 667, as opções, a linha da data e o título da oferta do tempo aparecem acima do rodapé; o resto rola. Em 390 × 844, tudo aparece. Com o teclado aberto, a linha de efeito some e o botão fica.

### 1.3 Data

Folha "Data do objetivo", com o calendário.

| Caso | Conteúdo | Botões |
|---|---|---|
| Só a data está mudando | o efeito da 001, que se refaz a cada data | "Mudar para {17 jan}", que **confirma**, e "Cancelar" |
| Já há outra mudança | só o calendário e "Entra junto com o que você já mudou." | "Usar esta data", que volta à tela 1.1, e "Cancelar" |

"Mudar para {17 jan}" só fecha a folha depois de salvar. Se não salvou, vale a 1.7.

### 1.4 Tempo recente e meta

A tela da 002, igual a partir daqui, do Perfil e do treino. Botão sempre "Ver o que muda". "Tirar o tempo" continua, e "Não tenho um tempo recente" sai: ninguém mais chega aqui sem pedir. Meta apagada segue a tabela da 1.2.

### 1.5 Corridas e atividades, e sua corrida hoje

Os passos S3 e S2 da 001, preenchidos, sem contagem e com "Ver o que muda". No S2, sem a oferta do tempo.

### 1.6 A prévia

| | Continua | Recomeça |
|---|---|---|
| Título | "O plano continua de onde está" | "O plano recomeça {hoje}" ou "{amanhã}". Antes do início: "O plano novo começa {segunda, 4 jan}" |
| Apoio | os da 001 e da 002, sem repetir o título: "As corridas que faltam ganham pace. Os dias e as distâncias não mudam." / "Os dias abaixo mudam." | "A contagem volta para a semana 1, mas você não volta do zero: o primeiro longão é de {8 km}, a partir do que você já corre. O que você já fez fica no Plano, em Semanas anteriores." |
| Botão | o da 002: "Usar este tempo", "Tirar o tempo", "Usar esta meta", "Mudar para {17 jan}" ou "Confirmar as mudanças" | "Recomeçar o plano". Antes do início: "Confirmar o plano novo" |
| Segundo botão | "Mudar outra coisa", que abre a 1.1 | o mesmo |

**Variações do apoio de "recomeça"**

| Caso | Texto |
|---|---|
| Começa amanhã | antes de tudo: "Hoje já tem treino marcado ou comentado." |
| Corrida e caminhada | "…mas você não volta do zero: segue da etapa em que está. O que…" |
| Passa a corrida e caminhada, e antes só corria (P-331) | "A contagem volta para a semana 1, com corrida e caminhada. O que…" |
| 28 dias sem correr | "A contagem volta para a semana 1, com treinos leves, porque faz {30} dias que você não corre. O que…" |
| Depois de um objetivo | soma a nota da recuperação da 001 |
| Antes do início | só "O plano ainda não tinha começado." |

**Ordem do conteúdo**

1. **Antes e depois do que a pessoa pediu**, só o que mudou: "Objetivo", "Data", "Tempo recente", "Meta", "Corridas por semana", "Outras atividades", "Sua corrida hoje". Hoje, trocar de 3 para 4 corridas não aparece na prévia. Se a data mudou porque a de antes não cabe mais, a linha "Data" traz embaixo o motivo, com a frase da 1.1 (P-343).
2. **O que isso causa:** "Pace do leve", "Semanas até o objetivo", "Maior longão", com as notas da 002.
3. **"Não muda: {a data, as corridas por semana e as outras atividades}."** Só em "recomeça", e só com o que ficou.
4. **Riscos**, com "Ver opções", que abre a resposta que resolve.
5. **Os dias que mudam**, como na 001.

A meta mostrada é a que será gravada (P-270 da 002).

### 1.7 Confirmar, desfazer e sair

- **Confirmou:** abre o Hoje, no alto, com "Pronto. {Frase da mudança}" e "Desfazer". Plano que começa amanhã soma: "Ele começa amanhã." Vale também para a data e a semana mais leve feitas por esta tela.
- **Desfazer:** o diálogo da 001. Se há comentário guardado, o texto vira: "O plano volta a como estava antes, e os seus comentários ficam. Depois, não dá para refazer." Se desfazer tiraria um treino que já tem comentário, não desfaz e diz: "Não dá mais para desfazer: um treino afetado já tem comentário." (P-330)
- **Sair com algo mudado**, pelo voltar, pelo gesto ou pelo botão do Android: "Descartar o que você mudou?" / "O plano continua como está." / "Continuar mudando" e "Descartar". Sem nada mudado, sai direto.
- **App fechado no meio:** a edição se perde e o plano fica como estava.

| Erro | Texto |
|---|---|
| Não montou | "Não consegui montar o plano novo" / "O seu plano continua como estava, e o que você mudou está aqui. Tente de novo." Botão "Tentar de novo". O texto de hoje diz "As suas respostas estão salvas", e aqui não estão |
| Não salvou ao confirmar a prévia | acima do botão: "Não consegui salvar. Tente de novo." O plano fica o de antes |
| Não salvou ao confirmar numa folha: data, semana mais leve ou "Mudar treino", aberta de qualquer tela (P-341) | a folha **não fecha**, a escolha fica, e acima dos botões: "Não consegui salvar. Tente de novo." O mesmo botão tenta de novo, e "Cancelar" sai sem mudar nada. O leitor de tela anuncia. O Hoje e o "Pronto." só aparecem depois de salvar. Enquanto salva, o botão fica ocupado e a folha não fecha |
| O dia virou | a prévia se refaz, com "O dia virou. Confira antes de confirmar." |

**Outras portas**

- **"Recomeçar do meu ponto de hoje"** (28 dias sem correr): vai direto à prévia. São dois toques, e "Mudar outra coisa" leva ao resto. Voltar sai para onde a pessoa estava.
- **"Corri e não marquei"** sem treinos para marcar: abre "Como você corre hoje?", como na 001, agora com "Ver o que muda". Voltar com algo digitado pergunta antes de descartar.

### Leitor de tela

- **Linha:** "Objetivo, completar 10 quilômetros. Botão." Mudada: "Objetivo, mudou. Agora: 10 quilômetros em menos tempo. Antes: completar 10 quilômetros. Botão."
- **Efeito acima do botão:** anunciado só quando passa de um tipo a outro, e não a cada toque.
- **Trocar o objetivo** não move o foco. Data e tempo vêm logo depois, na ordem da tela.
- **Prévia:** o foco vai ao título, que já diz se continua ou recomeça.
- **"Trocar" e "Informar":** "Trocar a data do objetivo", "Informar tempo recente".

---

## 2. Marcar e registrar

### Princípios

- **Marcar não abre nada.** Um toque e "Feito". O registro é um botão que aparece junto e pode ser ignorado, sem lembrete.
- **"Desmarcar" fica onde estava "Marcar"**, com a mesma palavra em todo lugar. O segundo toque de um toque duplo não conta (500 ms, como hoje).
- **Nada empurra o próximo alvo** enquanto a pessoa responde uma lista: por isso, os pendentes não ganham botão de registro.

### Onde aparece

| Lugar | Previsto | Feito | Não feito |
|---|---|---|---|
| **Card do Hoje** | como hoje | o texto de hoje, o registro e dois botões: {registrar} e "Desmarcar" | o texto de hoje, o registro, {registrar} e "Voltar para o plano" |
| **Outra atividade no mesmo dia** | nome e "Marcar" | nome, sinal de feito, "Feito" e "Desmarcar"; embaixo, o registro e {registrar} | nome, sinal, "Não feito"; embaixo, {registrar} |
| **Pendentes** | "Fiz" e "Não fiz" | sinal, "Feito" e "Desmarcar" | sinal, "Não feito" e "Desmarcar" |
| **Detalhe**, no rodapé | como hoje | "Desmarcar" | passado: "Marcar como feito" e "Desmarcar"; hoje: como na 001 |

- **"Não feito" que mudou outro treino ou passou para outro dia** não tem "Desmarcar". Vale o "Desfazer" da confirmação ou de "Mudanças no plano".
- **Pendente respondido** se comenta tocando no nome, que abre o detalhe.
- **Dia com corrida desmarcada e comentada**, em "Fazer em outro dia", quando o treino entraria no lugar dela: opção apagada, "Já tem corrida com comentário". Em "Fazer hoje": "Hoje já tem corrida com comentário." (P-330)
- **"Apagar tudo?"** diz: "O plano, as marcações, os comentários e as suas respostas somem do app, e não dá para desfazer." A frase seguinte, sobre a cópia de segurança e, no iPhone, os treinos compartilhados, continua como está. Os grupos entram em "marcações". (P-350)

**{registrar}, por caso**

| Treino | Sem registro | Com registro |
|---|---|---|
| Musculação feita | "Dizer o que treinei" | "Editar registro" |
| Corrida ou outra atividade, feita ou não; musculação não feita | "Comentar" | "Editar comentário" |
| Desmarcado, com comentário | – | "Editar comentário" |
| Previsto, sem resposta ou futuro, sem comentário | nada | – |

**O registro à vista:** os grupos numa linha ("Costas e posterior") e o comentário. No Hoje, até três linhas, com "…"; no detalhe, inteiro. No card previsto que tem comentário, ele fica **abaixo** de "Marcar como feito", para não tirar o botão da tela (UX-20).

### No detalhe

Seção **"Como foi?"**, entre a situação e "Blocos" (ou "Como fazer", em outra atividade), com o registro e o botão. Existe em treino feito ou não feito, de hoje ou passado, inclusive de plano anterior, e em qualquer treino que já tenha comentário. Fora disso, nem o título aparece.

### A folha "Como foi?"

Subtítulo: "{Superiores}, {hoje}".

| Parte | Texto e comportamento |
|---|---|
| **"O que você treinou"**, só em musculação feita | dez botões de marcar: "Peito", "Costas", "Ombros", "Bíceps", "Tríceps", "Abdômen", "Quadríceps", "Posterior", "Glúteos", "Panturrilha". Em inferiores, os quatro de perna vêm primeiro. Nada vem marcado |
| **"Comentário"** | campo de três linhas, que cresce até seis e depois rola por dentro. Apoio: "Fica neste celular e não muda o plano." Sem texto de exemplo dentro do campo |
| Contador | a partir de 400, no lugar do apoio: "{420} de 500" |
| Passou do limite | o campo aceita tudo. Embaixo: "Passou {12} do limite de 500 caracteres. Encurte para salvar." |
| "Apagar comentário" | link abaixo do campo, só se já há um salvo |
| Botões, lado a lado | "Salvar" e "Cancelar" |

| Ao tocar | Acontece |
|---|---|
| "Salvar" | salva os dois, fecha, e o registro aparece onde a pessoa estava. O leitor de tela diz "Salvo" |
| "Salvar" acima de 500 | não fecha nem corta: foco no campo, com o erro |
| "Salvar" com o campo vazio ou só com espaços | havia comentário: abre o diálogo de apagar. Musculação: salva os grupos, inclusive nenhum. Corrida ou outra atividade: "Escreva alguma coisa para salvar." |
| "Salvar" sem nada mudado | fecha |
| "Apagar comentário" | diálogo "Apagar o comentário?" / "Não dá para desfazer." / "Cancelar" e "Apagar". Depois, a folha fecha, salvo se há grupos mudados sem salvar |
| Fechar com algo mudado (cancelar, arrastar, véu, voltar do Android) | diálogo "Descartar o que você mudou?" / "O que já estava salvo neste treino continua." / "Continuar aqui" e "Descartar" |
| Não salvou | a folha **não fecha**, o texto fica, e acima dos botões: "Não consegui salvar. Tente de novo." |

**Teclado**

- Corrida: a folha abre com o campo em foco e o teclado aberto, porque comentar é a única coisa a fazer. Musculação: abre sem teclado, nos grupos.
- Com leitor de tela, o foco vai ao título e o teclado não abre sozinho.
- "Salvar" e "Cancelar" ficam sempre acima do teclado, também em 375 × 667. A tecla de retorno quebra a linha. Arrastar o conteúdo fecha o teclado, e não a folha.

**Leitor de tela:** grupo é caixa de marcar ("Costas, marcado"). "Dizer o que treinei, superiores de hoje." / "Comentar, leve 7 quilômetros de ontem." / "Desmarcar superiores." O comentário é lido inteiro no Hoje, mesmo cortado na tela. O contador é anunciado uma vez, ao passar de 500.

---

## 3. Faixa e dia sem medida

### Uma marca por treino

- **Lugar: no alto da coluna, acima do dia da semana**, como o Design escolheu: ao lado do número, duas marcas não cabem. Nunca abaixo do número. A causa do defeito é a ordem: a barra de abas cobre a tela de baixo para cima, e a marca era a última linha. Assim, se dá para ler o número, dá para ver a marca, com qualquer conteúdo em cima.
- **Dois treinos:** duas marcas, na ordem dos nomes, com a corrida primeiro. Cada uma tem lugar fixo, e a do previsto fica vazia. Com um treino só, a marca fica no centro. O círculo meio cheio deixa de existir.
- **Não feito**, além da marca, risca a distância da corrida ou o nome da outra atividade. O ícone, no dia sem corrida, só esmaece.
- **Formas:** feito, não feito e sem resposta continuam com três formas diferentes. Previsto não tem marca.

| Corrida | Superiores | Marcas | Riscado |
|---|---|---|---|
| não feita | prevista | X e vazio | distância |
| não feita | feita | X e visto | distância |
| prevista | feita | vazio e visto | – |
| sem resposta | não feita | "?" e X | "Superior" |

**Leitor de tela:** a frase da 002, com a situação de cada treino.

### Dia sem medida

**Ícone da atividade no lugar da distância, e o nome curto embaixo.** Recomendo ícone, e não emoji, por quatro critérios:

1. **Cor:** o emoji traz a dele, e o braço é amarelo, que agora só pode ser alerta (RN-92).
2. **Estado:** precisa aparecer normal, esmaecido e na coluna escura de hoje, nos dois temas.
3. **Constância:** o emoji muda de desenho entre iPhone, Android e web.
4. **Repetição:** o app já usa o ícone na linha "Superiores" do Hoje. É o mesmo sinal.

O desenho está no [`3-design.md`](3-design.md), seção 2. Descanso continua sem nada ali: o vazio é a informação. Dia com corrida mantém a distância e os dois nomes.

**Nome curto da musculação (P-320): "Superior" e "Inferior", no lugar de "Força".** O haltere é o mesmo para os dois, então o nome é o único que os separa. E a diferença importa a quem corre: inferiores ontem pesam no treino de hoje. É também como se fala na academia. Vale também como segundo nome, em dia com corrida, e muda a tabela de nomes da 002. O nome completo, "Superiores" e "Inferiores", continua no Hoje, no Plano, no detalhe e no leitor de tela. "Superior" ocupa 49 dos 50 pt da coluna em 375: se encostar no vizinho, usa a letra estreita que "Descanso" já usa, e não volta a "Força".

### Alto do Hoje, só com outra atividade

O nome ("Inferiores"), com a mesma seta da corrida, o apoio **"Hoje não tem corrida."**, que responde à pergunta do dia, e, no lugar da linha da corrida, **o desenho da atividade** (na musculação, a barra com anilhas). Aceito o desenho no lugar do ícone grande que eu pedia: ocupa o mesmo espaço da corrida e mostra previsto, feito e não feito do mesmo jeito. Superiores e inferiores têm o mesmo desenho, e o nome grande os separa. No detalhe, vale o desenho, sem a frase, porque o dia pode ser outro. Sem número nem duração, e o desenho fica fora do leitor de tela. Leitor de tela: "Inferiores. Hoje não tem corrida. Previsto. Abre o detalhe."

---

## 4. Outras semanas

**Cabeçalho da faixa**, com a mesma altura em toda parada (44 pt na letra padrão, mais com letra grande): seta à esquerda, nome no meio, seta à direita. As setas não mudam de lugar.

| Parada | Nome no meio |
|---|---|
| Ao abrir: hoje, 3 antes e 3 depois | "{26 fev a 4 mar}" |
| Semana deste plano | "Semana {10}, {8 a 14 mar}" |
| Semana de plano anterior | "Plano anterior, {4 a 10 jan}" |
| Semana com dias de dois planos | "{11 a 17 jan}" |
| Hoje não está à vista | o nome e, embaixo, "Voltar a hoje". O meio inteiro é o botão |

**Como anda**

- **Deslizar ou tocar na seta** leva à semana, de segunda a domingo, do primeiro dia que ainda não está à vista. Exemplo: na segunda, 1 de março, a faixa abre em 26 fev a 4 mar. Para a frente, 1 a 7 mar; depois, 8 a 14. Para trás, 22 a 28 fev.
- Os dias correm sem se repetir nem pular. Um impulso forte passa várias semanas e para numa segunda-feira.
- **Voltar a hoje:** o botão do meio ou a aba Hoje, já estando nela, que também sobe ao alto. Reabrir o app e virar o dia fazem o mesmo.
- **No limite:** a seta fica apagada, no lugar, e o gesto encosta e volta.
- Abrir um treino e voltar mantém a semana.

**Semana sem os dias:** os sete dias e números, apagados e sem toque, e embaixo, na largura toda:

| Semana | Texto |
|---|---|
| Futura | "{27,5 km, longão de 9,5 km}" / "Os treinos de cada dia aparecem uma semana antes." Os formatos são os da lista do Plano |
| Do objetivo | "{25 km, contando o objetivo}" / "Objetivo: {10 km}, {domingo, 11 abr}" / a mesma frase |
| Passou com o app fechado | "O app ficou fechado nesta semana, e ela não tem treinos." |
| Inteira fora de um plano | "Sem plano nesta semana." |
| Só alguns dias fora de um plano | "Sem plano" na coluna, em duas linhas |
| Só alguns dias com o app fechado, na semana de hoje, em outra ou na faixa ao abrir (P-344) | "App fechado" na coluna, em duas linhas, igual a "Sem plano": sem marca, sem ícone e sem toque |

**App fechado, fora da faixa:** na aba Plano, a linha desses dias diz "O app ficou fechado", no lugar de "Descanso", inativa como ela. Vale em "Esta semana" e depois, quando a semana passa para "Semanas anteriores". Descanso de verdade continua "Descanso": o app só diz que ficou fechado quando sabe. Num estado já salvo sem essa informação, o dia fica como está.

Na letra padrão, a altura é a mesma nas semanas com e sem dias. A partir de 130%, o texto da semana sem dias pode crescer para baixo: as setas, em cima, não se mexem, então nada pula embaixo do dedo.

**Conflitos de gesto**

- **iPhone:** o Hoje é a raiz da aba e não tem tela anterior, então o gesto da borda não faz nada ali. Trocar de aba deslizando não existe e não deve existir.
- **Web e Android:** a borda é do navegador ou do sistema. Deslizar começa em qualquer ponto de dentro da faixa, e as setas cobrem o resto.
- **Vertical e lateral:** depois que o movimento toma uma direção, a outra não responde. Tocar com a faixa andando só para, sem abrir o dia.
- **Movimento reduzido:** as setas trocam a semana sem animação.
- **Letra a partir de 130%:** a semana não cabe na largura e rola por dentro, como hoje; as setas continuam andando por semana.

**Leitor de tela:** "Semana anterior" e "Próxima semana", botões, com "indisponível" no limite. Depois do toque, o foco fica na seta e a semana é anunciada: "Semana 10, 8 a 14 de março. 27,5 quilômetros, longão de 9,5 quilômetros." Só os dias da parada atual entram na leitura. "Voltar a hoje" anuncia "De volta a hoje". Dia sem treino se lê com a data e "Descanso", "Sem plano", "Ainda sem treinos" (a semana ainda não tem dias) ou "O app ficou fechado" (P-331).

**Seta no limite, em toda plataforma (P-346):** continua no lugar e na ordem de leitura, com o foco, e o toque não faz nada. Na web, isso é `aria-disabled="true"`, e não o botão desligado do navegador, que perderia o foco de quem acabou de chegar ao fim.

---

## 5. Botão do `.workout` na web

A seção "Apple Watch" do detalhe, no mesmo lugar, com o mesmo texto e o mesmo botão do iPhone. Ao tocar, embaixo do botão:

**"No app do iPhone, este botão abre a folha de compartilhar. Nesta prévia, ele só mostra o lugar: nada é criado nem enviado."**

- É informação, sem cor nem ícone de alerta. Fica até a pessoa sair da tela, e o leitor de tela anuncia.
- O botão está no **detalhe** do treino, abaixo dos blocos: Hoje, tocar no treino, rolar. Vale dizer isso ao usuário na entrega.

---

## 6. Critérios para o QA

| # | Critério |
|---|---|
| UX-38 | "Mudar o plano" abre a mesma tela no Plano, no Perfil e no Hoje antes do início, e a folha de três opções não existe |
| UX-39 | De "Completar 10 km" a "Melhorar o tempo" confirmado: 5 toques e 3 telas, com ou sem tempo recente. Nenhuma tela aparece sem a pessoa tocar nela |
| UX-40 | Data em 4 toques, semana mais leve em 3, corridas por semana em 5 |
| UX-41 | "Salvar" não existe em "Mudar o plano" nem no tempo recente. Só o botão da prévia e "Mudar para {data}" mudam o plano |
| UX-42 | Na tela do objetivo, a data do plano aparece preenchida, e a oferta do tempo não impede "Ver o que muda" |
| UX-43 | A linha acima do botão, o título da prévia e o botão dizem a mesma coisa, continua ou recomeça, em toda combinação da RN-80 |
| UX-44 | A prévia mostra o antes e o depois de tudo o que a pessoa trocou, inclusive corridas por semana e atividades. "Não muda:" só lista o que ficou igual |
| UX-45 | Voltar da prévia e da resposta não perde nada. Sair com algo mudado pergunta, pelo botão, pelo gesto e pelo voltar do Android; sem nada mudado, não pergunta |
| UX-46 | Mudou e voltou ao que era: "O plano já está assim. Nada muda.", sem prévia |
| UX-47 | "Recomeçar do meu ponto de hoje" chega à prévia em um toque, e confirma no segundo |
| UX-48 | Falha ao montar em "Mudar o plano" não diz que as respostas estão salvas |
| UX-49 | Marcar um treino nunca abre folha, teclado nem pergunta |
| UX-50 | Onde há "Marcar" ou "Fiz", o mesmo lugar mostra "Desmarcar" depois. Toque duplo marca e não desmarca |
| UX-51 | Nos pendentes, responder uma linha não muda a posição das outras |
| UX-52 | Em 375 × 667, com o teclado aberto, o campo do comentário e "Salvar" aparecem inteiros |
| UX-53 | Colar 600 caracteres mostra o aviso sem cortar. Falha ao salvar mantém a folha e o texto. Fechar com texto novo pergunta |
| UX-54 | Os grupos só aparecem na folha de musculação feita. Tirar todos e salvar funciona |
| UX-55 | Em 375 × 667 e 390 × 844, com pendentes e aviso, em qualquer ponto da rolagem: número do dia visível, marca visível |
| UX-56 | Dois treinos no dia: uma marca para cada um que não é previsto, na ordem dos nomes. Não feito risca o treino certo |
| UX-57 | Dia só com outra atividade tem ícone e nome na faixa e, no alto do Hoje, nome, "Hoje não tem corrida." e o desenho da atividade. No detalhe, o desenho sem a frase. Na faixa, superiores é "Superior" e inferiores é "Inferior", e "Força" não aparece |
| UX-58 | Tudo o que o gesto faz as setas fazem. No limite, a seta fica apagada e no lugar |
| UX-59 | Trocar de semana não muda a posição das setas, em qualquer tamanho de letra, nem a altura da faixa, na letra padrão, com e sem dias detalhados |
| UX-60 | Com leitor de tela, a seta mantém o foco e anuncia a semana, e os dias de outras semanas não são lidos |
| UX-61 | Na web, o toque no botão do Apple Watch mostra a frase da seção 5, sem aparência de erro |
| UX-62 | A 200%, a tela "Mudar o plano", a prévia, a folha "Como foi?" e o cabeçalho da faixa não cortam nem sobrepõem |
| UX-63 | Meta 55:00 digitada e distância trocada para 21,1 km: o campo mostra a sugestão nova antes de qualquer outro toque, e a tela única e a prévia mostram a mesma. De volta a 10 km, a meta do plano |
| UX-64 | Com a gravação falhando, "Mudar para {data}", a semana mais leve e "Mudar treino" mantêm a folha aberta, com a escolha e "Não consegui salvar. Tente de novo." acima dos botões. Quando a gravação volta, o mesmo botão conclui |
| UX-65 | Com o plano concluído, "Mudar o plano" não aparece em lugar nenhum. "Montar um plano novo", no Perfil, chega ao plano novo com os três objetivos, e "Fechar" deixa o concluído igual |
| UX-66 | Data que não cabe mais, trocada só pelas corridas por semana: a frase do motivo está na tela única e na prévia, igual à da tela do objetivo, e o leitor de tela a lê junto com a linha |
| UX-67 | App fechado de 12/01 a 12/02, uma sexta: na faixa, ao abrir e na semana, os dias de segunda a quinta que estão à vista dizem "App fechado". No Plano, "O app ficou fechado". Nenhum diz "Descanso", e um descanso de verdade continua dizendo |
| UX-68 | Meta apagada, ou só "5" digitado, e voltar: a última válida, na linha e no campo, sem "0:00", sem rodapé e sem pergunta ao sair. "Ver o que muda" com o campo vazio mostra o erro |
| UX-69 | Na web, a seta no limite tem `aria-disabled="true"` e mantém o foco. No iPhone e no Android, o leitor diz que está indisponível (com a P-312) |
| UX-70 | "Apagar tudo?" cita os comentários, no texto comum e no do iPhone |
| UX-71 | As duas recusas da P-330 aparecem com o texto exato, e o comentário continua lá |

O UX-20 continua valendo: nada desta entrega tira "Marcar como feito" da primeira tela em 375 × 667.

## Para as próximas etapas

- **Design:** respondido no [`3-design.md`](3-design.md), que conferi. Alinhei aqui o lugar das marcas, o desenho no alto do Hoje, a altura da faixa com letra grande e o lugar do contador. A P-320 está decidida na seção 3.
- **Desenvolvedor:** a tela do objetivo reúne peças que já existem (opções, folha da data, oferta do tempo e meta). P-302, P-303 e as novas P-310 a P-313.
- **Pendências:** a P-300 e a parte de UX da P-301 estão respondidas aqui.
- **Rodada 2, Design:** só confirmar as peças da tabela "Rodada 2" e medir duas coisas em 375: "fechado" na coluna de 50 pt (se encostar no vizinho, a letra estreita de "Descanso") e a folha da data com a mensagem de erro acima dos botões.
- **Rodada 2, Desenvolvedor:** P-340 a P-346 e P-350. Na P-344, o estado hoje não guarda quando o app foi aberto: como saber é decisão técnica, desde que nada salvo se perca (RN-93).

VEREDITO: aprovado
