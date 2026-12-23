# 3. Design: Blocos, .workout e cores

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Base:** [`3-design.md` da 001](../001-meu-plano-no-celular/3-design.md). O que não aparece aqui continua valendo. Textos em [`2-ux.md`](2-ux.md).
- **Telas:** [`prototipo.html`](prototipo.html), com as letras do app (rode `npm install` antes). **Decisões:** ADRs [0251](../../decisions/0251-paleta-pista.md), [0252](../../decisions/0252-faixa-e-listas-so-com-texto.md) e [0253](../../decisions/0253-raias-no-detalhe.md).

**Como ler:** o protótipo manda na aparência, e este documento, nos números e nos estados. Medidas em pt. Cor, faixa só com texto e raias foram escolhidas pelo usuário e não voltam à discussão.

## Rodada 2

As seções abaixo foram corrigidas no lugar. Nenhum token, componente ou cor novo.

| Pendência | Decisão de design | Onde |
|---|---|---|
| P-241 | a frase entra embaixo da ajuda do campo, em `apoio` na cor `texto`. Na prévia, é parte do parágrafo de apoio | 5 |
| P-251 | `BlocoDeAviso` neutro, a primeira coisa do chão no S1, antes do título | 6 |
| P-243 | os blocos fecham a tela. Nada ocupa o lugar de "Como fazer" | 3 |
| P-220, P-221 | textos confirmados por UX, sem mudança aqui | 2 e 3 |
| P-222 | medidas conferidas no app; falta o aparelho | 4 |

**Fidelidade:** olhei as capturas do app (Hoje, detalhe, Plano, Perfil, setup, tempo recente e prévia, nos dois temas, com letra em 130 e 200%). Cores, topo, faixa, raias e hierarquia dos blocos seguem este documento. Abri só a **P-260**: ao marcar a corrida de hoje com outra atividade ainda por fazer, a faixa não muda em nada.

**O que o Desenvolvedor muda por causa do design:** o lugar da nota da corrida e caminhada (seção 5) e a rolagem até a frase da P-241.

## A ideia, com as três escolhas juntas

A linha do treino continua sendo a marca do app, agora **vermelha sobre asfalto**: corre livre no Hoje e em cinco raias no detalhe. Vira branca, com vermelho embaixo, quando o treino é feito. Só essas duas telas têm linha. Faixa e listas são texto.

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Azul `#0047E1` em botão, escolha, aba, progresso e feito | Vermelho `#E8102A` só em ação, linha do treino e feito. Escolha, aba e progresso neutros | Escolha do usuário: a cor viva fica nos 10% | 0251 |
| Tela toda no fundo | Topo `#2A2729` com o treino, nos dois temas | Os 30% da regra | 0251 |
| Risco em vermelho | Âmbar | Vermelho agora chama para agir | 0251 |
| Silhueta na faixa, no Plano e no antes e depois | Distância e nome | Escolha do usuário na faixa; nas listas, o mesmo desenho sairia sem a referência | 0252 |
| Linha por esforço no detalhe | Linha nas raias das zonas | Escolha do usuário | 0253 |

**Pesquisa:** a de cor e de forma foi feita antes, nas pranchas que o usuário comparou (o par vermelho e cinza vem da pista do Mundial Indoor de Glasgow 2024). Nesta etapa só calculei, medi e renderizei.

## 1. Cores

### Tokens

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `fundo` | `#F7F5F3` | `#121011` | o chão: tela, barra de abas, rodapé |
| `superficie` | `#E9E6E3` | `#272426` | botão secundário, linha de hoje no Plano, bloco de aviso, opção marcada |
| `folha` | `#FFFFFF` | `#1F1C1E` | folha e diálogo |
| `superficieNaFolha` | `#EFECE9` | `#322E30` | botão secundário e aviso na folha |
| `alca` | `#E0DCDA` | `#4A4548` | alça da folha |
| `linha` | `#E0DCDA` | `#322E30` | divisória, trilho do progresso |
| `contorno` | `#7C7779` | `#857F81` | rádio livre, campo sem foco, **borda do dia de hoje no escuro** |
| `texto` | `#1C191A` | `#F7F4F3` | |
| `textoSecundario` | `#5E5859` | `#B3ADAD` | |
| `cor` | `#E8102A` | `#E8102A` | botão principal, linha do treino, gráfico, marca e campo de feito |
| `corPressionada` | `#C40D23` | `#C40D23` | |
| `traco` | `#C40D23` | `#FF6B76` | **só link e ícone de ação** sobre o chão, a superfície e a folha |
| `sobreCor` | `#FFFFFF` | `#FFFFFF` | |
| `risco` | `#8A4B00` | `#FFB74D` | risco, erro de campo, "Apagar tudo" |
| `veu` | `rgba(18,16,17,0.5)` | `rgba(0,0,0,0.62)` | |
| **`topo`** (novo) | `#2A2729` | `#2A2729` | o topo, a coluna de hoje na faixa |
| **`sobreTopo`** (novo) | `#FFFFFF` | `#FFFFFF` | texto, link e linha feita no topo |
| **`sobreTopoSecundario`** (novo) | `#D8D3D4` | `#D8D3D4` | apoio no topo |
| **`superficieNoTopo`** (novo) | `#3D393B` | `#3D393B` | botão, aviso e trilho do progresso no topo |
| **`raia`** (novo) | `#7C7779` | `#7C7779` | raias, linha tracejada do não feito, chão do descanso |
| **`atual`** (novo) | `#2A2729` | `#F7F4F3` | aba atual, rádio e atalho marcados, semana atual no gráfico |
| **`sobreAtual`** (novo) | `#FFFFFF` | `#121011` | texto e ícone em `atual` |

**Saem:** `marcada` (usa `superficie`), `sobreCorSecundario` e `sobreCorBotao` (texto e "Desmarcar" saíram do campo vermelho), `sobreCorTrilho` (usa `superficieNoTopo`). No contexto de superfície, `cor` vira `topo`: controle em `superficieNoTopo`, texto em `sobreTopo`.

**Regra curta:** se não é agir, linha do treino nem feito, não é vermelho.

### Contraste calculado (WCAG 2.x), claro / escuro

| Par | `fundo` | `superficie` | `folha` | `superficieNaFolha` | Mínimo |
|---|---|---|---|---|---|
| `texto` | 16,0 / 17,3 | 14,0 / 14,0 | 17,4 / 15,4 | 14,8 / 12,2 | 4,5 |
| `textoSecundario` | 6,4 / 8,5 | 5,6 / 6,9 | 6,9 / 7,6 | 5,9 / 6,0 | 4,5 |
| `traco` | 5,6 / 6,8 | 4,9 / 5,5 | 6,1 / 6,1 | 5,2 / 4,8 | 4,5 |
| `risco` | 6,2 / 10,9 | 5,4 / 8,8 | 6,8 / 9,7 | 5,7 / 7,7 | 4,5 |
| `cor`, só forma | 4,2 / 4,1 | 3,7 / 3,3 | 4,6 / 3,6 | não usar | 3 |
| `contorno` | 4,0 / 4,8 | 3,5 / 3,9 | 4,4 / 4,3 | 3,7 / 3,4 | 3 |
| `atual` | 13,5 / 17,3 | 11,8 / 14,0 | 14,7 / 15,4 | 12,5 / 12,2 | 3 |

| Par, igual nos dois temas | Razão | Mínimo |
|---|---|---|
| `sobreCor` sobre `cor`; `corPressionada` | 4,6; 6,1 | 4,5 |
| `sobreTopo` sobre `topo`; `superficieNoTopo` | 14,7; 11,3 | 4,5 |
| `sobreTopoSecundario` sobre `topo`; `superficieNoTopo` | 9,9; 7,6 | 4,5 |
| `cor` sobre `topo` (a linha); `raia` sobre `topo` | 3,1; 3,3 | 3 |
| `sobreAtual` sobre `atual` | 14,7 / 17,3 | 4,5 |

- **O vermelho da marca não serve para texto:** `#E8102A` sobre o chão dá 4,2 no claro e 4,1 no escuro. Por isso `traco` é outro tom em cada tema. `cor` nunca vai em letra, e `traco` nunca vai em fundo de botão nem na linha.
- **Hoje no escuro:** `topo` sobre o chão dá 1,28, e a coluna sumiria. Ela ganha **borda de 1,5 em `contorno`** (4,8 com o chão). No claro, sem borda: 13,5. A palavra "Hoje" diz o mesmo.
- **Topo no escuro:** os mesmos 1,28 entre topo e chão. Aceito, porque a separação ali não informa nada.
- **"Apagar tudo":** link e botão do diálogo em `risco`, que é o único texto âmbar do Perfil. Se fosse vermelho, seria igual a "Editar". O diálogo continua confirmando.
- **Campo com foco não fica vermelho**, para não parecer erro: fio de 2 em `contorno`; com foco, de 3 em `texto`; com erro, de 3 em `risco`, com ícone e texto. Cursor em `texto`.

### O topo

- **Onde:** Hoje, detalhe, alto do Plano, plano concluído e S1. As outras telas ficam só no chão.
- Vai de borda a borda, da barra de status ao fim da linha do treino. A barra de status fica **clara nessas telas, nos dois temas**, e a faixa da área segura continua em `topo` ao rolar. Puxar a tela para baixo mostra `topo`, não o chão.
- Texto em `sobreTopo`, apoio em `sobreTopoSecundario`, link em `sobreTopo` semibold. **Bloco de aviso no topo:** fundo `superficieNoTopo`, texto em `sobreTopo`, link sublinhado, ícone de aviso em `sobreTopo`.

### Ícone e abertura

| Onde | Era | Passa a ser |
|---|---|---|
| `app.json`, `android.adaptiveIcon.backgroundColor` | `#0047E1` | `#E8102A` |
| `app.json`, `expo-splash-screen`, `backgroundColor` e `dark.backgroundColor` | `#0047E1` | `#2A2729`: a abertura continua no topo do Hoje, sem um clarão vermelho |
| `assets/icon.png`, `assets/favicon.png` | fundo azul, traço branco | fundo `#E8102A`, traço branco. Mesmo desenho |
| `splash-icon.png`, `android-icon-foreground.png`, `android-icon-monochrome.png` | traço branco, sem fundo | não mudam |

## 2. Faixa de 7 dias

Uma coluna, de cima para baixo, centrada:

| Parte | Estilo | Altura |
|---|---|---|
| respiro | | 7 |
| dia da semana, ou "Hoje" | `legenda`; hoje `legendaForte` | 17 |
| número do dia | `valor` | 23 |
| vão | | 8 |
| medida | número em `secao` (28), linha 30; unidade em 12/16, a 2 do número, em apoio | 30 |
| nome | `legenda`, 1 acima | 18 |
| segundo nome | `legenda`; a linha só existe se algum dos 7 dias tem dois treinos | 0 ou 17 |
| marca | 18, 4 acima | 22 |
| respiro | | 7 |

**Total 132, ou 149 com dois treinos** (era 112). Colunas iguais, margem 12: 50,1 de largura em 375 e 52,3 em 390. Hoje: fundo `topo`, raio 12, textos em `sobreTopo` e `sobreTopoSecundario`.

**A unidade some quando não cabe:** dezena com decimal ("12,5", "42,2") fica sem "km", porque os dois juntos passam da coluna (56 em 50). "min" aparece sempre. Vale só abaixo de 130%.

### Nomes curtos

| Treino | Na faixa | Treino | Na faixa |
|---|---|---|---|
| Leve | "Leve" | Superiores, inferiores | "Força" |
| Longão | "Longão" | Natação | "Natação" |
| Progressivo | "Acelera" | Ciclismo | "Bike" |
| Limiar | "Limiar" | Funcional | "Funcional", em 11 |
| Intervalado | "Tiros" | Esporte com bola | "Bola" |
| Ritmo do objetivo | "Ritmo" | Ioga ou pilates | "Ioga" |
| Corrida e caminhada, corrida contínua | "Corrida", com os minutos | Descanso | "Descanso", em 11 |
| Dia do objetivo | "Objetivo", com a distância | Antes do início | nada |

- Critério: o nome inteiro se couber em 48 com letra 13; senão, uma palavra do dia a dia, nunca abreviação. "Progressivo" mede 67. O nome completo continua no Hoje, no detalhe, no Plano e no leitor de tela.
- **Corrida:** número e nome em `texto`. **Outra atividade e descanso:** sem número, nome em `textoSecundario`.
- **Puxada** (longão, progressivo, limiar, intervalado, ritmo do objetivo e objetivo): nome em `legendaForte`. O que a diz sem cor é o próprio nome; o peso só reforça. Sem símbolo novo: o usuário escolheu "só texto".
- **Dois treinos:** número e nome da corrida, e o outro nome embaixo. Duas atividades: os dois nomes, sem número.

### Situação

| Situação | Marca | O resto |
|---|---|---|
| Previsto, descanso | nenhuma | |
| Feito | disco `cor` com o visto branco (`CheckCircle` cheio sobre um disco branco) | |
| Não feito | círculo vazado com X, em apoio | número riscado (2) e em apoio |
| Sem resposta | círculo cheio com "?", em `texto` | |
| Dois treinos, um feito e outro não feito | círculo meio cheio, em `cor` | nada riscado |
| Dois treinos, um feito e outro ainda previsto | nenhuma, pela regra da 001. Proponho o círculo meio cheio (P-260) | nada riscado |

Em hoje, `texto` e apoio usam os tons do topo.

**Leitor de tela:** a medida volta. "Hoje, terça, 22 de dezembro. Leve, 5 quilômetros. Previsto." / "Segunda, 21 de dezembro. Limiar, 7,5 quilômetros, treino puxado. Sem resposta." O nome é o completo, e não o curto.

### Letra grande

| Letra | O que acontece |
|---|---|
| até 129% | sete colunas iguais |
| 130% ou mais | rola de lado, com hoje no centro. Coluna de 100 ou 56 × escala, o que for maior (112 em 200%). A unidade aparece sempre |

Número do dia até 1,8 vez, medida até 1,5 e nome sem limite. A 200%, a faixa tem 233 de altura, e o conteúdo mais largo ("42,2 km") mede 100.

## 3. Raias, no detalhe

### Geometria

| Item | Valor |
|---|---|
| Onde | entre a medida e "Blocos", dentro do topo, de borda a borda |
| Legenda | "Zona cardíaca de cada trecho", `apoio` em `sobreTopoSecundario`, 8 acima e 4 abaixo |
| Raia | cinco de **28**, a 5 em cima e a 1 embaixo: 140, mais o fio de baixo. Seis fios de 1 em `raia` |
| Rótulo | margem 20; número em 24 (coluna de 12), 8 de vão, nome em 14/18. **Raia usada:** `sobreTopo`, 700 e 600. **Outras:** `sobreTopoSecundario`, 600 e 500 |
| Área da linha | de x = 126 até a largura − 22: 227 em 375, 242 em 390 |
| Altura da zona *z* | centro da raia: `(5 − z) × 28 + 14` |
| Zona "1 a 2" | **na divisa das raias 1 e 2** (z = 1,5, y = 112). Acende os dois rótulos |
| Caminhada | centro da raia 1 (y = 126), traço grosso |
| Trote | **sem zona:** traço fino que desce até a divisa 1 e 2 e volta. Não acende rótulo |

### Como desenhar qualquer treino

1. **Largura de cada trecho** = parte dele no total, em km; na corrida e caminhada, em minutos. As repetições são abertas uma a uma, sem trote depois da última.
2. **Traço grosso** `s = 8`. Só com repetição afina: `s = 0,62 × largura da repetição mais estreita`, entre 4 e 8. O trote não conta. Na corrida e caminhada, conta o menor entre correr e caminhar.
3. **Rampa** entre dois trechos grossos de zonas diferentes: 7 para cada lado da divisa, no máximo 42% de cada trecho. Mesma zona, sem rampa. Canto de raio 7, pontas redondas.
4. **O trote corta o traço grosso:** ele para `0,375 × s` antes e recomeça o mesmo tanto depois.
5. **Traço fino** = `0,375 × s`, no mínimo 2. É um V de fundo chato, com 7 embaixo, ou 40% da largura do trote se for menor. Canto 6. Fica atrás do grosso.

Renderizei a tabela de exemplos de Produto e os extremos (leve de 2, longão de 32 e 8 × 400 m), e todos leem bem em 375.

| Treino | O que se vê |
|---|---|
| Leve, longão, corrida contínua | patamar na raia 2, com entrada e saída. Leve de 2 km: sem descida no fim |
| Longão com trecho moderado, progressivo | escada, com a descida no fim |
| Limiar, ritmo; intervalado | patamares na raia 4; na 5, ligados por trote fino |
| Dia do objetivo, um bloco só | uma linha reta na raia dele, 4 ou 3, sem entrada nem saída |
| Corrida e caminhada | ondas entre as raias 1 e 2, com traço de cerca de 4 |
| **Treino antigo sem zona** (RN-69) | **sem raias, rótulos e legenda.** A `LinhaDoTreino` do Hoje, com altura base 98 |
| Outra atividade | sem raias. Chão de 8 em `raia`, no fim do topo, como no descanso |

### Estados

- **Previsto e sem resposta:** linha em `cor`.
- **Feito:** a linha fica branca (`sobreTopo`), e a área embaixo dela, em `cor`, cobre as raias e desce até o campo "Feito". À direita, linha e área vão até a borda da tela; à esquerda, a área começa em x = 126, para os rótulos continuarem legíveis. O campo de 54, de borda a borda, tem só a marca e "Feito"; o apoio da situação, se houver, vai para o chão, 14 abaixo. O movimento é o da 001: 700 ms da esquerda para a direita, e depois o campo desce.
- **Não feito:** linha em `raia`, tracejado 14 e 10, trote sem tracejado. Os rótulos não mudam.

### Em 375 × 667, com letra grande e no leitor de tela

- **375 × 667:** no caso mais alto (número com vírgula e a situação), as raias terminam em 457, e o rodapé começa em 590. Aparecem inteiras, com "Blocos" e a primeira linha. Nada encolhe.
- **A partir de 130%:** os nomes das raias saem, ficam os números (até 1,3 vez), e a linha começa em x = 48. A raia continua em 28. Os nomes estão nos blocos, logo abaixo.
- As raias ficam fora do leitor de tela: os blocos dizem tudo.

### Linhas de texto

Título "Blocos" (`secao`, 20 acima). Cada bloco: nome em `textoForte` e pace em `valor` na primeira linha; esforço e zona em `apoio`, `textoSecundario`, na segunda; 6 em cima e embaixo, 57 no total. O texto é o do `2-ux.md`: "zona 1 ou 2", e não "1 a 2" como na prancha.

**Corrida com os blocos antigos (P-243):** sem raias, sem zona e **sem a seção "Como fazer"**, nem o título dela. Depois do último bloco vem a nota de mudança, se houver, 20 abaixo; senão, só o respiro do fim da tela (28). Não pôr fio, texto nem espaço no lugar: a tela fica curta, e o chão vazio até o rodapé está certo. Outra atividade mantém a seção.

## 4. Hoje

**A linha solta continua**, com cinco alturas no lugar de três, sobre a altura base (**76**, era 98): caminhada 0,1; bem leve e trote 0,2; leve 0,4; moderado 0,6; forte 0,8; muito forte 1. Treino antigo usa as mesmas alturas pelo nome do esforço. Previsto em `cor`; feito com linha branca e área em `cor`; não feito em `raia`, tracejado.

**Topo, de cima para baixo:** 6; data e semana na mesma linha, com a semana à direita (se não couberem, ela desce uma linha de 21); 8; tipo com seta; 4; medida; 5; a linha; 6. Aviso, quando há, entre a data e o tipo, 12 acima e abaixo.

**Linha do bloco:** uma linha de **32** (24 e 4 em cima e embaixo; era 36), a 8 do topo.

| Parte | Estilo |
|---|---|
| nome e medida | `texto` |
| pace | `valor`, em `texto`: o que se procura na rua |
| palavra do esforço, sem pace | `texto` |
| ", zona 2" | `apoio`, em `textoSecundario`, na mesma linha de base |
| "Bem leve" | `texto`, em `textoSecundario`: ali não há o que segurar |
| segunda linha das repetições e da corrida e caminhada | `apoio`, em `textoSecundario`, 21 |

**Botões lado a lado**, 10 depois do último bloco, como na 001. A prancha empilhava, mas isso não foi objeto da escolha e gastaria mais 54.

**Folga em 375 × 667** (o app mediu 76 no pior caso, `4b-visual.md`), medida no protótipo com as letras do app, área segura de 20 e a semana em segunda linha. A barra começa em 609.

| Treino | "Marcar como feito" termina em | Folga |
|---|---|---|
| **Progressivo, cinco blocos, com vírgula (6,5 km), sem pace** | **536** | **73** (eram 3) |
| Progressivo de 6 km, com pace | 531 | 78 |
| Intervalado; limiar | 533; 524 | 76; 85 |
| Leve | 432 | 177 |

Em 375, a linha mais apertada ainda tem 60 entre o nome e o valor. Um aviso no topo empurra o botão, e a tela rola, como na 001.

**A faixa** vem depois dos botões, 14 abaixo no mínimo, e não tira espaço deles. Se sobra tela, encosta embaixo, 10 acima da barra. Em 375 × 667, no leve, aparece inteira (termina em 595 com dois treinos); no progressivo, é preciso rolar.

**Feito:** o campo vermelho tem 54, com a marca e "Feito". O texto da semana, o próximo treino e "Desmarcar" (secundário, compacto) descem para o chão, 18 abaixo. **Descanso, antes do início e só outra atividade:** título no topo, terminando no chão de 8 em `raia`; na outra atividade feita, o chão vira `cor` e vem o campo.

## 5. Apple Watch, pace e tempo recente

**Seção "Apple Watch"**, no corpo do detalhe, no chão, sem moldura:

- Título `secao`, 28 acima. Texto em `apoio`, `textoSecundario`, 4 abaixo. Botão secundário de 52, largura toda, 12 abaixo, com o ícone `Watch` (Phosphor, bold, 20) em `texto`. Nunca vermelho: no detalhe, o único botão vermelho é "Marcar como feito".
- **Treino que mudou:** a primeira frase ("Este treino mudou no plano.") em `apoioForte` e `texto`. Sem âmbar: não é risco.
- **Preparando:** o texto do botão não muda, e o segundo toque não conta. Pressionado: 70%.
- **Falhou:** `Warning` de 18 e a frase em `apoio`, `risco`, 8 abaixo do botão.
- A 200%, o ícone cresce até 1,6 vez, e o texto quebra, centrado.

**Explicação da zona:** `apoio`, `textoSecundario`, 8 depois do último bloco. **"Adicionar pace aos treinos":** link em `traco`, 44 de altura, logo abaixo.

**Setup, S2:** "Tenho um tempo recente" é link em `traco` dentro da opção marcada, com o apoio 2 abaixo. Aberto, os campos entram em 220 ms no mesmo fundo; atalhos livres em `fundo`, marcado em `atual`. "Seguir sem o tempo" é link, 8 abaixo do que vier por último: ajuda ou frase do tempo lento.

**Tela do tempo recente:** título `titulo`, apoio em `texto`, `textoSecundario`; atalhos de distância; campo "Tempo"; ajuda em `apoio`; e a meta, se houver, 28 abaixo. Rodapé com o principal e, se já há tempo, "Tirar o tempo", secundário, embaixo dele. Tirar não apaga nada do plano, então não usa âmbar.

**Frase do tempo lento (P-241)**, no S2, no S5 e na tela do tempo recente, inclusive dentro de "Mudar o plano":

| Item | Valor |
|---|---|
| Lugar | logo abaixo da ajuda do campo "Tempo", 8 de distância, na mesma margem. Antes de "Seguir sem o tempo" ou da meta, que continua 28 abaixo |
| Estilo | `apoio` em `texto`; a ajuda segue em `textoSecundario`. É a resposta ao que a pessoa digitou, então se lê antes da ajuda. Sem ícone, fundo, fio ou âmbar, e o fio do campo não muda de cor |
| Contraste | 16,0 / 17,3 no chão; 14,0 / 14,0 na opção marcada do S2 |
| Altura | 63 em 375, três linhas, na margem da tela e na opção |
| Entrada e saída | entra com `Aparecer` (220 ms; só opacidade no movimento reduzido) e sai na hora. Sem vibração |
| Com o teclado aberto | se nascer atrás do rodapé, a tela rola só até a frase inteira ficar 12 acima dele. Do rótulo ao fim da frase são cerca de 220 (240 no S2), e cabem com o campo à vista. O foco não sai do campo |
| Com erro no campo | só o erro |

**Corrida e caminhada:** "O pace aparece quando os treinos passarem a ser só de corrida." sai de baixo do título e passa a morar nesse mesmo lugar, em `apoio` e `textoSecundario`. A frase do tempo lento a substitui ali. Se a nota ficasse no alto, sumiria no meio da digitação, e o campo pularia sob o dedo.

**Na prévia**, a frase continua o parágrafo de apoio, igual a ele (`apoio`, `textoSecundario`), sem bloco nem destaque: a linha "Pace do leve", com "Sem pace" em `textoForte`, já mostra o efeito.

**Prévia, "O que muda":** linhas do resumo, com rótulo em `apoio`, o antes riscado em `textoSecundario` e o depois em `textoForte`. Notas em `apoio`. Risco novo no bloco de aviso.

## 6. As outras telas

| Tela ou peça | O que muda |
|---|---|
| Plano, alto | Objetivo, data, meta e "Mudar o plano" no topo, com 18 embaixo. O botão usa `superficieNoTopo` |
| Plano, linhas do dia | Sem silhueta. À direita, número em `secao` e unidade em `legenda`, 4 entre eles. O nome fica sem a medida, para não repetir. Outra atividade mantém o ícone. Hoje: faixa em `superficie` |
| Plano, gráfico | Contorno do previsto e área do feito em `cor`. Número da semana atual em bloco `atual`. Legenda igual |
| Antes e depois, próximo treino, pendentes | Sem silhueta: o texto já diz treino e medida. A seta do "depois" em `textoSecundario` |
| Plano concluído | Título e silhueta do plano no topo: previsto em linha branca, feito em `cor`. Texto no campo vermelho, em `sobreCor` |
| Setup, S1 | Topo com a marca, a linha da marca em `cor` (some em tela com menos de 700 de altura) e o progresso em `sobreTopo` sobre `superficieNoTopo` |
| **Setup, S1, com a cópia que ficou (P-251)** | `BlocoDeAviso` neutro, sem título, ícone ou ação, no chão: 16 abaixo do topo, na margem da tela, rolando com o conteúdo. O título vem 24 abaixo, como sempre. Texto em `apoio` e `texto`, e não em 17, para a pergunta seguir dominante. Já está lá quando a tela abre, sem movimento nem vibração, e recebe o primeiro foco do leitor de tela. Em 375 × 667 mede 133: o título, o apoio e duas opções aparecem sem rolar, e a terceira, cortada pelo fio do rodapé, mostra que continua |
| Setup, demais passos | Progresso em `texto` sobre `linha`. Opção marcada em `superficie`, com círculo `atual`. Atalho marcado em `atual`, apoio dele em `sobreAtual`. Só "Continuar" é vermelho |
| Calendário do sistema | Destaque em `cor`: o iPhone escreve em branco por cima dele, e `atual` sumiria no escuro |
| Folhas e diálogos | Cores novas. Principal em `cor`, secundário em `superficieNaFolha` |
| Perfil | Links em `traco`; "Apagar tudo" em `risco`. Sem topo |
| Barra de abas | Atual em `atual`: círculo cheio com o dia em `sobreAtual`; ícone e rótulo em `atual`. Sem vermelho |
| Erro ao salvar, no alto | No Hoje, no detalhe e no Plano, segue o bloco de aviso no topo |

Vibração e movimento não mudam. **Reaproveitar:** `geometria.ts` (as alturas mudam), `Botao`, `OpcaoDeEscolha`, `Atalhos`, `Folha`. **Novo:** `Raias`, com a geometria em função pura e teste unitário. **Sai:** `Silhueta`.

## 7. Critérios para o QA

| # | Critério |
|---|---|
| DS-01 | Os tokens têm os valores da seção 1, e não resta `#0047E1`, `#1A5CFF` nem `#5B8DFF` em código, `app.json` ou imagens do app |
| DS-02 | Vermelho só em botão principal, link, linha do treino, gráfico, marca e campo de feito, além do calendário do sistema. Aba, rádio, atalho, progresso e foco de campo não são vermelhos |
| DS-03 | Nos dois temas, texto tem 4,5 de contraste ou mais, e linha, marca, rádio e borda de hoje, 3. `cor` não aparece em texto |
| DS-04 | No tema escuro, a coluna de hoje tem borda visível e a palavra "Hoje" |
| DS-05 | Risco, erro de campo e "Apagar tudo" são âmbar nos dois temas, e erro tem ícone e texto |
| DS-06 | Hoje, detalhe, Plano, plano concluído e S1 têm o topo até a borda de cima, com a barra de status clara nos dois temas, inclusive ao rolar |
| DS-07 | Em 375, nenhum nome ou medida da faixa sai da coluna ou encosta no vizinho, com todos os nomes da tabela, "12,5", "34 min", descansos seguidos e dois treinos |
| DS-08 | Em preto e branco, a faixa distingue hoje, feito, não feito, sem resposta e previsto, e cada tipo pelo nome, menos superiores e inferiores, ambos "Força" |
| DS-09 | A partir de 130%, a faixa rola, abre com hoje no centro e não corta nada, inclusive em 200% |
| DS-10 | Cada bloco fica na raia da zona escrita embaixo; "zona 1 ou 2", na divisa. O trote é fino e não acende rótulo |
| DS-11 | Os dez treinos da tabela de Produto, 32 km e 8 × 400 m são desenhados sem borrão em 375, com as repetições contáveis |
| DS-12 | Dia do objetivo é uma linha reta. Treino sem zona não tem raias, rótulo de zona nem legenda |
| DS-13 | Feito, no detalhe: linha branca, área vermelha até a borda direita e os cinco rótulos legíveis |
| DS-14 | Em 375 × 667, as cinco raias aparecem inteiras no detalhe, sem rolar |
| DS-15 | Em 375 × 667, no progressivo com vírgula, sobram 40 ou mais entre "Marcar como feito" e a barra de abas |
| DS-16 | No Hoje, a zona vem depois do valor, menor e mais clara que ele, na mesma linha |
| DS-17 | No detalhe, "Compartilhar com o Apple Watch" é secundário, e só "Marcar como feito" é vermelho |
| DS-18 | Nenhuma silhueta de treino na faixa, no Plano, no antes e depois ou nos pendentes |
| DS-19 | Ícone vermelho com traço branco; abertura `#2A2729` nos dois temas |
| DS-20 | A frase da P-241 aparece 8 abaixo da ajuda, em `apoio` na cor `texto`, nos dois temas, sem ícone, fundo nem âmbar. O fio do campo não muda por causa dela |
| DS-21 | Em 375 × 667, com o teclado aberto, a frase da P-241 aparece inteira junto do campo, e o foco fica nele |
| DS-22 | Em corrida e caminhada, a nota do pace fica embaixo da ajuda do campo. Digitar um tempo lento a troca pela frase, e o campo não sai do lugar por causa da troca |
| DS-23 | Com a cópia presa, o S1 abre com o bloco neutro entre o topo e o título, sem âmbar, ícone ou botão. Em 375 × 667, o título e duas opções aparecem sem rolar, e "Continuar" funciona |
| DS-24 | Corrida com os blocos antigos: depois do último bloco vem a nota de mudança ou o fim da tela. Nenhum título, fio ou espaço de seção vazia |
| DS-25 | A 200%, a frase e o bloco crescem com a letra, sem corte nem sobreposição, e a tela rola |

## Conferência e limites

- **Reprovei no caminho:** o traço do longão de 32 km, que afinava à toa por causa do desaquecimento (hoje só repetição afina); o feito como um bloco solto no meio das raias (hoje vai até a borda); "12,5 km" e "Descanso" em 12, que não cabiam em 375.
- **Conferido na rodada 2:** as capturas do app e, num esboço em 375 com as letras do app, a altura e as quebras das duas mensagens, nos dois temas.
- **Não conferido:** nada em aparelho, nem o vermelho no sol. As duas mensagens ainda não existem no app: o teclado (DS-21) e os 200% (DS-25) são regra, não medida.
- **Pendências:** abri a P-260, baixa, em [`pendencias.md`](pendencias.md). Ela não impede o desenvolvimento.

VEREDITO: aprovado
