# 3. Design: pendências do app

- **Rodada:** 1
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (interface)
- **Base:** `3-design.md` das entregas [001](../001-meu-plano-no-celular/3-design.md) a [005](../005-feito-no-alto/3-design.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md), textos e fluxo em [`2-ux.md`](2-ux.md).

**Como ler:** medidas em pt. `375` é 375 × 667 e `390` é 390 × 844. "Letra a 130%" é o tamanho escolhido no sistema.

![Rolagem ao marcar, título da prévia e mudança desfeita](antes-e-depois.png)

## Resultado

Montei a mudança numa cópia do app, fora do repositório, com o motor real, e medi na web.

1. **A tela para com o nome a 8 do alto.** É o espaço que já existe entre a data e o nome, então nenhum pedaço de texto cortado sobra em cima.
2. **"Não vou fazer" continua indo ao alto.** Ele sempre passa por uma folha e deixa uma confirmação com "Desfazer" lá. Com letra a 200% em 375, a resposta não aparecia, e agora aparece (P-601).
3. **P-502: folga menor ao lado do número.** Resolve em 390 e 393. Em 375 e 360, a linha própria continua em alguns tamanhos de letra. ADR [0278](../../decisions/0278-linha-propria-e-folga-ao-lado-da-medida.md).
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

Medido de 1 em 1%, nas durações que o motor gera para o Plano A (34, 35, 38 e 40 min). É a faixa mais larga entre elas.

| Largura | Folga de 12 | Folga de 8 |
|---|---|---|
| 360 | 110 a 129% | 111 a 129% |
| 375 | 115 a 129% | 117 a 129% |
| 390 | 129% | **nunca** |
| 393 | nunca | nunca |
| 402 e 430 | nunca | nunca |

- Com outras durações e distâncias, 390 e 393 ainda podem abrir a linha: numa combinação inventada, de 40 min e 4 km, abre de 125 a 129%.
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
| DS-70 | "Não vou fazer", por qualquer botão da folha: a tela para no alto. Em 375 a 200%, a confirmação e "Não feito" aparecem inteiros |
| DS-71 | Entre o sinal e o vizinho há pelo menos 8 depois da seta, do número ou de "Hoje não tem corrida.", e 12 depois de nome sem seta (muda a DS-62) |
| DS-72 | Em 390, com letra a 123,5%, "Corrida e caminhada" não feita não abre linha própria nas durações do Plano A |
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
