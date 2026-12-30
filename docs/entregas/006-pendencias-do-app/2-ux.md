# 2. UX: pendências do app

- **Rodada:** 1
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (experiência)
- **Base:** `2-ux.md` das entregas [001](../001-meu-plano-no-celular/2-ux.md) a [005](../005-feito-no-alto/2-ux.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md).

**Como ler:** texto entre aspas é o texto exato da interface, e o que está entre `{}` varia. Conferi pelo código e não abri o app.

## Resultado

1. **Antes de confirmar, o app fala no presente:** "Leve 5 km vai de sexta para sábado". Além dos títulos da P-150, achei mais cinco textos que tratavam a mudança como feita. ADR [0276](../../decisions/0276-antes-de-confirmar-no-presente.md).
2. **Mudança desfeita:** embaixo da frase, no Plano, fica só "Desfeita hoje às 9:10".
3. **Quem marca rolando vê a resposta:** a tela sobe só o necessário para mostrar o nome do treino com o "Feito". ADR [0277](../../decisions/0277-quem-marca-ve-a-resposta.md).
4. **Longão que saiu da semana** some da linha, sem texto no lugar.
5. **Volta do volume:** nenhuma tela nem texto novo.

## Pesquisa e o que ela mudou

| Achado | Fonte | O que muda aqui |
|---|---|---|
| Rolar sozinho ajuda quando o que importa saiu da vista, mas só o necessário, para a pessoa não perder o lugar | [Apple HIG, Scroll views](https://developer.apple.com/design/human-interface-guidelines/scroll-views.md) (página lida) | A P-503 sugeria ir ao alto da tela. Em vez disso, a tela para no nome do treino |
| A confirmação repete o pedido e diz o que o sistema **vai** fazer | [NN/g, confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/) (só o resumo da busca) | A prévia troca o passado pelo presente. Os botões já dizem a ação e não mudam |

**Limites:** o site da NN/g não abriu neste ambiente. Procurei como Runna e Garmin tratam a volta depois da prova e o treino que muda de dia, e não achei nada que mudasse esta entrega.

## O que muda no design existente

| Era | Passa a ser | Por quê | Registro |
|---|---|---|---|
| Uma frase só para prévia, confirmação e registro (001, "Frases das mudanças") | Presente na prévia, passado no resto | P-150 | ADR 0276 |
| "a última frase e quando" no fim do Plano (001, "Plano") | Se foi desfeita, o "quando" é o de desfazer | P-142 | ADR 0276 |
| Marcar nunca move o Hoje | Move se a resposta entrar fora da vista | P-503 | ADR 0277 |
| "Feito" ao lado da primeira linha do nome (UX-83) | Ao lado da última | P-501 | ADR 0274, já escrito assim |

---

## 1. Antes de confirmar (RN-118)

### Títulos do antes e depois

| Mudança | Antes de confirmar | Depois, sem mudar |
|---|---|---|
| Mover | "{Leve 5 km} vai de {sexta} para {sábado}" | "{Leve 5 km} foi de {sexta} para {sábado}." |
| Trocar | "{Longão 9 km} e {leve 5 km} trocam de dia" | "… trocaram de dia." |
| Tirar | "{Leve 5 km} de {sexta} sai do plano" | "… saiu do plano." |
| Passar para o lugar de uma leve | "{Limiar 8 km} passa de {quarta} para {sexta}, no lugar de {leve 5 km}" | "… passou de …" |
| Semana mais leve | "A semana {3} fica mais leve" | "… ficou mais leve." |
| Data | "O objetivo passa para {17 jan}" | "O objetivo passou para {17 jan}." |
| Tempo recente | "O tempo recente passa a ser {5 km em 28:00}" ou "O tempo recente sai do plano" | "O tempo recente agora é …" ou "… saiu do plano." |
| Meta | "A meta passa a ser {55:40}" | "A meta agora é {55:40}." |
| Plano novo | "Plano novo: {10 km} até {28 mar}" ou "Plano novo, sem data final" | igual |
| Ajuste da semana | não tem prévia: o app já fez | igual |

- Título sem ponto no fim. Com mais de uma mudança, as frases se separam com ponto, como hoje.
- Hoje, só mover, trocar e passar para o lugar de uma leve usam esses títulos. As outras telas têm título próprio, que já está certo: "Tirar {leve 5 km} de {hoje}?", "Dá para encaixar {na sexta}", "Deixar a semana mais leve?", "Data do objetivo", "O plano continua de onde está" e "O plano recomeça {hoje}". A tabela cobre todas para que nenhuma volte ao passado.
- Botões, frases de ajuste ("Inferiores vai para segunda…"), riscos e linhas de dia não mudam.

### Outros textos que davam a mudança como feita

| Onde | Era | Passa a ser |
|---|---|---|
| Leitor de tela, em cada linha mudada de "Mudar o plano" e da prévia | "Objetivo, mudou. Agora: {…}. Antes: {…}" | "Objetivo, vai mudar. Depois: {…}. Antes: {…}" |
| Prévia, embaixo de "Maior longão" | "O longão tem um limite de horas, e agora ele usa o {seu ritmo / ritmo do seu nível}." | "O longão tem um limite de horas, que passa a usar o {seu ritmo / ritmo do seu nível}." |
| Prévia antes do início do plano | "O plano ainda não tinha começado." | "O plano ainda não começou." |
| Data trocada, em "Objetivo" | "Antes era {11 abr}." | "A do seu plano é {11 abr}." |
| Data que não cabe mais | "{11 jan}, a data de antes, ficou {antes do começo do plano novo / a mais de 52 semanas do começo}. Esta é a sugerida." | "{11 jan}, a data que o seu plano tem, fica {…}. Esta é a sugerida." |

**Ficam como estão**, porque falam do que a pessoa escolheu na tela ou de algo que já passou: "Confirme ou descarte antes o que você mudou.", "Descartar o que você mudou?", "A data do objetivo ficou antes do início. Escolha outra." e "Ontem já tinha treino puxado…".

### Estados

| Estado | O que aparece |
|---|---|
| Salvando | a frase no presente, e o botão ocupado |
| Não salvou | a frase continua no presente, com "Não consegui salvar. Tente de novo." em cima do botão |
| O dia virou | "O dia virou. Confira antes de confirmar.", e a frase no presente, refeita |
| Confirmou | a folha fecha, e o Hoje diz "Pronto. {Leve 5 km} foi de {sexta} para {sábado}." |

---

## 2. Mudança desfeita, no fim do Plano (RN-117)

| Última mudança | Primeira linha | Embaixo |
|---|---|---|
| Vale | "A semana 2 ficou mais leve." | "Você mudou, hoje às 9:00" |
| Foi desfeita | "A semana 2 ficou mais leve." | **"Desfeita hoje às 9:10"** |
| Ajuste do app, desfeito | "O longão de domingo, 10 jan ficou menor." | **"Desfeita segunda, 4 jan às 8:10"** |
| Nenhuma | "Nenhuma mudança até agora." | – |

- **Só "Desfeita", sem "Você mudou, …" antes:** é a informação que corrige a frase de cima, e assim não vem no fim de duas linhas com letra grande. Quem mudou e quando está a um toque, em "Mudanças no plano".
- **A frase não muda nem fica riscada:** é a mesma da lista, para a pessoa reconhecer. O riscado, no app, quer dizer "o de antes".
- Em "Mudanças no plano" nada muda: "Você mudou, hoje às 9:00. Desfeita hoje às 9:10".
- O toque abre a mesma tela, e o leitor de tela lê as duas linhas juntas, como hoje.

---

## 3. O longão escrito (RN-116)

| Semana com os dias definidos | Texto |
|---|---|
| Longão baixou para 5,5 | "{13,5} km, longão de 5,5 km" |
| Longão mudou de semana ou ficou "não feito" | "{16} km" |
| Dois longões, de 8 e 9 km | "{25} km, longão de 9 km" |
| De recuperação, sem longão | "{20} km, de recuperação" |
| 1 corrida por semana | "{6} km, longão de {6} km", com a distância de agora |
| Do objetivo, e corrida e caminhada | como hoje |

- **Sem explicar a falta.** Os dias, logo acima, já mostram para onde o longão foi. "Sem longão" soaria como cobrança.
- **Na faixa do Hoje, o texto de semana com dias só existe para o leitor de tela.** É lá que o QA confere: "Semana 2, 11 a 17 de janeiro. 16 quilômetros".

---

## 4. "Feito" no Hoje (RN-119 e RN-120)

### Os lugares, na ordem

Substitui a lista da seção 1 da 005. O nome nunca encolhe, e sinal e palavra andam juntos, à direita:

1. ao lado da **última** linha do nome;
2. na linha de baixo: ao lado do número ou de "Hoje não tem corrida.";
3. em corrida, embaixo do número, no espaço da duração estimada;
4. numa linha própria. Em outra atividade, quando 1 e 2 não servem. Em corrida, **último recurso**, só com "Não feito".

A linha própria abre no toque, antes de a linha do treino encher.

### Quando a tela se move

| Situação | O que acontece |
|---|---|
| "Feito" ou "Não feito" inteiro à vista | a tela não se mexe |
| Fora da vista, ou cortado | a tela rola **só o necessário** para mostrar o nome do treino e a situação, inteiros |
| Desmarcar, "Voltar para o plano" ou abrir o app com o treino feito | a tela não se mexe |
| Resposta em outra linha: segunda atividade do dia ou treino sem resposta | a tela não se mexe, porque a resposta já aparece na linha tocada |
| Resposta pela folha "Dá para encaixar…" | continua indo ao alto, onde está a confirmação, se houver |

**Por que parar no nome, e não no alto da tela:** a pessoa vê a resposta e continua vendo a linha cheia e, se couber, "Na semana: …". Data e "Semana 1" não respondem ao toque dela.

### Sequência

| Momento | "Marcar como feito" | "Não vou fazer" |
|---|---|---|
| Toque | vibra, o leitor de tela diz "Feito", e a linha enche. **A tela fica parada** | vibra, e o leitor de tela diz "Não feito" |
| Depois | a linha acaba de encher, o "Feito" entra, e a tela rola | "Não feito" entra, e a tela rola em seguida |
| Movimento reduzido | a tela muda de posição sem percurso, quando o "Feito" entra | igual |

- **Rolar só depois de encher:** a linha enchendo é a primeira resposta, e está onde a pessoa olha.
- **A conta é feita depois de a tela se rearrumar.** Marcar pode tirar o aviso de volta do alto, e tudo sobe.
- **A pessoa manda:** se ela rolar a tela ou desmarcar antes de a linha encher, a tela não rola sozinha.
- **Não salvou:** a marcação volta atrás, com "Não consegui salvar. Tente de novo." na parte fixa do alto. A tela não volta à posição de antes.

---

## 5. A volta do volume (RN-112 a RN-115)

Os números novos aparecem onde os de hoje já aparecem: "38 km, longão de 18 km" na lista, no gráfico e nos dias. Conferi os textos em volta, e continuam verdadeiros: "Recuperar do último objetivo e voltar a correr mais aos poucos." e "As 3 primeiras semanas são só de treinos leves, para você se recuperar dos 42,2 km."

**Um atrito aceito:** quem tem plano salvo pela regra antiga e muda a data (CA-152) vê leves menores na prévia, sem o motivo. É raro, acontece uma vez, e a pessoa vê cada dia antes de confirmar. Produto deixou o texto novo fora, e concordo.

---

## 6. Acessibilidade

- **Ordem de leitura:** não muda em nenhuma tela.
- **Rolagem:** não tira o foco do leitor de tela do lugar nem gera anúncio novo. "Feito" continua dito uma vez, no toque.
- **Prévia:** o título é o primeiro a ser lido, agora no presente. As linhas de dia já dizem "Antes: … Depois: …", e as de "Mudar o plano" passam a usar as mesmas palavras.
- **Sem cor:** "Desfeita" é palavra, e não cor nem riscado.
- **Letra grande:** os textos novos quebram em quantas linhas precisarem. Nenhum é cortado.
- **Toque:** nenhum alvo novo, e os de hoje mantêm 44 pt.

---

## 7. Critérios para o QA

| # | Critério |
|---|---|
| UX-83, corrigido | Com letra padrão, toda outra atividade feita tem "Feito" ao lado da **última** linha do nome. "Ioga ou pilates" usa o lugar 2. O nome quebra igual ao previsto |
| UX-85, corrigido | Com letra grande, a situação ocupa o primeiro lugar livre da lista da seção 4. Em corrida, a linha do treino só desce com "Não feito" sem lugar em 1 a 3 |
| UX-92 | Em mover, trocar e passar para o lugar de uma leve, o título da folha é o da seção 1, no presente. Depois de confirmar, Hoje, detalhe e registro usam o passado |
| UX-93 | Nenhum texto da coluna "Era", na seção 1, aparece no app, nem para o leitor de tela |
| UX-94 | Se não salvar, a folha continua aberta com a frase no presente |
| UX-95 | Com a última mudança desfeita, o Plano mostra a frase dela e, embaixo, só "Desfeita {quando}". Vale também para ajuste do app |
| UX-96 | Semana que perdeu o longão mostra só o volume, sem vírgula sobrando, na lista e no que o leitor de tela diz da faixa |
| UX-97 | No caso da P-503 (375 × 667, aviso de volta), marcar mostra nome e "Feito" inteiros depois que a linha enche, e a tela não sobe além do nome |
| UX-98 | Com o "Feito" já à vista, a posição da tela antes e depois de marcar é a mesma, a não ser pela altura do aviso que saiu |
| UX-99 | Rolar com o dedo ou desmarcar enquanto a linha enche cancela o movimento |
| UX-100 | Desmarcar e responder a segunda atividade ou um treino sem resposta não rolam a tela |

## Validar no iPhone

- Marcar com a tela rolada: a subida parece resposta ao toque, e não um pulo?
- O mesmo com "Reduzir Movimento" ligado e com o VoiceOver.

## Depois desta entrega

- **P-600, baixa:** outras rolagens automáticas (alto do Hoje e do detalhe, folhas e setup) não consultam o movimento reduzido. Está em [`pendencias.md`](pendencias.md).

## Para as próximas etapas

- **Design:** revisar o ADR 0274 com a lista da seção 4, o respiro acima do nome quando a tela para nele e a duração do movimento.
- **Desenvolvedor:**
  - o título da prévia deixa de sair da frase do registro: são duas frases por tipo de mudança;
  - a frase falada das linhas de "Mudar o plano" existe em dois lugares, `linhaFalada` e `LinhaDeMudanca`. Mudar os dois;
  - a galeria também tem "Antes era 11 abr.".
- **QA:** mudam por decisão os testes que esperam os textos da coluna "Era" e o título da prévia igual à frase do registro.

VEREDITO: aprovado
