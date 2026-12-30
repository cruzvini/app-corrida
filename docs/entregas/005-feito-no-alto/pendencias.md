# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-500 | 1 | UX | Produto | Baixa | Outra atividade de nome largo não cumpre à risca a RN-107 (letra grande) nem a CA-140 ("Não feito") | fechada na entrega [006](../006-pendencias-do-app/4-desenvolvimento.md): aceita como exceção (RN-119) |
| P-501 | 1 | Design | UX | Baixa | "Ioga ou pilates" e "Esporte com bola" não cumprem a UX-83: "Feito" não fica ao lado da primeira linha do nome | fechada na entrega [006](../006-pendencias-do-app/4-desenvolvimento.md): vale a última linha do nome (RN-119, UX-83 corrigida) |
| P-502 | 1 | Desenvolvedor | Design | Baixa | "Corrida e caminhada" com "Não feito" e letra pouco abaixo de 130% não cabe em nenhum dos lugares 1 a 3, e a linha do treino desce cerca de 40 | corrigida na entrega [006](../006-pendencias-do-app/4-desenvolvimento.md): folga de 8 ao lado do número, e linha própria como último recurso (RN-119, ADR 0278) |
| P-503 | 1 | QA | UX | Baixa | No Hoje, quem rola para achar "Marcar como feito" pode não ver o "Feito" entrar: ele fica acima da tela | corrigida na entrega [006](../006-pendencias-do-app/4-desenvolvimento.md): a tela rola até a resposta (RN-120, ADR 0277) |
| P-504 | 1 | Segurança | Quem conduz (`pedido.md`), UX (`2-ux.md`) e Design (imagens) | Baixa | Os docs e as imagens levam para o repositório público o treino que o usuário marcou no próprio iPhone. **Corrigir antes do primeiro push** | Corrigida antes do primeiro push |

## Detalhes

### P-500: outra atividade de nome largo, no Hoje

- **Caminho:** dia só com "Superiores", em 375. O nome ocupa quase a linha toda, e sobram cerca de 68 pt (estimativa pelo código, a confirmar por Design).
- **Dois efeitos:**
  1. Com letra padrão, "Feito" cabe ao lado do nome, mas "Não feito" não: ele desce para a linha de "Hoje não tem corrida." A CA-140 pede o mesmo lugar para os dois.
  2. Com letra grande, pode não haver espaço livre em nenhuma linha. "Feito" ganha uma linha própria, e o desenho desce ao marcar. A RN-107 pede que nada se mova.
- **Por que não dá para cumprir tudo:** reservar o espaço no previsto quebraria a CA-144, e reduzir o nome também.
- **O que vale nesta entrega (`2-ux.md`, seção 1):** a lista de lugares. No efeito 2, a linha abre no toque, antes de a linha encher, para o desenho não pular depois.
- **Sugestão para Produto:** aceitar os dois como exceção da RN-107 e da CA-140.
- **Medido por Design no app (rodada 1):** em 375, sobram 83 ao lado de "Superiores"; "Feito" usa 71, e "Não feito", 110.
  1. "Não feito" desce em "Superiores", "Inferiores" e "Funcional", em 375. Em 390, só em "Superiores".
  2. A linha própria começa perto de 140% de letra e desce o desenho em 49. "Esporte com bola" não precisa dela. As corridas não se movem em nenhum tamanho de letra.

### P-501: o lugar 1 em nomes de várias palavras, no Hoje

- **Caminho:** dia só com "Ioga ou pilates" ou "Esporte com bola", letra padrão.
- **Obtido, medido no app:**
  - "Ioga ou pilates" ocupa a linha inteira em 375 e em 390, e "Feito" fica ao lado de "Hoje não tem corrida.";
  - "Esporte com bola" quebra em duas linhas. Em 375, "Feito" cabe ao lado de "Esporte com" com 8 de folga, menos que um espaço da letra, e lê-se "Esporte com feito".
- **Esperado (UX-83):** "Feito" ao lado da primeira linha do nome, em toda outra atividade.
- **O que vale nesta entrega (`3-design.md`, seção 2):** o lugar 1 é ao lado da **última** linha do nome, a que tem a seta. "Ioga ou pilates" usa o lugar 2.
- **Sugestão para UX:** trocar "primeira linha" por "última linha" na lista e na UX-83, com "Ioga ou pilates" como exceção.

### P-502: "Corrida e caminhada" não feita, com letra pouco abaixo de 130%

- **Caminho:** Hoje, "Corrida e caminhada" com duração de dois dígitos, "Não vou fazer". Medido na web em 390 a 124% e em 375 a 118%.
- **Obtido:** a duração estimada fica ao lado do número, então não há espaço embaixo dele (lugar 3). "Não feito" não cabe ao lado do nome nem do número: em 390, faltam cerca de 2. O app abre uma linha própria, e a linha do treino desce 41 (390) ou 39 (375). Nada é cortado nem sobreposto.
- **Esperado:** o `3-design.md` diz que a linha não sai do lugar em nenhuma corrida, de 100 a 200%, e que o lugar 4 é só de outra atividade.
- **Fora disso:** "Feito" não tem o problema. A 100, 112, 130 e 200%, "Não feito" cabe sem mover nada.
- **O que vale nesta entrega:** o lugar 4 serve de último recurso também para a corrida.
- **Sugestão para Design:** aceitar como exceção, ou diminuir a folga de 12 depois do número, o que resolve só em 390.
- **Medido pelo QA (rodada 1), de 2 em 2%:** 112 a 114% em 360, 116 a 120% em 375, 124 a 128% em 390, 126 a 128% em 393 e nunca em 402 ou 430. Dos tamanhos de letra do iPhone, só 123,5% em 390 cai no caso.

### P-503: "Feito" entra fora da vista, no Hoje

- **Passos:** Hoje em 375 × 667, letra padrão, corrida e caminhada na volta de uma pausa de 14 dias. O aviso ocupa o alto, e é preciso rolar cerca de 110 para tocar em "Marcar como feito". Tocar.
- **Obtido:** o aviso sai, a tela continua rolada, e o nome do treino com o "Feito" fica acima dela. A pessoa vê a linha cheia, "Na semana: …" e "Desmarcar", mas não o "Feito".
- **Antes desta entrega:** no mesmo caminho, a faixa "Feito" ficava à vista, embaixo da linha.
- **Onde acontece:** 15 treinos, com a altura útil do iPhone (647 em 375 e 763 em 390).

| Largura | Letra | Treinos em que o "Feito" fica fora da vista |
|---|---|---|
| 375 | 100% | 1, com aviso de volta |
| 375 | 111,8 e 123,5% | 2, com aviso de volta |
| 375 | 135,3% | 6. Três sem aviso: progressivo, limiar e intervalado |
| 390 | 100 e 123,5% | nenhum |
| 390 | 111,8 e 135,3% | 1 e 2, com aviso de volta |

- **Esperado:** nenhuma regra ou critério trata disso. A `2-ux.md` (seção 2) resolveu o mesmo problema no detalhe, com a barra que não rola, e não falou do Hoje.
- **Por que é baixa:** o treino fica marcado, e a linha cheia, "Desmarcar", a vibração e o leitor de tela confirmam.
- **Sugestão para UX:** aceitar, ou levar o Hoje ao alto quando a linha acaba de encher e o nome está fora da vista, como já acontece depois de uma mudança.

### P-504: o treino real do usuário nos docs e nas imagens

- **Onde:**
  1. `pedido.md`, "O que a captura mostra": transcreve a tela do iPhone, com data, semana, treino, duração e resposta (commit `c330f0f`);
  2. `2-ux.md`, seção 1: a tabela das linhas do Hoje usa a mesma data e a mesma duração (`24128f8`);
  3. `antes-e-depois.png`, nas quatro telas, e `outros-casos.png`, em "Não feito" e "Tema escuro" (`a8d81fd`). O plano por trás é inventado, mas a data e o treino coincidem com os da captura.
- **Como alcançar:** abrir o repositório, que é público e está ligado à conta do usuário. O `pedido.md` diz que a tela é do iPhone dele. Lê-se que treino uma pessoa identificável fez e em que dia.
- **Esperado:** requisito permanente 9, nenhum dado pessoal real em doc ou captura.
- **Por que é baixa:** é um treino só, sem nome, local, idade, peso ou lesão. Pode até ser um plano de teste, o que só o usuário sabe.
- **Por que antes do push:** depois de publicado, não há como garantir que saiu.
- **Correção proposta:**
  1. No `pedido.md`, descrever a tela sem valores: "a data à esquerda e a semana à direita; o nome do treino com a seta; a duração em destaque; a linha cheia...".
  2. Na `2-ux.md`, usar uma data inventada, como as de 2027 dos testes.
  3. Gerar as duas imagens de novo com um plano em 2027.
  4. Levar as correções para dentro dos três commits. Um commit novo por cima não basta, porque o push publica todos. A branch ainda não foi enviada, então nenhum histórico publicado é reescrito.
- **Como conferir:** `git log -p origin/main..HEAD` sem a data da captura nos textos, as imagens abertas e os PNG antigos fora do histórico da branch.
- **Correção (rodada 1, quem conduz e Design):** pedido descrito sem valores, `2-ux.md` com data e duração inventadas, a P-502 sem a duração e as duas imagens refeitas com o app real e um plano de 2027. Tudo dentro dos commits que já existiam, com os hashes acima já atualizados. Conferido em `git log -p origin/main..HEAD` e nas imagens abertas.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
