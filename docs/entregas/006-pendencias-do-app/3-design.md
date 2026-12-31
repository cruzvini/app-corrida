# 3. Design: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (interface)
- **Base:** `3-design.md` das entregas [001](../001-meu-plano-no-celular/3-design.md) a [005](../005-feito-no-alto/3-design.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md), textos e fluxo em [`2-ux.md`](2-ux.md).

**Como ler:** medidas em pt. `375` é 375 × 667 e `390` é 390 × 844. "Letra a 130%" é o tamanho escolhido no sistema.

![Rolagem ao marcar, título da prévia e mudança desfeita](antes-e-depois.png)

## Rodada 2

![Os textos novos na tela, em 375, com letra padrão](textos-da-rodada-2.png)

1. **P-606: a tabela estava errada, e o app está certo.** Em 390 e 393, a linha própria também aparece, em poucos tamanhos de letra. Corrigi a seção 2, a DS-72 e o ADR [0278](../../decisions/0278-linha-propria-e-folga-ao-lado-da-medida.md).
2. **P-608: limite aceito, sem código.** A confirmação fica, e "Não feito" pode ficar abaixo dela. A garantia sobe de 200 para **215%**, que inclui um tamanho real do iPhone.
3. **Os textos novos cabem onde vão aparecer**, sem corte e sem componente novo.
4. **Achei uma frase que a RN-122 torna falsa** ([P-612](pendencias.md), baixa, da UX). Convém resolver antes do Desenvolvedor.

Nenhum token, cor ou componente muda. Não pesquisei de novo: são medidas do que já está desenhado.

### P-606: por que a tabela errou

Na rodada 1, medi quatro durações, e o app gera **nove** combinações de duração e distância em "Corrida e caminhada", uma por etapa. São as mesmas com 2 a 5 corridas e objetivo de 5, 10 ou 21,1 km. Medi as nove, de 1 em 1%, abrindo a tela de novo a cada medida. Os números batem com os do Desenvolvedor e os do QA.

- Em 390, nenhum tamanho de letra do iPhone cai na faixa: ele pula de 123,5 para 135,3%. Em 375, 123,5% cai.
- **Por que não mudar o app:** nada fica cortado, e a linha própria já é o último recurso. Uma folga menor colaria o sinal na unidade.

### P-608: "Não feito" com letra muito grande

Medi 15 treinos (8 corridas e as 7 outras atividades), pelo caminho do app, já sem a área segura.

| Letra | 375 × 667 | 390 × 844 |
|---|---|---|
| 200 e **214,3%** | os 15 com "Não feito" inteiro | os 15 |
| 235% | 12 | os 15 |
| **264,3%** | 6 | os 15 |
| 300% | 3 | 12 |

Em negrito, tamanhos do iPhone. **A confirmação e o "Desfazer" aparecem inteiros em todos.**

- A confirmação chega a ocupar quase a tela toda, e ela já diz "saiu do plano". "Não feito" repete a informação e está a uma rolagem.
- Descartado: **encurtar ou limitar a letra da confirmação**, que tira o tamanho de quem mais precisa dele; e **pôr "Não feito" antes do nome** só nesse caso, que muda o lugar da situação.
- Acima de 300%, a web não simula. O iPhone vai até 357%, e ali o "Desfazer" pode pedir rolagem.

### Os textos novos na tela

Troquei os textos no app exportado, nos lugares onde vão aparecer. Altura em pt, a 100% de letra em 375:

| Onde | Hoje | Com o texto novo |
|---|---|---|
| Aviso de um longão, com o prazo curto | 226 | 226 |
| Aviso de dois longões, com o prazo curto | – | 292 |
| Aviso da pausa, no alto | 268 | 289: o treino desce 21 |
| Linha "Sua corrida hoje" com a nota | 131 | 194, ou 215 com a nota da pausa |
| Do número ao fim da ajuda, no campo | – | 161, com 6 linhas de ajuda; 259 a 135% |

- Conferi também a 135, 200 e 300%, em 375 e 390: tudo quebra em mais linhas, e nada passa da largura. "O que muda", só em 375 e até 200%, no escuro.
- "Avançado, plano a partir de 11 km, 34 anos" ocupa duas linhas na tela única e uma em "O que muda", onde a frase de hoje ocupa duas.
- **Estilos, os de hoje:** nota em `apoio` (15), ajuda em `legenda`, as duas em `textoSecundario`. A nota longa não ganha fundo, ícone nem destaque: o número é o que a pessoa procura.
- **Aviso de longão menor não vira risco:** continua no bloco neutro, sem amarelo.

| Par, calculado | Claro | Escuro | Mínimo |
|---|---|---|---|
| Texto do aviso: `texto` na `superficie` | 14,0 | 14,0 | 4,5 |
| Aviso da pausa: `sobreTopo` na `superficieNoTopo` | 11,4 | 11,4 | 4,5 |
| Nota: `textoSecundario` no `fundo` | 6,4 | 8,6 | 4,5 |
| Ajuda do campo: `textoSecundario` na `superficie` | 5,6 | 6,9 | 4,5 |

### Critérios da rodada 2

| # | Critério |
|---|---|
| DS-70 (muda) | "Não vou fazer", por qualquer botão da folha: em 375 e 390, **até 215%**, a confirmação e "Não feito" aparecem inteiros. De 215 a 300%, a confirmação com "Desfazer" aparece inteira |
| DS-72 (muda) | A 111,8, 123,5 e 135,3%, "Corrida e caminhada" não feita não abre linha própria em 390 nem em 393. Entre 125 e 129%, pode abrir, sem nada cortado |
| DS-74 | Os textos da RN-122 aparecem inteiros em 375 e 390, até 300%, com número e unidade na mesma linha |

### Para as próximas etapas da rodada 2

- **UX:** P-612. A minha sugestão só tira o fim da frase.
- **Desenvolvedor:** nenhum trabalho visual. P-606 e P-608 não pedem código.
- **QA:** ao medir a linha própria na web, reabra a tela em cada largura. Mudar o tamanho da janela com ela aberta deixa medidas velhas e dá resultado errado.
- **No iPhone:** no campo da corrida mais longa, com o teclado aberto e letra maior, dá para ler a ajuda rolando?

**Limites:** nada em aparelho. Os textos foram postos por cima do app de hoje, porque o código da RN-122 ainda não existe. Não medi com o teclado aberto.

---

## Resultado

Montei a mudança numa cópia do app, fora do repositório, com o motor real, e medi na web.

1. **A tela para com o nome a 8 do alto.** É o espaço que já existe entre a data e o nome, então nenhum pedaço de texto cortado sobra em cima.
2. **"Não vou fazer" continua indo ao alto.** Ele sempre passa por uma folha e deixa uma confirmação com "Desfazer" lá. Com letra a 200% em 375, a resposta não aparecia, e agora aparece (P-601).
3. **P-502: folga menor ao lado do número.** Resolve em 390 e 393 nos tamanhos de letra do iPhone. Em 375 e 360, a linha própria continua em alguns deles (corrigido na rodada 2). ADR [0278](../../decisions/0278-linha-propria-e-folga-ao-lado-da-medida.md).
4. **"Desfeita hoje às 9:10" ganha a cor do texto**, e não o cinza: é ela que corrige a frase de cima.
5. **Os títulos no presente ocupam as mesmas linhas de hoje.**

A ideia visual continua sendo a linha do treino. Nenhum token de cor, letra ou movimento novo.

## O que muda no visual

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Folga de 12 depois do número ou de "Hoje não tem corrida." | 8 | "Não feito" cabe em mais casos, e o sinal já separa as palavras | 0274, revisto pelo 0278 |
| Linha própria só em outra atividade | Também em corrida, com "Não feito", como último recurso | RN-119 | 0274, revisto pelo 0278 |
| Autoria da última mudança sempre em `textoSecundario` | "Desfeita …" em `texto` | em cinza, parecia rodapé, e a frase de cima continuava valendo na leitura rápida | – |

## Pesquisa

| Achado | Fonte | O que aproveitei |
|---|---|---|
| Resposta animada curta e precisa informa melhor que a chamativa, e a pessoa deve poder interrompê-la | [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion) (página lida) | rolagem do sistema, uma vez, que para com o dedo |
| Na lista do iOS, pedir uma linha que já está inteira à vista não rola nada | [Apple, `ScrollPosition.none`](https://developer.apple.com/documentation/uikit/uitableview/scrollposition/none) (só o resumo da busca) | mesma regra: se a resposta está inteira à vista, a tela fica parada |

**Limites:** não achei referência para mostrar um item desfeito, então comparei as duas cores na tela. A documentação do React Native não abriu neste ambiente. Renderizei `docs/telas/index.html`: mostra a identidade antiga, já substituída, e não serviu de base.

---

## 1. A tela que anda até a resposta (RN-120)

### Onde para

| Resposta | Se a situação está inteira à vista | Se não está |
|---|---|---|
| "Marcar como feito" | não se mexe | o **alto do nome** fica a **8** do começo da parte que rola |
| "Não vou fazer", pela folha | vai ao alto, como hoje | vai ao alto e desce só o que falta para a situação ficar a **8** do fim da parte visível |

- "Alto do nome" é a **primeira** linha dele, mesmo quando "Feito" está ao lado da última ou do número.
- "Parte visível" é o que sobra entre a área segura e a barra de abas.
- Na segunda linha, a confirmação nunca sai da vista: a tela para, no máximo, com ela a 8 do alto. Medido a 200% em 375, a confirmação começa em 68, e "Não feito" termina a 8 da barra.
- Acima do nome fica o grafite, que continua na área segura. Parece o começo da tela, e não uma tela cortada.

### Medido em 375 × 667

Posição depois de "Marcar como feito", com a tela rolada até o botão. "Parte visível" tem de 584 a 588.

| Caso | Letra | O nome para em | "Feito" fica entre |
|---|---|---|---|
| Corrida e caminhada, com aviso de volta (o da P-503) | 100% | 8 | 8 e 38 |
| O mesmo | 135% | 8 | 133 e 174 |
| O mesmo | 200% | 8 | 134 e 179 |
| Progressivo, sem aviso | 100% | não se mexe | 38 e 68 |
| Progressivo, sem aviso | 135% e 200% | 8 | 8 e 48; 8 e 53 |

Em 390, "Progressivo" a 135% não precisa rolar: o conteúdo encurta, e o "Feito" já aparece.

### Movimento

| Momento | O que acontece |
|---|---|
| Toque | como hoje: vibra, e a linha enche em `encher` (700). A tela fica parada |
| A linha chega à direita | vibra. "Feito" entra em `abrir` (220), o chão troca, e **a rolagem começa junto** |
| Rolagem | a do sistema (`animated`), sem duração nossa. A da faixa do Hoje é a mesma |
| Movimento reduzido | muda de posição sem percurso, no mesmo momento |
| "Não vou fazer" | a tela vai ao lugar **enquanto a folha desce**, como hoje. Uma rolagem só, direto ao destino |

- **Junto, e não depois:** na web, quando o nome chega à vista, "Feito" já está quase inteiro. Esperar a entrada acabar somaria mais uma pausa aos 700 da linha.
- **Sem outra vibração:** a do fim da linha já confirma.

---

## 2. "Feito" e "Não feito" no alto (RN-119)

A peça não muda. Os lugares são os da seção 4 da UX.

| Vizinho | Folga mínima até o sinal |
|---|---|
| Seta do nome | 8 |
| Número com unidade, ou "Hoje não tem corrida." | **8** (era 12) |
| Nome sem seta | 12 |

**Linha própria:** 4 abaixo do último texto, à direita, igual à da outra atividade.

### Quando "Não feito" abre a linha própria em "Corrida e caminhada"

Corrigido na rodada 2 (P-606). Medido de 1 em 1% (em 402 e 430, de 2 em 2%), nas nove combinações que o app gera. A coluna "Folga de 12" é da rodada 1, com quatro delas.

| Largura | Folga de 12 | Folga de 8 | Com quais durações |
|---|---|---|---|
| 360 | 110 a 129% | 111 a 126% | todas, cada uma numa parte da faixa |
| 375 | 115 a 129% | 117 a 129% | todas, cada uma numa parte da faixa |
| 390 | 129% | **125 a 129%** | 40 min; com 34 min, só de 127 a 129% |
| 393 | nunca | **128 e 129%** | 40 min |
| 402 e 430 | nunca | nunca | – |

- **Corrige a medida do QA na 005:** em 375, o caso também acontece a 123,5%, um tamanho do iPhone, com 35 ou 38 min e cerca de 4 km.
- "Feito" nunca abre a linha em corrida (CA-159).
- Na outra atividade, medi "Superiores" e "Ciclismo" de 4 em 4%: a linha própria começa no mesmo tamanho de letra ou um pouco depois.

---

## 3. Mudança desfeita, no fim do Plano (RN-117)

A linha é a de hoje, com o mesmo toque e a mesma seta.

| Parte | Vale | Desfeita |
|---|---|---|
| Frase | `texto`, 17 | igual |
| Embaixo | `apoio` (15) em `textoSecundario` | `apoio` (15) em **`texto`** |

- A frase **não** fica cinza: no app, nome apagado quer dizer que a linha não responde ao toque.
- Sem ícone, etiqueta ou riscado. A palavra informa, e a cor só dá peso a ela.
- Em "Mudanças no plano", nada muda.

---

## 4. Antes de confirmar (RN-118)

- **Título da folha:** estilo `secao` (28), sem limite de linhas, como hoje. Medi mover e trocar, a 100 e 135%: mesma altura antes e depois (64 e 86 ou 130).
- **Linhas de "Mudar o plano":** só o texto muda. Antes riscado em cima, valor novo embaixo.
- **Notas da data:** `apoio` em `textoSecundario`, como hoje. "A do seu plano é 11 abr." e a frase da data que não cabe quebram em quantas linhas precisarem.

## 5. O longão escrito e a volta do volume

Sem mudança visual. "16 km" sozinho usa o mesmo estilo de "16 km, longão de 5,5 km", e a altura da linha não muda. No gráfico, as semanas da volta viram uma subida em degraus. Não o renderizei com os números da RN-112, porque o motor ainda não os produz.

---

## 6. Contraste, calculado

| Par | Claro | Escuro | Mínimo |
|---|---|---|---|
| "Desfeita …": `texto` no `fundo` | 16,0 | 17,3 | 4,5 |
| O mesmo, com a linha pressionada (`superficie`) | 14,0 | 14,0 | 4,5 |
| Autoria da mudança que vale: `textoSecundario` no `fundo` | 6,4 | 8,6 | 4,5 |
| Título da folha: `texto` na `folha` | 17,5 | 15,4 | 4,5 |
| "Feito" e "Não feito" no `topo` | 14,8 | 14,8 | 4,5 |

## 7. Critérios para o QA

| # | Critério |
|---|---|
| DS-68 | Depois de "Marcar como feito" com a resposta fora da vista, o alto da primeira linha do nome fica a 8 do começo da parte que rola, com 1 de tolerância. Nenhum texto aparece cortado acima dele |
| DS-69 | A rolagem começa quando a linha acaba de encher, e não no toque. Há uma rolagem só |
| DS-70 | "Não vou fazer", por qualquer botão da folha: a tela para no alto. Em 375 a 200%, a confirmação e "Não feito" aparecem inteiros (vale a da rodada 2) |
| DS-71 | Entre o sinal e o vizinho há pelo menos 8 depois da seta, do número ou de "Hoje não tem corrida.", e 12 depois de nome sem seta (muda a DS-62) |
| DS-72 | Em 390, com letra a 123,5%, "Corrida e caminhada" não feita não abre linha própria nas durações do Plano A (vale a da rodada 2) |
| DS-73 | No fim do Plano, "Desfeita …" usa `texto`, e "Você mudou, …" usa `textoSecundario`, nos dois temas |

## Validar no iPhone

- Marcar com a tela rolada: linha, "Feito" e subida parecem um gesto só?
- "Não feito" ao lado do número, com letra um pouco maior: o sinal respira?

## Para as próximas etapas

- **Desenvolvedor:**
  - o destino numa função pura, com as posições de entrada, para testar sem tela;
  - medir depois de o conteúdo se rearrumar: ao marcar, o aviso sai no toque, e o chão encurta quando a linha enche;
  - em `FolhaDeMudanca`, `aoConcluir` já leva ao alto. O ajuste da seção 1 entra ali, numa rolagem só, e não numa segunda por cima;
  - `situacaoDoTreino` em `medidas.ts` ganha a folga da medida, e `escolherVaga` a usa;
  - `LinhaDeLista` precisa aceitar a cor do apoio. O valor padrão continua `textoSecundario`.
- **QA:** a P-502 se confere com 38 min e cerca de 4 km, em 375, a 123,5%: linha própria, nada cortado.
- **UX:** P-601, baixa.

**Limites:** nada em aparelho nem em Android. Medi no navegador, com 647 de altura útil em 375 e 763 em 390. A posição de "Não vou fazer" a 200% foi conferida rolando a tela à mão até o ponto calculado, e não testei o dedo interrompendo a rolagem (UX-99).

VEREDITO: aprovado
