# 3. Design: Meu plano no celular

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)

## Rodada 3

Só espaço e quebra de linha. Nenhum token, cor ou ADR muda, e o protótipo fica como está. Medi no app em 375 × 667 e 390 × 844, com os textos novos no lugar dos antigos.

**P-131, ação longa com letra grande.** Vale para link e botão compacto, em toda tela:

- A ação nunca passa da largura do grupo. O que não cabe quebra em linhas, sem reticências e sem encolher a letra.
- Link quebrado fica alinhado à esquerda, como o texto acima dele. Hoje sairia centrado. Botão continua centrado.
- 44 é o mínimo: com duas linhas, as duas são o alvo. "Recomeçar do meu ponto de hoje" fica com 303 × 96.
- 8 entre linhas de links, em qualquer tamanho de letra. Hoje é 0, e UX pede 8 entre alvos.
- A partir de 130%, a folga dentro do link some: 8 acima do grupo de links, e 0 embaixo dele no bloco de aviso, no lugar dos −10.

**O mesmo defeito no aviso de risco:** a 200%, o botão "21,1 km até 20 jun 2027" passa 6 pt para fora do bloco. Não sai da tela, por isso escapou da conferência. A regra acima resolve.

**Textos novos de UX: cabem, sem ajuste.**

| Onde | 375 × 667 | 200% |
|---|---|---|
| S4, data sugerida | 6 linhas. O rodapé corta na quinta, com o fio, e rolando aparecem o resto e "Escolher outra data" (390 × 844: 5 linhas, tudo à vista) | 11 linhas, rola inteiro |
| Resumo, nota mais longa | 3 linhas. "Datas" começa acima do rodapé e o fio mostra que continua | 7 linhas, rola inteiro |

**Não conferido:** a quebra no iPhone e no Android. Simulei o ajuste na web.

## Rodada 2

Olhei o app rodando na web em 390 × 844 e 375 × 667, claro e escuro, com o plano feito pelo motor de verdade, ao lado do protótipo. **O app é o que desenhei, e nenhuma tela caiu na lista de sinais de IA.** As correções são de acabamento, e três das cinco vêm do meu próprio desenho (P-112 a P-114). Sem pesquisa nova e sem ADR: são precisões dos ADRs 0242 e 0244.

**Corrigir agora**, com o [Desenvolvedor](pendencias.md):

| ID | Tela | O que está ruim | Medida |
|---|---|---|---|
| P-111 | Detalhe de outra atividade | "Previsto" encosta no chão cinza: 4 pt entre os dois | 22 pt, como no Hoje |
| P-112 | Plano, antes e depois, "Próximo treino" | A silhueta fica apoiada numa caixa fixa e parece desalinhada do nome: um leve fica 8 pt abaixo do centro da linha | Caixa da altura do desenho, centrada. A faixa de 7 dias não muda |
| P-113 | Hoje, antes do início | "Seu plano começa segunda, 4 jan 2027" dá 4 linhas de 72 pt e nada domina | "Seu plano começa" em `tipo`, a data em `grande`, 6 pt entre as duas |
| P-114 | Setup, resumo, "Mudar o plano", "O que muda" | O rodapé corta o conteúdo sem aviso. No resumo, em 375 × 667, "Tempo de hoje" some e a lista parece terminada | Fio de `linha` em cima de todo rodapé fixo, como já é no detalhe |
| P-115 | Hoje, dia do objetivo | A seta depois dos dois-pontos ("É hoje: >") quebra a frase | Sem seta. O toque continua abrindo o detalhe |

P-110 é de UX: com dois motivos no mesmo aviso, a segunda frase fica sem sujeito.

**Textos e estados novos de UX** (telas no protótipo):

| O quê | Decisão |
|---|---|
| S1 com o apoio longo | Cabe em 375 × 667: são 4 linhas, e a última opção termina em 544 com uma escolha aberta. O botão começa em 603. Nada muda |
| Perfil e "Apagar tudo?" | Conferidos no app com os textos novos: cabem ou rolam, e o diálogo tem 5 linhas no menor aparelho |
| "Mudar a data" | A linha dos dias que mudam em `textoForte`, e o resto em `texto`. Botões lado a lado, com fio em cima: sobram 60 pt a mais para a lista |
| "Semanas anteriores" | Título do plano em `valor`, entre a semana (17) e a fase (26). Semana que não abre fica apagada |
| Dois longões no aviso | O mesmo bloco, com o título em 2 linhas. Fica depois do treino e não empurra "Marcar como feito" |
| Semana de recuperação | Sem cor nem marca no gráfico: o degrau baixo já é a informação, e a lista diz o nome |

**As minhas pendências:** P-20 e P-22 confirmadas, com os tokens na tabela. No P-22, o cálculo dá razão ao Desenvolvedor: no escuro, o progresso em `cor` teria 2,4 de contraste com o trilho, abaixo do mínimo de 3; em `traco`, tem 4,0. P-06 fica para depois da validação do usuário.

**Protótipo:** sem as frases da P-90, com as correções P-112 a P-115 e cinco telas novas: antes do início, dia do objetivo, dois longões, "Mudar a data" e "Semanas anteriores".

**Depois, sem abrir rodada:**

- Antes do início, a faixa pode ter os 7 dias vazios. Escondê-la nesse caso é decisão de UX.
- Com dois motivos no aviso do topo, em 375 × 667, a barra de abas cobre 7 pt de "Marcar como feito". A tela rola.
- Em "Mudar o plano", a resposta antiga riscada passa por baixo de "Editar". Deveria parar 56 pt antes, como a nova.

**Não conferido:** calendário do iPhone dentro da folha, que na web é um campo comum, e tudo o que já dependia do aparelho.

Fluxos e textos: [`2-ux.md`](2-ux.md). Telas: [`prototipo.html`](prototipo.html), que abre em qualquer navegador; com `?se` no endereço, mostra em 375 × 667. Decisões: ADRs [0242](../../decisions/0242-a-linha-do-treino.md), [0243](../../decisions/0243-azul-pista-e-barlow.md) e [0244](../../decisions/0244-telas-sem-card-e-componentes-novos.md).

**Como ler:** o protótipo manda na aparência, e este documento, nos números, nos estados e no que o protótipo não mostra. Medidas em pt.

## A ideia visual: a linha do treino

Todo treino é desenhado como **uma linha só**: a altura é o esforço, e a largura, a distância. É o mesmo traço grosso do ícone Ritmo.

- **Contorno é o que falta correr. Cor cheia é o que já foi feito.** Marcar como feito enche a linha da esquerda para a direita, e a cor desce e toma a tela.
- A mesma forma em três tamanhos: o treino (Hoje e detalhe), a semana (faixa e Plano) e o plano inteiro (gráfico de volume).
- No descanso, a linha é só o chão.

É aqui que o app é ousado. O resto fica quieto: fundo branco ou preto, sem card de treino, sem contorno em volta de grupo, sem chip de status, uma cor só.

## O que muda

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Card do treino com ícone em quadradinho e chip "Previsto" | Número de 120 pt e a linha, direto no fundo | Card, ícone e chip iguais em toda tela eram o que mais parecia modelo pronto; nada dominava | 0242, 0244 |
| Azul-ardósia `#3d5a80` | Azul-pista `#0047E1` | O usuário gosta de um tom só e associa cor forte a motivação. Mesma família, com energia | 0243 |
| Verde para feito e amarelo para não feito | Azul cheio para feito, cinza tracejado para não feito | Eram duas cores a mais competindo com a marca. A forma e a palavra já dizem a situação | 0242, 0243 |
| DM Sans, com o maior número em 30 pt | Barlow Condensed nos números e títulos, Barlow no texto | Desenho de placa de estrada e número de peito; estreita, deixa o número ser enorme | 0243 |
| Faixa com sete caixas de contorno e selo | Colunas sem caixa, com a silhueta e a marca | Sete molduras pesavam mais que o conteúdo | 0242, 0244 |
| Hoje elevado, saindo da barra | Círculo de 30 no nível da barra | Com três abas, não precisa se destacar pela altura, e o círculo cobria conteúdo | 0244 |
| Botões e opções em pílula ou card | Botão com raio 14; opções em linhas de borda a borda | Hierarquia pela posição e pela cor, não pela moldura | 0244 |
| Aviso de risco em fundo rosa com contorno | Bloco neutro, com ícone e título em vermelho | Risco avisa e não impede: não pode parecer erro | 0244 |

**Fica:** o nome, o ícone Ritmo (muda só a cor do fundo), os ícones Phosphor, o tema pelo sistema, frase sem ponto médio e sem caixa alta, e o antes riscado com o depois embaixo.

## Pesquisa

| Fonte | O que aproveitei |
|---|---|
| [TrainingPeaks, montador de treino](https://help.trainingpeaks.com/hc/en-us/articles/235164967) | Lá, arrastar a borda do bloco muda a distância ou a duração: largura proporcional já é linguagem de quem treina. Aqui ela vira linha contínua e identidade, e não um gráfico de apoio |
| [Runna, guia do app](https://support.runna.com/en/articles/18490602-your-quick-guide-to-navigating-the-runna-app) | A tela inicial junta treino do dia, próximos e gráfico semanal. Confirmou a ordem do Hoje |
| [Nike Run, Porto Rocha](https://portorocha.com/nikerun) | Uma cor, uma família de letra e um sinal gráfico seguram a identidade em qualquer lugar |
| [Supercharge, sinais de IA em interface](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design) | Lista de conferência: card desnecessário, raio e contorno iguais em tudo, selo em pílula, brilho e degradê |
| [Apple HIG, tipografia](https://developer.apple.com/design/human-interface-guidelines/typography) | Texto padrão de 17 e mínimo de 11; com letra grande, empilhar no lugar de cortar |
| [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) | O iPhone não vibra com pouca bateria ou com a função desligada: a vibração nunca é o único sinal |

**Limite:** li textos, não usei os apps nem vi as telas deles. A cor e a letra foram escolhidas comparando renderizações minhas (azuis, um verde e um magenta; 12 pares de letra), não com usuários.

## Tokens

### Cor

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `fundo` | `#FFFFFF` | `#000000` | tela, barra de abas, rodapé |
| `superficie` | `#F0F2F5` | `#1A1C21` | botão secundário, dia de hoje, bloco de aviso |
| `folha` | `#FFFFFF` | `#1A1C21` | folha e diálogo |
| `alca` | `#DFE3E8` | `#4A4E58` | alça da folha |
| `superficieNaFolha` | `#F0F2F5` | `#2B2E35` | botão secundário dentro da folha |
| `linha` | `#DFE3E8` | `#30333B` | divisória, trilho do progresso, chão do descanso |
| `contorno` | `#7A828E` | `#7F8794` | rádio livre, silhueta de não feito |
| `texto` | `#101318` | `#F6F7F9` | |
| `textoSecundario` | `#565D69` | `#A6ADB9` | apoio, rótulo, opção que não vale |
| `cor` | `#0047E1` | `#1A5CFF` | preenchimento: botão, escolha marcada, feito |
| `corPressionada` | `#0039B8` | `#1249D6` | |
| `traco` | `#0047E1` | `#5B8DFF` | a linha, link, aba atual |
| `sobreCor` | `#FFFFFF` | `#FFFFFF` | |
| `sobreCorSecundario` | `#D9E4FF` | `#EEF3FF` | apoio sobre `cor` |
| `sobreCorBotao` | `rgba(0,0,0,0.22)` | igual | "Desmarcar" sobre `cor` |
| `sobreCorTrilho` | `rgba(255,255,255,0.3)` | igual | trilho do progresso sobre `cor`, no S1 |
| `marcada` | `#EAF0FE` | `#0D1B42` | fundo da opção marcada |
| `risco` | `#B3261E` | `#FF8A80` | risco, erro de campo, "Apagar tudo" |
| `veu` | `rgba(10,12,16,0.5)` | `rgba(0,0,0,0.62)` | atrás da folha e do diálogo |

`cor` é só fundo, e `traco` é só linha, ícone e texto: no escuro são tons diferentes, e trocar um pelo outro quebra o contraste. A barra de progresso conta como linha: é `traco` sobre `linha`, e `sobreCor` sobre `sobreCorTrilho` no S1. Saem os tokens de status, `primariaSuave`, `bordaForte` e `riscoSuave`.

**Contraste calculado (WCAG 2.x), claro / escuro:**

| Par | Razão | Mínimo |
|---|---|---|
| `texto` sobre `fundo`; `superficie`; `marcada` | 18,6 / 19,6; 16,6 / 15,9; 16,3 / 15,6 | 4,5 |
| `texto` sobre `superficieNaFolha` | 16,6 / 12,7 | 4,5 |
| `textoSecundario` sobre `fundo`; `superficie`; `marcada` | 6,6 / 9,3; 5,9 / 7,5; 5,8 / 7,4 | 4,5 |
| `traco` sobre `fundo`; `superficie` ou `folha` | 7,0 / 6,7; 6,3 / 5,4 | 4,5 |
| `sobreCor` sobre `cor`; `corPressionada` | 7,0 / 5,2; 9,2 / 7,1 | 4,5 |
| `sobreCorSecundario` sobre `cor` | 5,5 / 4,7 | 4,5 |
| `sobreCor` sobre `cor` com `sobreCorBotao` | 9,7 / 7,6 | 4,5 |
| `risco` sobre `fundo`; `superficie` ou `folha`; `marcada` | 6,5 / 9,2; 5,8 / 7,5; 5,7 / 7,3 | 4,5 |
| `contorno` sobre `fundo`; `superficie`; `marcada` | 3,9 / 5,8; 3,5 / 4,7; 3,4 / 4,6 | 3 |
| `cor` sobre `fundo`; `superficie` ou `folha`; `marcada` | 7,0 / 4,0; 6,3 / 3,3; 6,2 / 3,2 | 3 |
| Progresso: `traco` sobre `linha`; `sobreCor` sobre `sobreCorTrilho` | 5,5 / 4,0; 3,8 / 3,1 | 3 |

`superficie` sobre `fundo` fica em 1,1 / 1,2. Por isso botão secundário sempre tem texto que diz a ação: o fundo ajuda, mas não é o que o identifica. `alca` sobre `folha` fica em 1,3 / 2,0: ela só sugere o gesto, e toda folha fecha também por botão.

### Letra

Pacotes `@expo-google-fonts/barlow` e `@expo-google-fonts/barlow-condensed`, licença OFL. Os dois têm algarismos tabulares (`tnum`, conferido no arquivo), usados com `fontVariant: ['tabular-nums']` onde há coluna de números. Sai a DM Sans.

| Estilo | Fonte | Tamanho / linha | Uso | Aumento máximo |
|---|---|---|---|---|
| `heroi` | BarlowCondensed_700Bold, espaço −1,5 | 120 / 96 | a medida do treino, a distância do objetivo | 1,2 |
| `heroiUnidade` | BarlowCondensed_600SemiBold | 42 / 42 | "km", "min" | 1,2 |
| `grande` | BarlowCondensed_700Bold, espaço −0,5 | 72 / 66 | "Dia de descanso", "Plano concluído" | 1,3 |
| `grandeCompacto` | BarlowCondensed_700Bold | 56 / 54 | objetivo no resumo, "Correr com regularidade" | 1,3 |
| `titulo` | BarlowCondensed_700Bold | 40 / 42 | título de tela | 1,5 |
| `campo` | BarlowCondensed_700Bold | 44 / 46 | valor digitado | 1,5 |
| `data` | BarlowCondensed_600SemiBold | 34 / 38 | data do objetivo no S4 | 1,5 |
| `secao` | BarlowCondensed_700Bold | 28 / 32 | título de seção, de folha e de diálogo | 1,5 |
| `tipo` | BarlowCondensed_600SemiBold | 26 / 30 | tipo do treino, fase, pendentes | 1,5 |
| `valor` | BarlowCondensed_600SemiBold, tabular | 20 / 24 | pace, intensidade, número do dia, atalhos, título de plano em "Semanas anteriores" | 1,8 |
| `texto`, `textoForte` | Barlow_500Medium, Barlow_600SemiBold | 17 / 24 | corpo, linha, link | sem limite |
| `botao` | Barlow_600SemiBold | 17 / 22 | | sem limite |
| `apoio`, `apoioForte` | Barlow_500Medium, Barlow_600SemiBold | 15 / 21 | apoio, situação, rótulo | sem limite |
| `legenda`, `legendaForte` | Barlow_500Medium, Barlow_600SemiBold | 13 / 17 | faixa, notas | sem limite |
| `aba` | Barlow_600SemiBold | 12 / 14 | barra de abas | 1,3 |

- "Aumento máximo" é o `maxFontSizeMultiplier`. Só o que já é enorme tem limite.
- `heroi` tem linha menor que a letra. Se algum aparelho cortar o topo ou a vírgula, usar linha 120 com margem vertical de −12.
- Número e unidade nunca se separam: espaço inseparável em "7 km", "14 mar", "2 vezes".

### Espaço e forma

| Token | Valor | Uso |
|---|---|---|
| `espaco` | 4, 8, 12, 16, 20, 28, 40 | dentro do item 4 a 8; entre itens 12 a 16; antes de seção 28; antes de bloco novo 40 |
| margem da tela | 20 | a linha, a opção marcada, a linha de hoje e o campo de feito vão de borda a borda |
| `raio.controle` | 12 | atalho, contador, coluna de hoje, botão de 44 |
| `raio.botao` | 14 | botão de 52 |
| `raio.bloco` | 16 | aviso |
| `raio.folha` | 24 | cantos de cima da folha; diálogo |
| divisória | 1 px físico (`hairlineWidth`) em `linha` | só entre linhas de lista |

Sem sombra em nenhum lugar. A folha se separa pelo véu.

## Componentes

### LinhaDoTreino (grande) e Silhueta (pequena)

A geometria está pronta no script do protótipo, em `pontos`, `caminho` e `simples`: funções puras, que podem virar um módulo com teste unitário.

| Regra | LinhaDoTreino | Silhueta |
|---|---|---|
| Altura do esforço, sobre a altura base | caminhada 0,16; leve 0,36; moderado, limiar e ritmo do objetivo 0,68; forte 1 | igual |
| Altura base | 98 no Hoje, 132 no detalhe | 24 na faixa, 28 no Plano, 26 no antes e depois |
| Altura ocupada | só até o maior esforço do treino: um leve é baixo | na faixa, base fixa, para os dias dividirem o mesmo chão; em lista e no próximo treino, a do desenho, centrada na linha |
| Largura | a da tela; o chão entra e sai pelas bordas, 20 de cada lado | proporcional à distância: 4 por km na faixa (máximo 46), 11 por km no Plano (máximo 124); mínimo 12; com mais de um bloco, 28 |
| Se a semana passa do máximo | – | a escala da semana inteira cai para a maior corrida caber |
| Rampa entre esforços | 14, no máximo 42% do trecho | 4 |
| Canto | 7 | 2 |
| Traço | 8; com trecho estreito, 62% dele, nunca menos de 4 | 2 |
| Repetições | todas | no máximo 3, com trechos iguais e largura mínima de 36 |
| Corrida e caminhada | largura pelo tempo | 3 ondas, 36 de largura |

| Situação | Silhueta | Marca na faixa e na lista (Phosphor, 18 e 16) |
|---|---|---|
| Previsto | contorno em `traco` | – |
| Feito | cheia em `cor` | `CheckCircle` cheio, `traco` |
| Não feito | contorno tracejado (3, 3) em `contorno` | `XCircle` regular, `textoSecundario` |
| Sem resposta | contorno em `traco` | `Question` cheio, `texto` |
| Dia misto | a da corrida | `CircleHalf` cheio, `traco` |

Outra atividade usa o ícone no lugar da silhueta, 20 a 22, em `textoSecundario`: `Barbell`, `PersonSimpleSwim`, `PersonSimpleBike`, `Lightning`, `SoccerBall`, `PersonSimpleTaiChi`. A linha e as silhuetas ficam fora do leitor de tela: o texto diz o mesmo.

### Os outros

| Componente | Medidas e variantes | Estados |
|---|---|---|
| Botão | altura mínima 52, raio 14. Principal: `cor`. Secundário: `superficie` ou `superficieNaFolha`. Compacto: altura mínima 44, raio 12, no máximo a largura do grupo | pressionado: principal em `corPressionada`, secundário a 70% de opacidade. Ocupado ("Montando seu plano"): só o texto muda. Não existe desativado |
| Link | `textoForte` em `traco`, altura de toque mínima 44. No máximo a largura do grupo; se não cabe, quebra em linhas, à esquerda. 20 entre links lado a lado, 8 entre linhas | pressionado: 60% de opacidade |
| Par de ações | principal ocupa a sobra, secundário do tamanho do texto, 10 entre eles | letra a partir de 130%: empilham |
| Opção de escolha | linha de borda a borda, 14 em cima e embaixo, círculo de 26 à esquerda, divisória entre opções | marcada: fundo `marcada`, círculo cheio em `cor` com `Check`; os campos abrem dentro, no mesmo fundo |
| Atalhos | altura 48, raio 12, 7 entre eles, `valor`, largura pelo texto (8 de cada lado) mais a sobra dividida. Corridas de 1 a 7: altura 60, número em 28 | marcado: `cor`. Dentro da opção marcada, o livre usa `fundo` |
| Campo de número | rótulo `apoioForte`; valor em `campo` sobre um fio de 2 em `texto`; unidade ao lado em `tipo` | foco: fio em `traco`. Erro: fio em `risco` e, embaixo, `Warning` de 18 com o texto em `risco` |
| Contador | − e + de 44 em `superficie`, número de 26 no meio, linha de 56 | no limite: ícone em `contorno`, sem toque |
| Progresso | barra de 6, de borda a borda, sob a navegação | |
| Bloco de aviso | `superficie`, raio 16, 14 × 16 por dentro. Mudança feita: texto e link. Volta, longão menor e plano pronto: título `textoForte`, texto `apoio`, links. Risco: título com `Warning` em `risco` e botões compactos em `fundo` | um por vez no topo do Hoje |
| Linha de lista | mínimo 58; dia numa coluna de 38 (`legenda` e `valor`); nome `textoForte`; apoio `apoio` | hoje: faixa em `superficie` de borda a borda. Sem toque: tudo em `textoSecundario`, sem seta. Pressionada: `superficie` |
| Dia da faixa | sete colunas iguais, mínimo 44 × 112, margem 12 | hoje: fundo `superficie`, raio 12, dia em `legendaForte` |
| Antes e depois | dia à esquerda; antes em `apoio` riscado com silhueta de não feito; depois em `textoForte`, com `ArrowElbowDownRight` de 16 em `traco` na frente e silhueta de previsto | dia sem mudança: uma linha em `textoSecundario` |
| Folha | `folha`, raio 24, alça de 36 × 5, margem 20. Botões empilhados; lado a lado só em "Mudar a data". Se o conteúdo rola, fio de `linha` em cima dos botões | arrastar, tocar no véu e voltar do Android fecham |
| Rodapé fixo | `fundo`, 12 em cima, fio de `linha` de borda a borda | sempre com o fio, em toda tela |
| Diálogo | `folha`, raio 24, 24 por dentro; título `secao`; dois botões lado a lado | "Apagar tudo": texto do botão em `risco` sobre `superficieNaFolha` |
| Barra de abas | altura 50 mais a área segura, `fundo`, divisória em cima. Ícones de 27: `CalendarBlank` e `User`. Hoje: círculo de 30 com o dia em 18 | atual: ícone cheio, círculo em `cor`, rótulo em `traco` |

## Telas

O que está no protótipo não se repete aqui.

| Tela | Detalhe que falta |
|---|---|
| S1 | O campo azul com a marca só aparece no primeiro plano, com a barra de status em branco nos dois temas. Tela com menos de 700 de altura: fica só o nome e a contagem, sem a linha. Plano novo ou edição: navegação comum |
| S3 | Tela com menos de 390 de largura: a fila de 1 a 7 usa margem 12 e 6 entre os botões, para cada um ter 44 |
| Resumo | Pontos de atenção entram acima do objetivo, como bloco de aviso com uma linha por risco. Falha: bloco de aviso acima do botão |
| Hoje | A duração fica na base do número. Se não cabe na linha (longão acima de 25 km, telas estreitas), desce para baixo dele |
| Hoje, não feito | Tracejado da linha grande: 14 cheio, 10 vazio |
| Outra atividade, no Hoje e no detalhe | Chão no lugar da linha, como no descanso, 22 abaixo do último texto. No Hoje, o nome em `grande`, no lugar do número. Ao marcar, o chão vira o campo de cor |
| Hoje, antes do início | Composição do descanso: "Seu plano começa" em `tipo` e, 6 abaixo, "segunda, 4 jan" em `grande`. É um cabeçalho só para o leitor de tela |
| Hoje, dia do objetivo | "É hoje:" em `tipo`, sem a seta, e a distância em `heroi`. Meta e conselho em `texto`, no lugar dos blocos |
| Pendentes | "Fiz" e "Não fiz" têm o mesmo peso: a resposta honesta não pode ser a mais escondida |
| Detalhe | A situação fica em `apoioForte`, com a marca quando não for "Previsto". Feito: campo de cor atrás de "Feito", e os blocos continuam embaixo, no fundo |
| Plano, sem objetivo | "Correr com regularidade" em `grandeCompacto` |
| Plano, gráfico | Um degrau por semana, altura 120, traço 3. Previsto por cima do feito. Semana atual com o número em bloco `superficie`. Acima de 26 semanas, traço 2 e um número a cada 4. Até 26, todos os números, se cada semana tiver 20 de largura; se não, um a cada 2. A atual sempre aparece, e as vizinhas dela dão lugar. Recuperação não tem marca |
| Plano, mudar a data | Alto da folha fixo, com "Voltar" e o título; calendário e resultado rolam juntos. Ordem de UX: dias que mudam em `textoForte`; plano, maior longão e volta em `texto`, 4 entre eles; risco em bloco, 12 acima; "Esta semana" e "Semana que vem" em `textoForte`, 20 acima, com o antes e depois embaixo. "Mudar para {7 mar}" ocupa a sobra, e "Cancelar", o próprio texto. Letra a partir de 130%: empilham |
| Plano, semanas anteriores | A linha que abre é igual às outras semanas. Um plano só: semanas direto. Mais de um: título em `valor` com apoio em `apoio`, 8 acima do primeiro e 20 acima dos outros, sem seta nem divisória. Semana que não abre: nome em `textoSecundario`, sem seta. Nota em `legenda`, 8 acima. Aberta, a fase seguinte fica 28 abaixo |
| Mudanças no plano | Lista com divisória; a mais recente vem aberta, com o antes e depois e "Desfazer" em botão compacto |
| Mudar o plano | Linhas do resumo; item mudado mostra o antes riscado em cima do valor novo |
| Falha ao abrir | Composição do descanso, sem chão: título em `titulo`, texto e os dois botões logo abaixo |

## Movimento e resposta tátil

Tela de todo dia abre parada. Só o que responde a um toque se mexe.

| Momento | Movimento | Vibração (`expo-haptics`) |
|---|---|---|
| Marcar como feito | A cor enche a linha da esquerda para a direita em 700 ms, `cubic-bezier(0.65, 0, 0.35, 1)`. Depois o campo desce em 260 ms, `(0.22, 1, 0.36, 1)`, com "Feito" | leve no toque, sucesso quando enche |
| Desmarcar | Troca em 120 ms, sem percurso de volta | – |
| "Fiz" na lista | Silhueta e marca trocam em 120 ms | leve |
| Escolher opção, atalho ou contador | Cor troca na hora; os campos da opção abrem em 220 ms | seleção |
| Confirmar mudança | A folha desce, e o aviso já está no lugar | sucesso |
| Trocar de aba, abrir lista | – | – |

- O estado muda no toque e é salvo na hora. A animação é só aparência: sair da tela no meio não perde nada.
- O `Animated` do React Native com `useNativeDriver` basta: dentro de uma View com `overflow: 'hidden'`, a de fora vai de −largura a 0, e a de dentro, o contrário. **O Reanimated não é necessário nesta entrega.**
- Movimento reduzido: tudo vira troca em 120 ms.

## Letra grande

| A partir de | O que muda |
|---|---|
| 130% | Nome e pace um sobre o outro; duração embaixo do número; botões empilhados; a faixa rola de lado, com colunas de 90 e hoje no centro; valor do Perfil embaixo do rótulo; atalhos quebram em mais linhas |
| 130% | Links: 8 acima do grupo, e 0 embaixo dele no bloco de aviso |
| 160% | A silhueta sai da linha do Plano e do antes e depois; o nome usa a largura toda |

Nenhum texto tem altura fixa nem número máximo de linhas, e nenhuma ação passa da largura do grupo: link e botão quebram em linhas. Ícone que informa cresce junto, até 1,6 vez. O protótipo mostra o Hoje em 200%.

## Ícone e abertura

Os arquivos em `apps/mobile/assets/` ainda são os do modelo do Expo. Gerar a partir do Ritmo, sem mudar o desenho:

- Área 64 × 64; fundo `#0047E1`; traço branco de 5, pontas e cantos redondos: `M10 34h12l5-10 6 22 6-32 6 26 4-6h5`.
- `icon.png` sem canto arredondado nem transparência. Android: traço sobre fundo transparente, dentro dos 66% centrais, e versão de uma cor. Em `app.json`, `backgroundColor` passa a `#0047E1`.
- Abertura: fundo `#0047E1` com o traço branco no centro, nos dois temas.

## Conferência

**Voltas de crítica:** todas as telas renderizadas e olhadas em claro e escuro a cada volta.

| Volta | O que reprovei | Correção |
|---|---|---|
| Estudo | Tom claro de azul atrás da linha parecia painel de escritório | Fundo limpo; a cor cheia só entra quando o treino é feito |
| 1 | Silhueta do intervalado na faixa parecia uma mão; S1 com metade vazia; objetivo quebrado no resumo; aviso rosa com cara de erro | Repetições simplificadas; campo com a marca; `grandeCompacto`; bloco neutro |
| 2 | O pulso sozinho lembrava exame cardíaco; buraco entre o número e a linha no leve | O pulso vira treino na mesma linha; a altura segue o maior esforço |
| 3 | Repetições de 400 m fechavam num borrão | Traço afina com o trecho |
| 4 | Três pares abaixo do contraste no escuro e um no limite | `corPressionada`, `sobreCorSecundario`, `sobreCorBotao` e `marcada` corrigidos |

| Critério | Resultado |
|---|---|
| UX-01, 375 × 667 com quatro blocos | "Marcar como feito" termina em 570, e a barra começa em 609 |
| UX-08, letra em 200% | Hoje conferido no protótipo; as outras telas, com o QA |
| Sinais de IA da lista | Nenhum card dentro de card, chip, degradê, sombra ou ícone em quadradinho. Um elemento dominante por tela |
| Falta conferir no aparelho | Vibração, corte da letra de 120, brilho do azul no sol |

## Para as próximas etapas

- **Desenvolvedor:** `cores.ts`, `tipografia.ts` e `medidas.ts` mudam inteiros. Comece pela `LinhaDoTreino`, que quase toda tela usa. Os dados do protótipo são exemplos, não resultado das regras.
- **QA:** repetir no app os extremos que conferi só na geometria: 1 km, 32 km, 8 × 400 m, 8 × (1 + 2 min), e o gráfico com 4 e 52 semanas.
- **Pendência aberta:** [P-06](pendencias.md), de severidade baixa: o design system no Claude e `docs/telas` ainda mostram a identidade antiga. Fica para depois da validação do usuário no aparelho.

VEREDITO: aprovado
