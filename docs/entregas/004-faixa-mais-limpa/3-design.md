# 3. Design: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Etapa do SDLC:** design (interface)
- **Base:** [`3-design.md` da 003](../003-ajustes-da-validacao/3-design.md), seção 3. O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md), estados e textos em [`2-ux.md`](2-ux.md).
- **Telas:** [`prototipo.html`](prototipo.html), com as letras do app (rode `npm install` antes). **Decisão:** [ADR 0269](../../decisions/0269-o-que-passou-mostra-so-o-sinal.md), completado nesta etapa.

**Como ler:** o protótipo manda na aparência, e este documento, nos números. Medidas em pt. `375` é 375 × 667 e `390` é 390 × 844.

## Resultado

A opção B cabe em 375 e 390 com as medidas do pedido: **148** de altura em toda semana, contra 190. Nada volta ao usuário. Conferir mudou quatro coisas:

1. **Entre 100 e 130% de letra, as colunas se atropelavam.** Com 124%, "Sáb 26" encosta em "Dom 27" e "Descanso" entra em "Longão". Agora as colunas só crescem quando a semana rola por dentro.
2. **Tudo o que não é corrida fica em 11:** outra atividade, "Descanso", "Sem plano", "App fechado" e "min". Era 11, 12 ou 13, conforme a palavra.
3. **O sinal desce 1.** Centrado na linha, ficava mais alto que os números ao lado.
4. **A figura correndo é a `PersonSimpleRun`**, da mesma família dos outros ícones.

## O que muda no visual

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Sinal de 16 no alto da coluna | Sinal de 28 no lugar da distância | escolha do usuário | 0269 |
| X em traço fino, na faixa | X em traço forte (`bold`) | agora é o destaque, ou aparece a 16 | 0269 |
| Dia em cima do número (20) | "Seg 21" em uma linha, em 13 | escolha do usuário | 0269 |
| Dois nomes, risco e "km" | Um nome, sem risco e sem "km" | escolha do usuário | 0269 |
| Segundo treino como nome | Ícone de 18, com sinal de 16 | escolha do usuário; vale também para corrida | 0269 |
| "Natação", "Bike", "Bola", "Ioga", "Sem plano" em 13, "min" em 12 | Tudo em 11 | uma regra só: 13 é corrida, 11 é o resto. "40 min" ganha folga | – |
| Letra das colunas cresce de 100 a 130% | Fica no tamanho padrão até 130% | sobreposição | 0269 |

A ideia visual do app continua sendo a linha do treino. A faixa não ganha enfeite: o contraste entre sinais à esquerda e números à direita é o que mostra a semana andando.

## Pesquisa

| Achado | Fonte | O que aproveitei |
|---|---|---|
| Ícone e texto vizinhos devem ter o mesmo peso, e os ícones do app, o mesmo traço | [Apple HIG, Icons](https://developer.apple.com/design/human-interface-guidelines/icons) | ícone pequeno e X em `bold`, junto do nome em 500 ou 600 |
| Ícone centrado pela conta pode parecer torto; o ajuste é pequeno e aparece | a mesma página | o 1 para baixo no sinal e no ícone de 30 |
| Situação deve juntar pelo menos dois entre cor, forma e símbolo. Ícone de 16 acompanha texto de 14 | [Carbon, Status indicators](https://www.carbondesignsystem.com/patterns/status-indicator-pattern) | 16 é o menor sinal, e cada um tem símbolo próprio |

A pesquisa de UX sobre calendários de treino já cobre o resto, e não a repeti.

## 1. A coluna

Largura = (tela − 24) ÷ 7: 50,1 em 375 e 52,3 em 390. Tudo centrado.

| Linha | Conteúdo | Letra ou tamanho | Altura |
|---|---|---|---|
| respiro | | | 7 |
| 1. Data | dia em `legenda` e `textoSecundario`; número em `legendaForte` e `texto`; um espaço entre eles. "Hoje" em `legendaForte` e `texto` | 13/17 | 17 |
| vão | | | 4 |
| 2. Destaque | distância em `medidaDaFaixa` e `texto`; "min" em `legendaEstreita` e `textoSecundario`, a 2, na mesma base | 28/30 e 11 | 30 |
| | ou sinal de **28**, ou ícone de **30** em `bold` e `textoSecundario`, centrados e **1 abaixo do centro** | | |
| vão | | | 1 |
| 3. Nome | corrida em `legenda`; puxada em `legendaForte`; as duas em `texto`. O resto em `legendaEstreita` e `textoSecundario` | 13 ou 11, linha de 17 | 17 |
| vão | | | 3 |
| 4. Segundo | ícone de **18** em `bold` e `textoSecundario`, 3, sinal de **16**. O par é centrado | | 18 |
| respiro | | | 7 |

**104, mais 44 de cabeçalho: 148.** As quatro linhas existem em todo dia, com ou sem conteúdo.

- **Grupos:** 1 entre destaque e nome, e 3 até a linha 4. O nome é do destaque; o par de baixo é outro treino.
- **`legendaEstreita`** ganha `letterSpacing` de −0,2. Sem isso, "Descanso" na coluna de hoje, no escuro, encosta na borda.
- **"Sem plano" e "App fechado":** a segunda palavra sobe 3 dentro da linha 4, e as duas ficam a 17, como um texto de duas linhas. A coluna não muda de altura.
- **Hoje:** fundo `topo`, canto 12; no escuro, borda de 1,5 em `contorno`. As cores são as de texto sobre o topo.
- **Tocado:** fundo `superficie`; em hoje, 70% de opacidade, como já é.

### Sinais

| Sinal | Desenho | Cor |
|---|---|---|
| Feito | `CheckCircle` cheio, visto branco | `feito` |
| Não feito | `XCircle` em **`bold`** | `textoSecundario` |
| Sem resposta | `Question` cheio | `texto` |

- Os três são os mesmos nos tamanhos 28 e 16.
- **O X forte é só da faixa.** Nas listas e no detalhe, continua em traço fino: Produto deixou as outras telas fora.

### Figura correndo

`PersonSimpleRun` em `bold`, 18, só na linha 4. Não se confunde com ioga (`PersonSimpleTaiChi`), nem ampliada nem no tamanho real: a corrida é inclinada, com braços e pernas em curva; a ioga é reta e simétrica no alto, com os braços na horizontal.

### Contraste, calculado

| Par | Claro | Escuro | Coluna de hoje | Mínimo |
|---|---|---|---|---|
| `texto` | 16,1 | 17,3 | 14,8 | 4,5 |
| `textoSecundario`: nomes, ícones e X | 6,4 | 8,6 | 10,0 | 4,5 |
| o mesmo, com a coluna tocada | 5,6 | 7,0 | – | 4,5 |
| disco `feito` | 3,6 | 4,8 | 3,8 | 3 |
| o mesmo, com a coluna tocada | 3,2 | 3,9 | – | 3 |
| visto branco no verde | 3,9 | 3,9 | 3,9 | 3 |
| borda de hoje contra o chão | – | 4,8 | – | 3 |

Nenhum token de cor novo.

**Sem cor:** em cinza, no claro, feito é um disco médio com visto, e sem resposta é um disco quase preto. No escuro, sem resposta é quase branco. Além do desenho, um tem 4,4 (claro) e 3,6 (escuro) de contraste contra o outro. O não feito é o único vazado.

## 2. Semana sem os dias

| Parte | Valor |
|---|---|
| Dia e número | a linha 1, os dois em `textoSecundario` |
| Texto | 4 abaixo, área de **69**, centrado. Volume em `textoForte`, objetivo em `apoio` e `texto`, nota em `apoio` e `textoSecundario` |

As três linhas somam 66 e cabem em 375 na letra padrão. Total: 148.

## 3. Movimento e toque

- **A troca de distância por sinal é direta**, sem opacidade, escala nem vibração da faixa. Quem confirma é o alto da tela.
- Gesto, setas, paradas e vibração ao parar não mudam (003, seção 3).

## 4. Letra do aparelho

| Letra | Cabeçalho | Coluna | Total | Era |
|---|---|---|---|---|
| 100% | 44 | 104 | **148** | 190 |
| 130% | 49 | 129 | **178** | 232 |
| 200% | 57 | 169 | **226** | 298 |

- **Abaixo de 130%:** texto, ícones e sinais das sete colunas ficam na escala 1. "Dom 20" tem 43 dos 50 da coluna, e "42,2" tem 44: não há para onde crescer. O cabeçalho cresce, e o texto da semana sem os dias também, para baixo.
- **A partir de 130%:** como hoje, coluna de 100, ou de 56 vezes a escala. Linhas 1 e 3 sem limite, distância até 1,5, ícones e sinais até 1,6. A linha 4 tem a altura maior entre o ícone (18 × escala do ícone) e o texto (17 × escala), para "plano" e "fechado" caberem e a altura não mudar entre semanas.
- **Preço:** quem usa 112 ou 124% não vê as colunas crescerem. Antes via, mas com palavras sobrepostas.

## 5. Conferência

**Protótipo, no Edge, nos dois tamanhos e temas.** Menor vão entre o conteúdo de dois dias vizinhos:

| Semana | 375 | 390 |
|---|---|---|
| Comum | 6,1 | 8,2 |
| Mais cheia ("42,2" ao lado de "34 min") | 5,3 | 7,5 |
| Datas ("Sáb 26" e "Dom 27", o pior caso) | 10,0 | 12,2 |
| Dois "Descanso" seguidos | 4,9 | 7,0 |
| Dois "40 min" seguidos, o pior de todos | 4,0 | 6,2 |

- **"Qua 23" e "Qui 24"** têm 13 de vão em 375 e não viram uma frase: o número em 600 fecha cada data.
- **360 de largura** (Android estreito): "32,5" e "42,2" aparecem inteiros. O menor vão é 1,9, com dois "40 min" seguidos. No escuro, "Descanso" em hoje fica rente à borda. Aceito: 360 não é tamanho de conferência desta entrega.
- **Linhas:** as mesmas posições nos sete dias, em todas as semanas. Marcar e desmarcar hoje não move nada.

**No app (CA-127).** Exportei a versão atual para a web, com um plano de teste, três pendentes e a semana mais cheia posta à mão no lugar das colunas:

| Rolado até o fim | Faixa | Barra de abas |
|---|---|---|
| 375 × 667 | 450 a 598 | 608 |
| 390 × 844 | 627 a 775 | 785 |

A faixa inteira aparece, com 10 de folga, nos dois temas. A tela rola 42 a menos.

**Limites:**
- Nada em aparelho. A web não tem a área segura do iPhone, e o alinhamento do sinal com os números precisa ser visto lá.
- Esse plano de teste não tinha aviso. Ele só empurra a faixa para baixo: no fim da rolagem, a folga de 10 é a mesma.
- Não abri `docs/telas/index.html`: a faixa dele foi substituída na 002 e na 003.

## 6. Critérios para o QA

O DS-49 substitui o DS-34, o DS-50 substitui o DS-33 e o DS-51 substitui o DS-35. DS-26 a DS-32, DS-36 e DS-45 valem como regressão.

| # | Critério |
|---|---|
| DS-49 | Na letra padrão, a faixa tem 148 em toda parada: 44 de cabeçalho e 104 de coluna, inclusive na semana sem os dias. As setas não mudam de lugar |
| DS-50 | Nenhum sinal acima da data. O do principal tem 28 e ocupa a linha 2; o do segundo tem 16 e fica à direita do ícone de 18 |
| DS-51 | Em 375, há pelo menos 3 entre o conteúdo de dois dias vizinhos em qualquer linha, com "42,2" ao lado de "34 min", dois "40 min" seguidos e dois "Descanso" seguidos. Nada é cortado com "…" |
| DS-52 | As linhas 1, 2, 3 e 4 começam em 7, 28, 59 e 79 da coluna em todos os dias. Só a segunda palavra de "Sem plano" e "App fechado" começa em 76 |
| DS-53 | O centro do sinal e do ícone de 30 fica a no máximo 1 do centro dos algarismos vizinhos, no iPhone e no Android |
| DS-54 | Na faixa, o X é `bold` nos dois tamanhos. No Plano, no detalhe e na folha do dia, continua como era |
| DS-55 | Corrida como segundo treino usa `PersonSimpleRun`. Essa figura não aparece em nenhum outro lugar |
| DS-56 | Só nome de corrida usa 13. Outra atividade, "Descanso", "Sem plano", "App fechado" e "min" usam `legendaEstreita` |
| DS-57 | A 112 e a 124%, as colunas têm o mesmo tamanho de letra e ícone que a 100%, sem sobreposição. O cabeçalho cresce |
| DS-58 | A 130 e a 200%, a faixa tem 178 e 226 em toda semana com dias, com 1 de tolerância |
| DS-59 | "Descanso" na coluna de hoje, em 375 e no escuro, não toca a borda |

## Para as próximas etapas

- **Desenvolvedor:**
  - em `medidas.faixa`, saem `abaixoDasMarcas` e `abaixoDoNumero`; entram os vãos da seção 1. `alturaDoTexto` vai de 68 para 69;
  - em `tipografia`, sai `unidadeDaFaixa`. Em `NomeNaFaixa`, sai `estreito`, porque o tom `apoio` já diz a letra;
  - `MarcaDaSituacao` precisa aceitar o peso, e `Texto` e `Icone`, a escala 1 abaixo de 130%. O padrão das outras telas não muda;
  - `MedidaEmLinha` perde o risco, que só a faixa usava;
  - a galeria precisa das semanas do protótipo, incluindo "Casos raros".
- **QA:** DS-53 no aparelho. Conferir também letra a 112 e 124%, que nenhum critério anterior cobria.
- **Quem fecha a entrega:** no ADR 0260 e no índice, marcar "revisada pelo ADR 0269". Não mexi neles, porque estão fora do que me foi pedido.

## Depois desta entrega

- Usar o X forte também nas listas e no detalhe, para o app ter um desenho só.
- Estudar se a semana deve rolar por dentro antes de 130%, para quem usa a letra um pouco maior. É decisão de UX.

VEREDITO: aprovado
