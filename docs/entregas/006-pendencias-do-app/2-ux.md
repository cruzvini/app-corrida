# 2. UX: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (experiência)
- **Base:** `2-ux.md` das entregas [001](../001-meu-plano-no-celular/2-ux.md) a [005](../005-feito-no-alto/2-ux.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md).

**Como ler:** texto entre aspas é o texto exato da interface, e o que está entre `{}` varia. Conferi pelo código e não abri o app.

## Rodada 2

1. **Longão menor na volta (RN-122):** o aviso diz que falta um longão marcado, sem citar os 5 nem os 11 km.
2. **"Mudar o plano":** a linha passa a dizer "plano a partir de 11 km", e a nota conta a maior corrida de verdade, 5 km.
3. **Aviso de salto do longão (RK-7):** a frase não muda. Muda a conta por trás dela.
4. **P-601:** a seção 4 agora descreve o que o app faz. Nada muda no código.
5. **Prévia de recomeçar (P-612):** a frase termina em "o primeiro longão é de 11 km.". A busca pelos textos achou mais um lugar, o "Antes" da mesma prévia.

A RN-123, a RN-124 e a P-603 não pedem texto novo: a nota do início, "… só com treinos leves", é verdadeira nos dias antes da volta, e a distância da leve trocada já aparece antes de confirmar. Não pesquisei de novo, porque são textos de uma regra só do app.

### Aviso e registro de longão menor

O texto novo vale quando **a maior corrida real não explica o limite**, ou seja, quando ele veio de uma leve contada sem o teto. Nos outros casos, vale o de hoje. Só a segunda frase muda: títulos e botões ficam.

| Longões que baixaram | Título | Texto |
|---|---|---|
| Um | "O longão de {domingo} ficou menor" | "Passou de {18} para {12} km. Você não marcou nenhum longão desse tamanho nas últimas 4 semanas, então ele volta por uma distância menor." |
| Dois | "Os longões de {hoje} e {domingo} ficaram menores" | "O de {hoje} passou de {18} para {12} km, e o de {domingo}, de {19,5} para {12} km. Você não marcou nenhum longão desse tamanho nas últimas 4 semanas, então eles voltam por distâncias menores." |
| Um, depois do motivo da pausa | "Semana para voltar aos poucos" | "Faz {7} dias desde a sua última corrida. Esta semana fica sem treino forte. O longão de {domingo} passou de {18} para {12} km. Você não marcou nenhum longão desse tamanho…" |

- **Por que "marcou":** é o que o app sabe. Quem correu e esqueceu de marcar entende o que houve. Vale para longão adiado, tirado ou "não feito".
- **Sem "um salto grande aumenta o risco de lesão":** ao lado de um longão de 12 km para quem correu 5, a frase daria a entender que 12 é seguro.
- **Prazo curto e treinos sem resposta** continuam somando as frases deles no fim.
- **Volta de 14 a 27 dias** não muda: "…e o longão, em {7,5} km" não cita a maior corrida.
- **Registro:** o mesmo texto, com a data. Registro antigo continua como foi escrito.

### Corrida mais longa, em "Mudar o plano"

Vale quando o número preenchido veio de uma leve contada sem o teto **e** é maior que a maior corrida marcada. Vale também no resumo de um plano novo e na linha "Sua corrida hoje" de "O que muda".

| Onde | Texto |
|---|---|
| Linha "Sua corrida hoje" | "{Avançado}, plano a partir de {11} km, {34} anos", no lugar de "corrida mais longa de {11} km" |
| Nota embaixo dela | "Sem contar o último objetivo, a maior que você marcou nas últimas 4 semanas foi de {5} km. As leves ficam menores depois dele, e o plano parte de {11} km, sem essa redução. Para partir de menos, corrija." |
| A mesma, com 14 a 27 dias sem correr | "Sem contar o último objetivo, a maior que você marcou nas últimas 4 semanas foi de {5} km. As leves ficam menores depois dele. O plano parte de {7,5} km: não conta essa redução, mas desconta os {15} dias sem correr. Se correu nesse tempo ou quer partir de menos, corrija." |
| Ajuda do campo, em "Como você corre hoje?" | a mesma nota, enquanto o campo tiver o número preenchido |

- **Era** "corrida mais longa de {11} km" (001). Diria que a pessoa correu 11 km, e a nota embaixo a desmentiria.
- **Corrigiu o número:** linha, nota e ajuda voltam às de hoje. Com 5, a nota é "É a maior que você marcou nas últimas 4 semanas…", que é verdade.
- **"Corri e não marquei"** abre o campo vazio, com a ajuda dela, como hoje.
- O rótulo do campo não muda: é a pergunta que a pessoa responde se corrigir.

### Prévia de recomeçar o plano (P-612)

Na mesma condição da seção acima: o número veio de uma leve sem o teto e passa da maior corrida marcada.

| Onde | Era | Passa a ser |
|---|---|---|
| Apoio, embaixo do título | "A contagem volta para a semana 1, mas você não volta do zero: o primeiro longão é de {11} km, a partir do que você já corre." | "A contagem volta para a semana 1, mas você não volta do zero: o primeiro longão é de {11} km." |
| "Antes" e "Depois" da linha "Sua corrida hoje", também no leitor de tela | "{Avançado}, corrida mais longa de {11} km, {34} anos" | "{Avançado}, plano a partir de {11} km, {34} anos" |

- **Sem explicar de novo:** a nota de "Sua corrida hoje", na tela anterior, já diz de onde vêm os 11 km.
- **Cada lado pela origem do próprio número:** quem corrige 11 para 5 lê "Antes: … plano a partir de 11 km" e "Depois: … corrida mais longa de 5 km", e o apoio volta ao texto de hoje.

**O que a busca conferiu**, em `textos`, `estado`, `telas` e motor (que não tem frase de tela sobre isso). Estes ficam como estão:

| Texto | Por que continua verdadeiro |
|---|---|
| "Sugerida: … para subir aos poucos a partir de {11} km" | fala do plano, e não do que a pessoa correu |
| "Voltar direto aos {30} km de antes…", "Correr {30} km uma vez não é o mesmo…" e "O primeiro longão é de {12} km…" | só aparecem se o número passa do teto do nível, de 12 ou 18 km. A leve sem o teto vai no máximo a 8 ou 11 |
| "Não muda: … a sua corrida hoje" | não cita distância |
| "Recomeçar do meu ponto de hoje" | só depois de 28 dias sem correr, quando nenhuma leve conta mais |
| Pontos de atenção de prazo, distância e meta | falam de semanas, nível e tempo |

### Aviso de salto do longão (RK-7)

- "O longão de {domingo} fica {13} km maior que qualquer corrida das 4 semanas antes dele." continua igual.
- Dentro do limite da RN-122, não aparece.
- **Desfazer o ajuste traz o aviso, e a diferença é sobre a corrida real:** 18 km contra 5 dão 13, e não os 6 que sobram do limite de 12. Corrida ainda prevista antes dele conta, como hoje, com a distância que tem.
- Com dois longões, cada um tem a sua frase, sob um título só, como hoje.

### "Não vou fazer" no treino do topo (P-601)

As duas tabelas da seção 4 e o ADR [0277](../../decisions/0277-quem-marca-ve-a-resposta.md) foram corrigidos no lugar. **Se a confirmação e "Não feito" não couberem juntos, fica a confirmação:** ela diz o que aconteceu e tem o "Desfazer". Isso orienta a P-608, que é do Design.

### Critérios novos para o QA

| # | Critério |
|---|---|
| UX-101 | No cenário da CA-162, o aviso e o registro usam o texto novo, com um e com dois longões, e não citam 5 nem 11 km como a maior corrida |
| UX-102 | Se a maior corrida real explica o limite, o aviso é o de antes, palavra por palavra |
| UX-103 | Na CA-165, a linha diz "plano a partir de 11 km", e a nota e a ajuda do campo dizem que a maior marcada foi de 5. Ao trocar 11 por 5, voltam os textos de hoje |
| UX-104 | Com 15 dias sem correr na volta, a nota da pausa nunca diz que o plano parte de mais do que a maior marcada sem explicar por quê |
| UX-105 | Depois de desfazer o ajuste de 18 para 12, o RK-7 diz 13 km. Sem desfazer, não aparece |
| UX-106 | Depois da CA-165, se um longão do plano novo baixar, o aviso não diz que a maior corrida foi de 11 km |
| UX-107 | "Não vou fazer" termina com a confirmação inteira à vista e, até 200%, com "Não feito" também |
| UX-108 | Na CA-165, a prévia diz "o primeiro longão é de 11 km." e não diz "a partir do que você já corre". Com 11 trocado por 5, ou fora da volta, a frase é a de antes, palavra por palavra |
| UX-109 | Na CA-165, "Antes" e "Depois" de "Sua corrida hoje" dizem "plano a partir de 11 km", na tela e no leitor de tela. Em nenhuma tela aparece "corrida mais longa de 11 km" |

### Para as próximas etapas da rodada 2

- **Design:** P-606 e P-608. Nenhum componente novo. Confira a nota mais longa embaixo do campo com letra grande.
- **Desenvolvedor:**
  - o motivo do longão menor precisa guardar qual texto usar, e registro salvo sem isso abre com o de hoje;
  - o número de que o plano parte também entra na conta da maior corrida, nas 4 primeiras semanas do plano. Se veio da RN-122, não pode sair num texto como corrida feita (UX-106);
  - `limiteRecusadoKm` hoje serve de base para a diferença do RK-7 (UX-105);
  - `efeitoNoPlano` (`edicao.ts`) monta o "Antes" com as respostas do plano atual e só troca a corrida mais longa. A origem do número precisa ir junto, senão o "Antes" diz "corrida mais longa de 11 km" (UX-109). O contrário também: a origem guardada num plano não vale para outro número;
  - `historico.maiorCorridaKm` continua sendo a corrida real, porque as notas a citam. A distância sem o teto fica em outro campo;
  - uma pergunta só, "este número veio da RN-122 e passa da maior marcada?", decide linha, nota, ajuda e prévia.
- **Depois desta entrega:** P-611, baixa. O RK-7 diz "qualquer corrida" e não conta o objetivo.

---

## Resultado

1. **Antes de confirmar, o app fala no presente:** "Leve 5 km vai de sexta para sábado". Além dos títulos da P-150, achei mais cinco textos que tratavam a mudança como feita. ADR [0276](../../decisions/0276-antes-de-confirmar-no-presente.md).
2. **Mudança desfeita:** embaixo da frase, no Plano, fica só "Desfeita hoje às 9:10".
3. **Quem marca rolando vê a resposta:** a tela sobe só o necessário para mostrar o nome do treino com o "Feito". ADR [0277](../../decisions/0277-quem-marca-ve-a-resposta.md).
4. **Longão que saiu da semana** some da linha, sem texto no lugar.
5. **Volta do volume:** nenhuma tela nova. Os textos da RN-122 estão na rodada 2.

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
| "Marcar como feito", com "Feito" inteiro à vista | a tela não se mexe |
| "Marcar como feito", com "Feito" fora da vista ou cortado | a tela rola **só o necessário** para mostrar o nome do treino e a situação, inteiros |
| "Não vou fazer", que sempre passa por uma folha ("Tirar este treino" ou "Seguir sem esse treino") | vai ao alto, onde estão a confirmação e o "Desfazer". Se "Não feito" não couber, desce só o que falta, com a confirmação inteira à vista (rodada 2, P-601) |
| Desmarcar, "Voltar para o plano" ou abrir o app com o treino feito | a tela não se mexe |
| Resposta em outra linha: segunda atividade do dia ou treino sem resposta | a tela não se mexe, porque a resposta já aparece na linha tocada |

**Por que "Marcar como feito" para no nome, e não no alto da tela:** a pessoa vê a resposta e continua vendo a linha cheia e, se couber, "Na semana: …". Data e "Semana 1" não respondem ao toque dela.

### Sequência

| Momento | "Marcar como feito" | "Não vou fazer", ao confirmar na folha |
|---|---|---|
| Toque | vibra, o leitor de tela diz "Feito", e a linha enche. **A tela fica parada** | a folha fecha, e o leitor de tela diz a confirmação: "Pronto. {Treino} de hoje saiu do plano." |
| Depois | a linha acaba de encher, o "Feito" entra, e a tela rola | a tela vai ao lugar enquanto a folha desce, com a confirmação, o "Desfazer" e "Não feito" |
| Movimento reduzido | a tela muda de posição sem percurso, quando o "Feito" entra | muda de posição sem percurso |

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
