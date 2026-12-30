# 3. Design: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Etapa do SDLC:** design (interface)
- **Base:** `3-design.md` da [003](../003-ajustes-da-validacao/3-design.md) e da [004](../004-faixa-mais-limpa/3-design.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md), lugares e textos em [`2-ux.md`](2-ux.md).
- **Imagens:** [`antes-e-depois.png`](antes-e-depois.png) e [`outros-casos.png`](outros-casos.png). **Decisão:** [ADR 0274](../../decisions/0274-situacao-no-alto-do-treino.md).

**Como ler:** medidas em pt. `375` é 375 × 667 e `390` é 390 × 844. "Letra a 130%" é o tamanho escolhido no sistema.

![Antes e depois, no Hoje e no detalhe](antes-e-depois.png)

## Resultado

As duas escolhas do usuário funcionam no app rodando. Medir mudou cinco coisas:

1. **"Feito" cabe no mesmo tamanho do nome do treino (26).** A UX previa ter que reduzir. Em "Superiores", o caso mais justo entre os que cabem, sobram 83, e "Feito" usa 71.
2. **Dois nomes não seguem o lugar esperado:** "Ioga ou pilates" ocupa a linha inteira, e em "Esporte com bola" o sinal colava em "com" (P-501, baixa).
3. **Sobrava uma barra fina.** Na outra atividade, há 6 de grafite embaixo do vermelho. Com o "Feito" fora dali, ela parecia resto da barra antiga. Agora o vermelho desce até o fim.
4. **No detalhe com letra muito grande, a barra do alto mudaria de altura ao marcar.** A seção 2 resolve.
5. **O previsto não muda nada:** em nove telas do Hoje comparadas ponto a ponto com a versão atual, nenhuma diferença.

## O que muda no visual

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Faixa de 54 embaixo da linha, com sinal de 28 e "Feito" em 28 | Sinal de 22 e palavra em 26, no alto à direita. Nada embaixo da linha | pedido | 0242, 0244, 0264 |
| "Não feito" no chão, em 28 | No lugar do "Feito", com o mesmo tamanho | RN-110 | 0274 |
| Detalhe: situação em 15, embaixo da data | A mesma peça do Hoje, na barra do alto | um desenho só para a mesma resposta | 0274 |
| X do não feito em traço fino, no topo | Traço forte (`bold`) | ao lado de letra forte em 26, o fino sumia. Já é assim na faixa | 0274 |
| Outra atividade: 6 de grafite embaixo do desenho | O desenho ganha esses 6, e a área vermelha os cobre no feito | a linha cheia fecha o topo (RN-103) | 0265 |
| "Próximo treino: …" em cinza, colado na frase de cima | Cor de `texto`, a 8 da frase de cima | UX, seção 5 | – |

A ideia visual continua sendo a linha do treino. Sem a faixa, ela volta a ser a borda entre o topo e o chão, igual antes e depois de marcar.

## Pesquisa

| Achado | Fonte | O que aproveitei |
|---|---|---|
| Símbolo ao lado de texto é centrado na altura da letra maiúscula | [Apple, SF Symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols) e [WWDC20](https://developer.apple.com/videos/play/wwdc2020/10207) | o disco verde tem a altura exata do "F" |

**Limite:** li o resumo da busca, não as páginas. Procurei também a regra do Material 3 para texto de situação à direita e não achei a fonte oficial. O resto se decidiu medindo o app.

## 1. A peça: sinal e palavra

Uma só, no Hoje e no detalhe.

| Parte | Valor |
|---|---|
| Palavra | estilo `tipo` (26/30, condensada, 600), em `texto`. "Previsto" em `textoSecundario`, porque ainda não é resposta |
| Sinal | **22**. O disco tem 18, a altura da maiúscula, e o centro fica 9 acima da linha de base |
| Entre os dois | 4 |
| Cor do sinal | `feito` com visto branco; "Não feito", X `bold` em `textoSecundario`; "Sem resposta" em `texto`. "Previsto" não tem sinal |
| Fundo, contorno, sublinhado | nenhum |
| Letra grande | palavra, sinal e vão crescem juntos, até 1,5 |

**Larguras no app, letra padrão:** "Previsto" 76, "Feito" 71, "Não feito" 110, "Sem resposta" 152.

Comparei com a palavra em 20. Ela cabe com mais folga, mas vira legenda, com o peso de "Semana 1", que é a leitura que a RN-105 proíbe. Em 26, forma par com o nome.

**Na outra atividade**, o nome tem 56 e a peça continua com 26, na mesma linha de base. É a mesma letra condensada e branca, mais leve que o nome.

### Contraste, calculado

O topo é igual nos dois temas.

| Par | Razão | Mínimo |
|---|---|---|
| palavra e "?" no topo | 14,8 | 4,5 |
| "Previsto" e X no topo | 10,0 | 4,5 |
| disco verde no topo | 3,8 | 3 |
| visto branco no verde | 3,9 | 3 |
| "Próximo treino" no chão, claro e escuro | 16,1 e 17,3 | 4,5 |

Nenhum token de cor novo. O verde fica sempre sobre `topo`: com aviso, a linha do nome vem abaixo do bloco, e no detalhe a barra vem acima dele.

## 2. Onde fica

### Hoje

Encosta na margem direita (20), na linha de base do texto vizinho. Um lugar está livre quando sobra a peça mais **8 depois da seta**, ou mais **12 depois de um texto**. Abaixo de 12, em 56, a distância é menor que um espaço da letra, e lê-se "Esporte com feito".

| # | Lugar | Quem usa |
|---|---|---|
| 1 | Ao lado do nome. Se ele quebra, ao lado da **última** linha, a que tem a seta | quase todos |
| 2 | Na linha de base do número ou de "Hoje não tem corrida." | tabela abaixo |
| 3 | Corrida: na linha de base da duração, embaixo do número | "Corrida e caminhada", "Não feito", a partir de 130% |
| 4 | Outra atividade: linha própria, 4 abaixo do texto, à direita | letra grande |

Medido em 375, letra padrão. "Livre" é o que sobra depois do nome e da seta:

| Nome | Livre | "Feito" (71) | "Não feito" (110) |
|---|---|---|---|
| Corrida e caminhada | 120 | 1 | 1 |
| Ritmo do objetivo | 151 | 1 | 1 |
| Outras corridas | 200 ou mais | 1 | 1 |
| Natação, Ciclismo | 134, 131 | 1 | 1 |
| Funcional, Inferiores | 107, 103 | 1 | **2** |
| Superiores | 83 | 1 | **2** |
| Esporte com bola (linha de "bola") | 217 | 1 | 1 |
| Ioga ou pilates | 2 | **2** | **2** |

Em 390, muda só isto: Funcional e Inferiores passam a caber no lugar 1 nas duas respostas.

**Com letra grande, em 375:**

| | 124% | 130% | 200% |
|---|---|---|---|
| Corridas, "Feito" | 1; "Corrida e caminhada" no 2 | 1; ela e "Ritmo do objetivo" no 2 | igual a 130% |
| Outra atividade, "Feito" | 2; nome em duas linhas no 1 | igual a 124% | 4; "Esporte com bola" no 1 |

**A linha do treino não saiu do lugar em nenhuma corrida**, de 100 a 200%. Na outra atividade, o lugar 4 começa perto de 140% e desce o desenho em 49 (P-500).

### O espaço da duração

No feito e no não feito, a duração estimada some e **o espaço dela continua**, inclusive ao abrir a tela já feita. Acontece já na letra padrão: em "10,5 km" e "16,5 km", ela fica embaixo do número em 375. A sobra lê-se como respiro.

### Detalhe

Na barra de 48, à direita, centrada na altura com o voltar. O voltar não sai do lugar.

- **Letra muito grande:** a barra só tem uma ou duas linhas conforme o caso **mais largo**, "Sem resposta". Se ele não cabe ao lado do voltar com 12 de folga, as quatro situações usam a segunda linha, à direita. Sem isso, a 200%, tocar em "Fiz" encolhia a barra de 93 para 48, e a tela pulava depois de a linha encher.
- Embaixo da data, a frase de apoio fica onde está, em `apoio` e `textoSecundario`.

## 3. O fim do topo e o chão

| Parte | Valor |
|---|---|
| Embaixo da linha cheia | nada, no Hoje e no detalhe |
| Desenho da outra atividade | altura de 80 para **86**, com a área vermelha até a base. Sai o respiro de 6 embaixo dele. A altura do topo não muda |
| Do topo ao texto do chão | 18, no feito e no não feito |
| Entre "Na semana" e "Próximo treino" | 8. Sem isso, as duas em `texto` viram um parágrafo só |
| Do texto aos botões | 16, no feito. No não feito, como está |

O chão sobe 54 em relação a hoje.

## 4. Movimento

| Momento | O que acontece |
|---|---|
| Toque em "Marcar como feito" ou "Fiz" | a linha enche em `encher` (700), e a duração some na hora |
| A linha chega à direita | vibra. Sinal e palavra entram em `abrir` (220), com opacidade, e o sinal cresce de 0,8 a 1. O chão troca |
| Desmarcar | na hora |
| Abrir já feito | parado |
| Movimento reduzido | aparece, sem escala |

É a animação que já existia, em outro lugar. Conferi no protótipo: "Feito" só entra depois da linha.

## 5. Conferência

Fiz a mudança numa cópia do app, fora do repositório, com o motor real, e exportei para a web.

| O que olhei | Resultado |
|---|---|
| 13 treinos previstos em 375 e 390, a 100, 130 e 200%, com posições antes e depois de marcar | só a outra atividade a 200% se move |
| "Domingo, 28 mar" com "Semana 12 de 20, fase de construção" | inteiros, em duas linhas, longe do "Feito" |
| Previsto e descanso, antes e depois, ponto a ponto | iguais |
| Detalhe rolado, "Marcar como feito" | "Feito" aparece na barra |
| Toque no "Feito" | Hoje abre o detalhe; no detalhe, nada. Continua feito |

![Outra atividade, não feito, escuro e detalhe sem resposta](outros-casos.png)

**Limites:**
- Nada em aparelho. A linha de base das fontes no iPhone precisa ser vista lá.
- Não montei a tela com um aviso visível junto do "Feito". A ordem dos blocos garante o fundo, e o QA confere na CA-138.
- Não abri `docs/telas/index.html`: ele mostra um topo já substituído.

## 6. Critérios para o QA

| # | Critério |
|---|---|
| DS-60 | A peça tem palavra em 26 e sinal de 22, igual no Hoje e no detalhe. O disco tem a altura do "F", com 1 de tolerância |
| DS-61 | No Hoje, a peça segue os lugares da seção 2 em 375 e 390, encosta na margem direita e tem a linha de base do texto vizinho, com 1 de tolerância |
| DS-62 | Entre a peça e o vizinho há pelo menos 8 depois da seta e 12 depois de texto |
| DS-63 | Com o treino feito, o último ponto do topo é da linha ou da área vermelha, também na outra atividade. Não sobra faixa de grafite |
| DS-64 | Em "10,5 km" a 375, a linha fica na mesma altura no previsto, no feito e ao reabrir já feito |
| DS-65 | No detalhe, a barra tem a mesma altura nas quatro situações, em qualquer letra. O voltar não se move |
| DS-66 | O X é `bold` no topo do Hoje e no detalhe. Nas listas continua fino (muda o DS-54) |
| DS-67 | "Na semana" e "Próximo treino" têm a mesma cor e 8 entre si |

A DS-29 (003) sai: o campo "Feito" não existe mais.

## Sugestões para depois

Apoio as três da UX, nesta ordem: tocar em "Próximo treino", "Desmarcar" com menos peso e o destaque da semana completa. Acrescento uma: usar o X forte também nas listas, para o app ter um desenho só.

## Para as próximas etapas

- **Desenvolvedor:**
  - escolha do lugar numa função pura, com larguras de entrada, para testar sem tela. As larguras saem de `onLayout`, ainda no previsto; ao abrir já feito, a peça só aparece quando tiver lugar;
  - linha de base com `sobraAbaixoDaBase`, e não `alignItems: 'baseline'`, que o iOS mede diferente;
  - `medidas.campoDeFeito` e `abaixoDaAtividade` saem. Entram os valores da seção 1 e as folgas da seção 2;
  - o ícone cresce até 1,6 no resto do app; aqui, até 1,5;
  - a barra de navegação precisa de `alignContent: 'center'` se passar a quebrar linha. Sem isso, o voltar sobe 2.
- **QA:** DS-61 no iPhone e no Android.
- **Produto e UX:** P-500, com as medidas, e P-501. Nenhuma para a entrega.

VEREDITO: aprovado
