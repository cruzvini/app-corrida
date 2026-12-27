# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-500 | 1 | UX | Produto | Baixa | Outra atividade de nome largo não cumpre à risca a RN-107 (letra grande) nem a CA-140 ("Não feito") | Aberta |
| P-501 | 1 | Design | UX | Baixa | "Ioga ou pilates" e "Esporte com bola" não cumprem a UX-83: "Feito" não fica ao lado da primeira linha do nome | Aberta |
| P-502 | 1 | Desenvolvedor | Design | Baixa | "Corrida e caminhada" com "Não feito" e letra pouco abaixo de 130% não cabe em nenhum dos lugares 1 a 3, e a linha do treino desce cerca de 40 | Aberta |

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

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
