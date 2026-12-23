# 3. Design: Ajustes da validação

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Base:** [`3-design.md` da 002](../002-blocos-workout-e-cores/3-design.md). O que não aparece aqui continua valendo. Textos em [`2-ux.md`](2-ux.md).
- **Telas:** [`prototipo.html`](prototipo.html), com as letras e os ícones do app (rode `npm install` antes). **Decisões:** ADRs [0264](../../decisions/0264-verde-no-sinal-e-amarelo-como-fundo.md) e [0265](../../decisions/0265-a-linha-desenha-a-outra-atividade.md).

**Como ler:** o protótipo manda na aparência, e este documento, nos números e nos estados. Ele é da rodada 1 e ainda escreve "Força" na faixa: valem "Superior" e "Inferior". Medidas em pt, tiradas do protótipo no Chrome. `375` é 375 × 667 com área segura de 20 em cima; `390` é 390 × 844 com 47 e 34.

## Rodada 2

Nenhuma cor, letra ou componente novo. Abri uma pendência média, a P-360.

**Peças da tabela do `2-ux.md`:** confirmo todas. Três precisam de detalhe:

| Pendência | Detalhe |
|---|---|
| P-341 | A tarja fica **no rodapé da folha**, entre o conteúdo e os botões, como em "Como foi?". Não é o bloco neutro que a folha põe hoje no alto do que rola: com o calendário, ele nasceria fora da vista |
| P-343 | A frase é a nota da linha: `apoio`, `textoSecundario`, sem amarelo. A data já está resolvida, então não é alerta |
| P-344 | "App" e "fechado" em `legendaEstreita`, as duas linhas. "Sem plano" continua em `legenda` |

**Medidas em 375**, no app exportado, com o texto e a tarja postos à mão, porque os dois ainda não existem ali:

| O quê | Resultado |
|---|---|
| "fechado" em `legenda` (13) | 46 na coluna de 50. Cabe, mas entre dois dias seguidos sobram 4, e quatro colunas viram uma frase só. **Não serve** |
| "fechado" em `legendaEstreita` (11) | 39. Sobram 11 entre vizinhos. **É esta** |
| Folha da data com a tarja | tarja de 558 a 589, botões de 599 a 651. A tarja tira 41 do que rola |
| O que ainda se vê, com calendário de 330 | o mês inteiro e as duas primeiras linhas do efeito. O resto rola. Com 370, só a primeira |

O calendário do iPhone não existe na web: 330 e 370 são estimativas. A tarja e os botões estão fora do que rola, então não dependem disso.

**Fidelidade do app:** igual ao desenhado no Hoje com força, no Hoje com corrida e força, em "Mudar o plano", na prévia, em "Como foi?" (com a falha ao salvar) e na faixa em outras semanas. Vi cada uma nos dois tamanhos e nos dois temas, sem repetir todas as combinações. "Deixar a semana mais leve" termina em 662 na web, que não tem os 20 de área segura; aqui, as atividades ocupam uma linha a mais que no protótipo. No iPhone de 375, ela rola.

**P-360, a diferença que importa:** na tela do objetivo, o risco está depois da meta, e não embaixo da data (4.3). De 10 para 21,1 km, "Prazo curto" começa em 734, atrás do rodapé nas duas telas. Na prévia em 375, também nasce atrás dele. Dá para recomeçar o plano sem ver aviso nenhum.

**Vi e não abri:** em 375, "5,5 km" ocupa 48,5 dos 50 da coluna e fica a 1 da coluna de hoje. Não encosta nem corta, e já era assim na 002.

## O que muda no visual

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Sinal de feito vermelho | Verde, o mesmo em todo lugar | pedido | 0264 |
| Campo "Feito" vermelho, de borda a borda | O próprio topo grafite, com o sinal verde e "Feito" | verde sobre vermelho tem 1,18 de contraste e vibra | 0264 |
| Alerta em âmbar escuro, na letra | Fundo amarelo com letra escura | amarelo de verdade não se lê como letra no claro (1,4) | 0264 |
| "Apagar tudo" em âmbar | Vermelho, na cor de link | é ação, e o amarelo agora é só alerta | 0264 |
| Dia só de força: nome e chão cinza no topo, vazio na faixa | A linha do treino desenha a atividade no topo; ícone na faixa | dia sem medida não pode parecer vazio | 0265 |
| Marca embaixo da coluna | Uma linha de marcas no alto da coluna | aparece antes do número | 0263 |
| "Marcar", da outra atividade, em link vermelho | Botão secundário compacto, igual a "Fiz" | "Marcar" e "Desmarcar" no mesmo lugar e na mesma forma, sem vermelho ao lado do sinal verde | – |

A linha continua sendo a única ideia visual do app. Agora ela também serve ao dia sem corrida.

## 1. Cores

### Tokens

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| **`feito`** (novo) | `#0E9448` | `#0E9448` | só o disco do sinal de feito, com o visto em `sobreCor` |
| **`alerta`** (novo) | `#FFCB2E` | `#FFCB2E` | só **fundo** de risco e de erro |
| **`sobreAlerta`** (novo) | `#1C191A` | `#1C191A` | letra e ícone sobre `alerta` |

**Sai:** `risco`. Os outros não mudam.

| `feito`, só forma (mínimo 3) | Claro | Escuro |
|---|---|---|
| no chão, `fundo` | 3,6 | 4,8 |
| em `superficie` (linha de hoje no Plano) | 3,2 | 3,9 |
| em `folha` | 3,9 | 4,3 |
| no topo e na coluna de hoje | 3,8 | 3,8 |
| visto branco sobre o verde | 3,9 | 3,9 |

- **Verde nunca em letra, fundo ou borda**, e nunca sobre `cor` (1,18) nem `superficieNoTopo` (2,9). "Feito" é sempre escrito em `texto` ou `sobreTopo`.
- **Amarelo nunca em letra nem em ícone solto.** O que se lê é escuro sobre amarelo: 11,5 nos dois temas (mínimo 4,5). O amarelo contra o chão claro tem 1,4: a borda não informa nada, quem informa são o ícone e a frase.
- Amarelo sobre o topo: 9,7. Sobre o chão escuro: 12,5.

### Alerta: duas formas

| Forma | Onde | Medida |
|---|---|---|
| **Tarja** (`MensagemDeErro`) | erro de campo, "Escolha a distância.", "Não consegui salvar", falha do Apple Watch, limite de 500 | fundo `alerta`, raio 8, 5 em cima e embaixo, 8 à esquerda e 10 à direita; `Warning` cheio de 18, vão 6, texto `apoioForte`. A largura é a do texto. Fica 8 abaixo do que falhou |
| **Bloco de risco** (`BlocoDeAviso` com `risco`) | riscos do plano | o bloco neutro de hoje, com o título numa faixa `alerta` de borda a borda: 10 em cima e embaixo, `Warning` de 20, vão 8, `textoForte`. O corpo continua neutro, com texto em `apoio` e botões |

- Aviso que não é risco nem erro (mudança feita, plano pronto, cópia que ficou) continua neutro, sem amarelo.
- **Campo com erro:** fio de 3 em `texto`, como no foco. A tarja diz o resto.
- **"Apagar tudo" e "Apagar"** (link e botão do diálogo): letra em `traco`. No diálogo, o botão continua secundário: 5,2 no claro e 4,8 no escuro. No Perfil, a linha segue sozinha no fim, e o diálogo confirma.

### Feito, no Hoje e no detalhe

Comparei cinco versões nos dois temas. Ficou:

- **A linha:** branca, com a área embaixo em `cor`, como hoje. É o treino que fica cheio, e o usuário pediu para mudar só o sinal.
- **O campo "Feito":** 54 de altura, fundo `topo`, sinal de 28 e "Feito" em `secao` e `sobreTopo`, com vão 8. Entre o vermelho e o verde sobram 13 de grafite, e o sinal é pequeno perto da área: leem-se como duas coisas.
- **Movimento:** a linha enche em 700 ms, como hoje. Depois o campo abre, e o sinal entra com opacidade e escala de 0,8 a 1 em 220 ms. Movimento reduzido: só opacidade. Vibração de sucesso, como hoje.
- **Plano concluído** não tem sinal e não muda: o campo é a área da linha do plano.

Descartado: verde dentro do campo vermelho; linha vermelha sem área, em que feito quase não se distingue de previsto; e linha branca sem nada embaixo, que apaga o vermelho do dia.

**Marcas nas listas** (Plano, detalhe, pendentes): sinal de 16 e palavra em `apoio`, `textoSecundario`. Não feito e sem resposta continuam neutros.

## 2. Dia sem medida

### Ícone, e não emoji

Comparação no protótipo, na mesma semana e nos dois temas.

| | Emoji | Ícone |
|---|---|---|
| Superiores e inferiores | **ganha:** braço e perna | o mesmo haltere |
| Cor | própria. Braço, perna e ioga são amarelos, a cor do alerta | a do texto, nos dois temas e na coluna de hoje |
| Peso na semana | é a coisa mais forte da faixa, acima do longão | menor que a distância |
| Não feito | só ficando transparente | esmaece junto com o nome riscado |
| Constância | outro desenho no iPhone, no Android e na web | o mesmo, e o que já está no Plano e no Hoje |

**Escolha: ícone.** A vantagem do emoji se resolve com o nome: na faixa, "Superior" e "Inferior" (P-320, decidida por UX), em `legendaEstreita`, porque "Superior" em 13 encosta no vizinho. O nome completo continua no resto do app.

**Na faixa:** ícone Phosphor de **30, em `bold`**, centrado na linha de 30 da distância, em `textoSecundario` (6,4 e 8,5; na coluna de hoje, 9,9). Haltere, natação, bicicleta, raio, bola e tai chi, os que o app já usa. Nas listas, continuam em 22 e `regular`. Com 130% ou mais, cresce até 1,6 vez.

### O alto do Hoje e do detalhe

A linha do dia vira a atividade, com o traço de 8 e a largura da tela, no lugar da linha da corrida. Serve de "ícone grande" do `2-ux.md`.

| Parte | Valor |
|---|---|
| Data e semana | como na corrida |
| Nome | `grandeCompacto` (56), 14 abaixo da data, com a seta de 22 depois da última palavra, a 10 |
| "Hoje não tem corrida." | `texto` em `sobreTopoSecundario`, 4 abaixo. No detalhe, não aparece |
| Desenho | altura 80, 14 abaixo; depois, 6 até o fim do topo ou o campo "Feito" |

**Desenhos**, com W igual à largura e y para baixo:

| Atividade | Caminho |
|---|---|
| Superiores e inferiores | barra em y = 40, de borda a borda. Anilhas de raio 5, centradas na barra: 12 × 36 em x = 36 e 14 × 68 em x = 53; à direita, em W − 48 e W − 67 |
| Natação | 4 ondas iguais em torno de y = 40, com amplitude de cerca de 23 |
| Ciclismo | chão em y = 70 e dois círculos de raio 28, com centros a 52 do meio, em y = 42 |
| Funcional | chão em y = 70 e três picos até y = 14, entre 24% e 72% da largura, canto 6 |
| Esporte com bola | chão em y = 70 e três quiques, cada um menor, entre 18% e 74% |
| Ioga ou pilates | uma curva só, de y = 70 até 12 e de volta |

As funções `LA` e `AREA`, no código do protótipo, têm os caminhos exatos, para copiar.

**Estados**, iguais aos da corrida. Previsto e sem resposta: `cor`. Feito: linha branca, com área em `cor` até a base. Não feito: `raia`, tracejado 14 e 10, com as anilhas cheias em `raia`. O desenho fica fora do leitor de tela.

Em 375, "Marcar como feito" termina em 313, e a faixa inteira aparece com um pendente na tela, menos os últimos 8, que são respiro.

## 3. A faixa

### Uma coluna

| Parte | Estilo | Altura |
|---|---|---|
| respiro | | 7 |
| **marcas** | 16 cada, vão 3, centradas | 16, e 3 abaixo |
| dia da semana, ou "Hoje" | como hoje | 17 |
| número do dia | `valor` | 24, e 7 abaixo |
| distância ou ícone | como hoje; ícone de 30 | 30, e 1 abaixo |
| primeiro nome | `legenda` | 17 |
| segundo nome | `legenda`. **O lugar existe sempre** | 17 |
| respiro | | 7 |

**146, mais o cabeçalho de 44: 190.** Era 132 ou 149. A altura não depende da semana.

- **Por que no alto:** com número de dois dígitos, duas marcas ao lado pedem 52, e a coluna tem 50. No alto cabem as duas (35), e a marca é a primeira coisa a aparecer quando a barra de abas corta a faixa.
- **Dois treinos:** o lugar da esquerda é o da corrida. A marca do previsto deixa o lugar vazio. Um treino só: marca centrada.
- **Marcas:** `feito`; X em círculo vazado, em `textoSecundario`; "?" em disco cheio, em `texto`. O meio círculo sai (`misto`, `CircleHalf`).
- **Não feito:** risca a distância da corrida ou o nome da outra atividade, com traço de 2 e em `textoSecundario`. O nome da corrida não é riscado.

### Cabeçalho e semanas

| Parte | Valor |
|---|---|
| Setas | alvo de 44 × 44, a 8 da borda; `CaretLeft` e `CaretRight` de 20, em `texto`. No limite, 35% de opacidade |
| Nome da semana | `apoioForte`, centrado |
| "Voltar a hoje" | `legendaForte` em `traco`, logo abaixo. O alvo é o meio inteiro (271 × 44) |
| Só o período | o nome fica centrado na altura, sem a segunda linha |

**Semana sem os dias:** dia e número em `textoSecundario`, sem marca. A 4 do número, a área de texto, de 68, centrada: volume em `textoForte`, a linha do objetivo em `apoio` e `texto`, a explicação em `apoio` e `textoSecundario`. As três cabem em 66. "Sem plano", numa parte da semana, usa as duas linhas de nome, em `legenda` e `textoSecundario`. "App fechado" faz o mesmo em `legendaEstreita`, sem marca, ícone nem toque.

**Movimento:** a faixa acompanha o dedo. A seta anda uma semana em 260 ms, com a curva de abrir do app. Vibração de seleção ao parar numa semana nova, uma vez, nunca durante o arrasto. "Voltar a hoje" usa os mesmos 260 ms, qualquer que seja a distância. Movimento reduzido: troca direta.

### Medidas em 375

| Letra | Cabeçalho | Dias | Total | Semana sem os dias |
|---|---|---|---|---|
| 100% | 44 | 146 | 190 | 190 |
| 130% | 49 | 182 | 232 | 230 a 258 |
| 200% | 57 | 241 | 298 | 307 a 487 |

- **A partir de 130%**, os dias rolam dentro da semana (coluna de 100 ou 112). O nome da semana e "Voltar a hoje" crescem até 1,5 vez: "Plano anterior, 4 a 10 jan" cabe numa linha, entre as setas. O cabeçalho tem 38 × essa escala em **todas** as paradas, então as setas não pulam. O texto da semana sem dias cresce sem limite, para baixo: a faixa é a última coisa da tela.
- **No Hoje em 375:** com corrida de três blocos, outra atividade e um pendente, a faixa começa em 580, e só parte do cabeçalho aparece acima da barra (609). Rolando, aparece tudo. Nada nesta entrega empurra "Marcar como feito".

## 4. Mudar o plano

### 4.1 A tela única

- Título `titulo`, apoio em `apoio`, 12 abaixo. Linhas com divisória em cima, 10 de respiro, rótulo em `apoio` e `textoSecundario`, valor em `textoForte`, e seta de 18 em `textoSecundario`, centrada. A linha inteira responde ao toque, com fundo `superficie`.
- **O objetivo é o destaque:** valor em `secao` (28), e não em 40. Com 40, "10 km em menos tempo" quebra e empurra a última linha para trás do rodapé.
- **O que mudou:** o valor de antes riscado, em `apoio`, entre o rótulo e o novo. Sem cor nem selo.
- "Só esta semana" em `secao`, 20 acima e 8 abaixo. A linha apagada usa `textoSecundario` e perde a seta.

| Em 375 × 667 | Termina em |
|---|---|
| Nada mudou: "Sua corrida hoje" | 532 |
| Nada mudou: **"Deixar a semana mais leve"** | **658**, sem rodapé |
| Objetivo mudou: **"Sua corrida hoje"** | **553**; o rodapé começa em 559 |

Cabe em tudo o que a P-313 pedia. Em 390, tudo aparece nos dois casos.

### 4.2 O rodapé

Fio em `linha`, 12, **a linha de efeito em `apoioForte` e `texto`**, 10, botão de 52, 12 ou a área segura. São 108 em 375. O efeito é a frase que decide, então não é cinza nem tem ícone. Quando muda de "continua" para "recomeça", troca em 150 ms, sem mover o botão. Com o teclado aberto, some, e o botão encosta no teclado com 12.

### 4.3 Objetivo, data e tempo

- As três opções, como hoje, de borda a borda. Depois, **uma linha por assunto**, na margem da tela, sem fundo: rótulo em `apoio`, valor em `textoForte`, nota em `apoio`, com 14 de respiro e divisória entre elas. À direita, "Trocar" ou "Informar", secundário compacto.
- **Risco:** o bloco da seção 1, entre a linha da data e o tempo recente, 8 abaixo da linha. Assim o título dele aparece inteiro acima do rodapé em 375, e o tempo desce. A ordem do `2-ux.md` (1.2) lista o que a tela tem; o lugar é este.
- "Informar" abre os campos no lugar da oferta em 220 ms (`Aparecer`), e a meta entra 20 abaixo do tempo.

| Em 375 × 667 | De – até |
|---|---|
| Três opções, com "Melhorar o tempo" marcada | 126 – 417 |
| Linha da data | 417 – 512 |
| Título da oferta, ou do tempo já informado | 526 – 550; o rodapé começa em 559 |

Em 390, a oferta aparece inteira. Com o tempo já informado, o campo da meta também aparece, e a nota dela encosta no rodapé: a tela rola.

### 4.4 A prévia

- **O título é a informação principal:** `titulo` (40). "O plano recomeça hoje" cabe em uma linha em 375; "O plano continua de onde está", em duas.
- Apoio em `apoio`, 6 abaixo. Depois, linhas com rótulo, antes riscado e depois em `textoForte`. "Não muda:" fecha a lista, em `apoio` e `textoSecundario`, sem ícone.
- Rodapé com os dois botões empilhados: principal e "Mudar outra coisa", secundário, 8 abaixo. São 137 em 375.
- **Medida:** em "recomeça", com três linhas, "Não muda:" termina em 531, e o rodapé começa em 530. O último ponto é respiro. Os dias rolam.
- Continua e recomeça usam a mesma composição. Recomeçar não é alerta, e não leva amarelo.

### 4.5 Falha ao salvar numa folha

Vale para a data, a semana mais leve e "Mudar treino". A tarja entra no rodapé, 12 abaixo do que rola e 10 acima dos botões, como em "Como foi?". Entra sem animação, e os botões não saem do lugar: quem cede é o conteúdo. Enquanto salva, o botão usa o estado ocupado que já existe.

## 5. "Como foi?"

### A folha

| Parte | Valor |
|---|---|
| Título e treino | "Como foi?" em `secao` e o treino em `apoio`, `textoSecundario`, **na mesma linha**, à direita. Se não couber, desce |
| Rótulos | `textoForte`, 14 acima; 8 abaixo antes dos grupos, 6 antes do campo |
| **Grupos** | grade de **duas colunas**, vão 7, botões de 44, raio 12, texto `atalho` à esquerda, recuo 14. Livre: `superficieNaFolha`. Marcado: `atual`, com o visto de 16 à direita |
| **Campo** | fundo `superficieNaFolha`, cantos de cima 12, fio de 2 em `contorno` embaixo; em foco, 3 em `texto`. Texto em `texto`, 10 em cima e embaixo, 12 dos lados. Três linhas (94), até seis (166) |
| Apoio ou contador | `apoio`, `textoSecundario`, 6 abaixo. A partir de 400, o contador fica no lugar do apoio |
| Limite, ou campo vazio | tarja, 8 abaixo do contador |
| "Apagar comentário" | link em `traco`, 44, por último |
| Rodapé | "Salvar" principal ocupa a sobra, "Cancelar" ao lado; 12 acima. Falha ao salvar: tarja entre o conteúdo e os botões |

**Por que duas colunas:** em superiores e em inferiores, os grupos de perna e de tronco fecham linhas inteiras (6 e 4). Com três, sobra um botão sozinho. A marcação é neutra porque não é ação nem situação. Vibração de seleção ao marcar.

| 375 × 667 | Folha | Conteúdo |
|---|---|---|
| Musculação, sem teclado | 69 – 667 | grupos 174 – 422, campo 466 – 560, botões 599 – 651. **Tudo sem rolar** |
| Corrida, teclado de 260 | 107 – 407 | campo 210 – 304, botões 343 – 395 |
| Passou do limite, teclado de 260 | 46 – 407 | campo 149 – 244, tarja 279 – 331, botões 343 – 395 |

- **Altura máxima:** 90% da tela. Com teclado, da área segura mais 8 até o teclado. O miolo rola; título e botões não saem.
- **Musculação com teclado:** o miolo rola até o campo, e os grupos sobem para fora da vista.
- Com "Apagar comentário", o miolo da musculação passa a rolar em 375.
- Os 260 (375) e 335 (390) de teclado são estimativa: no app, vale a altura real.
- **A partir de 130%:** uma coluna de grupos, botões empilhados.

### O registro à vista

- **Card do Hoje**, no chão: apoio da situação; 8; grupos em `textoForte`; 4; comentário em `texto`, até três linhas; 10; os dois botões secundários compactos, {registrar} e "Desmarcar", com vão 10.
- **Outra atividade:** linha de 52 com ícone de 22, nome em `textoForte`, sinal de 18, "Feito" em `apoio` e "Desmarcar". O registro vem embaixo, alinhado ao nome (34 de recuo), e {registrar} é link em `traco`.
- **Pendentes:** linha de **52, antes e depois da resposta**. O sinal e a palavra ficam embaixo do nome: ao lado, "Segunda, 22 fev, leve 7 km" não caberia com "Desmarcar" em 335. Nada se move.
- **Detalhe:** "Como foi?" em `secao`, 20 acima; grupos em `textoForte`, 6 abaixo; comentário inteiro em `texto`, 4 abaixo; botão secundário compacto, 12 abaixo. A seção seguinte vem 28 depois. Sem fundo, aspas nem ícone.

## 6. Botão do `.workout` na web

O botão da 002, sem selo de "prévia" nem opacidade: a pessoa precisa ver como ele vai ser. Depois do toque, a frase entra 8 abaixo, em `apoio` e `textoSecundario`, com `Aparecer` (220 ms), sem amarelo nem ícone. O botão não muda. Em 375, se a frase nascer atrás do rodapé, a tela rola até ela ficar inteira, 12 acima dele. São três linhas (63).

## 7. Letra a 200%

Conferido em 375: a tela única, a do objetivo, a prévia, a folha e a faixa crescem sem corte. A partir de 130%, "Trocar" e "Informar" descem para baixo do texto, os atalhos de distância quebram em linhas, e os rodapés empilham.

## 8. Critérios para o QA

O DS-02 e o DS-05 da 002 passam a valer com a troca de cor da seção 1.

| # | Critério |
|---|---|
| DS-26 | `feito`, `alerta` e `sobreAlerta` têm os valores da seção 1 nos dois temas. `risco`, `#8A4B00` e `#FFB74D` não existem mais no código |
| DS-27 | Verde só no disco do sinal de feito, com a palavra "Feito" ou a marca da faixa. Nenhuma letra, borda ou fundo verde |
| DS-28 | Amarelo só como fundo de risco ou erro, com letra e ícone escuros. Nenhuma letra ou ícone amarelo |
| DS-29 | No Hoje e no detalhe feitos, o campo "Feito" é grafite, e o sinal verde não toca o vermelho |
| DS-30 | Campo com erro tem fio de 3 em `texto` e a tarja embaixo. "Apagar tudo" e "Apagar" estão em `traco` |
| DS-31 | Dia só com outra atividade, no Hoje e no detalhe, tem o desenho dela no lugar da linha: previsto, feito, não feito, nos dois temas, em 375 e 390. Superiores e inferiores têm o mesmo |
| DS-32 | Na faixa, o ícone ocupa a altura da distância, em `textoSecundario`, e nenhum emoji aparece no app |
| DS-33 | As marcas estão acima do dia da semana. Com dois treinos, a da esquerda é a da corrida, e o lugar do previsto fica vazio |
| DS-34 | Com letra padrão, a faixa tem 190 em toda parada, e as setas não mudam de lugar |
| DS-35 | Em 375, nenhuma marca, medida, ícone ou nome sai da coluna ou encosta no vizinho, com duas marcas, "12,5" e "Sem plano" |
| DS-36 | A 130 e a 200%, o nome da semana cabe em uma linha entre as setas, e o cabeçalho tem a mesma altura em toda parada |
| DS-37 | Em 375 × 667, "Mudar o plano" mostra "Deixar a semana mais leve" inteira sem mudança, com as atividades numa linha só, e "Sua corrida hoje" inteira com o objetivo mudado |
| DS-38 | Em 375 × 667, a tela do objetivo mostra a linha da data inteira e o título do tempo recente acima do rodapé, sem rolar, quando não há risco |
| DS-39 | Na prévia, o título é o maior texto da tela, e "recomeça" não usa amarelo |
| DS-40 | Em 375 × 667, a folha da musculação mostra dez grupos, campo, apoio e botões sem rolar, quando não há comentário salvo |
| DS-41 | Em 375 × 667 com teclado, título, campo de três linhas, tarja do limite e botões aparecem inteiros |
| DS-42 | Grupo marcado tem fundo `atual` e o visto; em preto e branco, distingue-se do livre |
| DS-43 | Responder um pendente não muda a altura da linha (52) nem a posição das outras |
| DS-44 | Na web, a frase do Apple Watch aparece inteira depois do toque, em 375, e o botão é igual ao do iPhone |
| DS-45 | Em 375, "App fechado" sai em duas linhas, em `legendaEstreita`, com pelo menos 8 entre dois dias seguidos |
| DS-46 | Falha ao salvar na data, na semana mais leve e em "Mudar treino": tarja amarela entre o conteúdo e os botões, inteira em 375 × 667 em qualquer ponto da rolagem, e os botões no mesmo lugar |
| DS-47 | De 10 para 21,1 km com a mesma data: na tela do objetivo, o risco vem logo abaixo da data, e o título dele aparece acima do rodapé sem rolar, em 375 × 667 e 390 × 844 |
| DS-48 | O motivo da data trocada aparece embaixo dela, em `apoio`, sem amarelo, na tela única e na prévia |

## Conferência e limites

Da rodada 1. A conferência do app construído está em "Rodada 2".

- **Olhei renderizado:** 16 telas em 375 × 667 e 390 × 844, claro e escuro; seis paradas da faixa a 100, 130 e 200%; os desenhos em três estados; os alertas nos dois temas; quatro telas a 200%.
- **Reprovei no caminho:** objetivo em 40 na tela única; subtítulo da folha numa linha só dele, que escondia o apoio em 375; cabeçalho da faixa a 200% com três linhas (118); linha branca sem área no feito da musculação.
- **Não conferido:** nada em aparelho. O protótipo é do Chrome, e o teclado é um retângulo com altura estimada. Os emojis da comparação são os do Android, não os do iPhone. Verde e amarelo não foram vistos no sol.
- **Não desenhei** a folha do calendário nem o tempo recente aberto dentro do objetivo: são peças da 001 e da 002, com as regras de lugar da seção 4.3.
- **Pendências:** a parte de Design da P-301 e a P-313 estão respondidas aqui. A P-320 foi decidida por UX e está no app. Da rodada 2, abri a **P-360**.

VEREDITO: aprovado
