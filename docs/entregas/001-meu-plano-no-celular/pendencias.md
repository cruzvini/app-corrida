# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-01 | 1 | ux | produto | baixa | RN-48, RN-49, CA-30 e CA-31 falam das abas Piu e Notificações, que saem até a função existir (ADR 0238) | aberta |
| P-02 | 1 | ux | produto | baixa | RN-46 não diz o que vale quando o plano ainda não começou | aberta |
| P-03 | 1 | ux | produto | baixa | RN-40 não diz de onde contar quando não há nenhuma corrida marcada como feita | aberta |
| P-04 | 1 | ux | produto | baixa | Não há como voltar atrás de um "Não vou fazer" depois que outra mudança aconteceu | aberta |
| P-05 | 1 | ux | produto | baixa | "Uma atividade a menos" (RK-4 e RK-6) não diz qual, e RN-33 pede alternativa aplicável direto | aberta |
| P-06 | 1 | design | design | baixa | O design system Live Run (artifact) e `docs/telas/index.html` mostram a identidade anterior aos ADRs 0242 a 0244 | aberta |

## Detalhes

Nenhuma impede as próximas etapas: a "leitura adotada" é o que o Desenvolvedor constrói e o QA confere nesta rodada.

### P-01: abas Piu e Notificações nas regras

- Regra: RN-48, RN-49, CA-30, CA-31 e o "Fora do pedido" de `pedido.md`, que supõem as duas abas.
- Problema: a barra passa a ter três abas (ADR 0238).
- Leitura adotada:
  - RN-48 e CA-30: não há aba nem texto do Piu. O que a RN protege continua valendo: nenhum campo de mensagem, nenhuma resposta simulada e as mudanças de plano a um toque, no Hoje, no detalhe e no Plano.
  - RN-49 e CA-31: valem inteiras na tela "Mudanças no plano", aberta pela aba Plano.
- Se o usuário quiser as cinco abas já nesta entrega, reverter o ADR 0238 e construir as duas telas pelas RN-48 e RN-49. Nenhuma outra tela muda.

### P-02: mudar o plano antes de ele começar

- Regra: RN-46 ("vale de hoje").
- Problema: com o início marcado para segunda, mudar a idade na sexta faria o plano começar na sexta.
- Leitura adotada: antes do início, "Mudar o plano" mostra também a data de início, preenchida, e o plano novo parte dela.

### P-03: volta depois de parar, sem nenhuma corrida marcada

- Regra: RN-40 ("dias desde a última corrida feita").
- Problema: quem nunca marcou nada não tem última corrida feita.
- Leitura adotada: conta a partir do dia de início do plano. Pendente não conta como feita aqui, senão o CA-19 não passaria. Responder "Fiz" refaz a conta na hora.

### P-04: voltar atrás de "Não vou fazer"

- Regra: RN-43 e RN-47.
- Problema: a RN-47 desfaz só a mudança mais recente. Um leve de sexta tirado na segunda fica sem volta se a pessoa mexer em outro treino na terça.
- Leitura adotada: treino não feito de hoje ou futuro tem "Voltar para o plano" quando tirá-lo não mudou nenhum outro treino (leve, corrida e caminhada, outra atividade, ou puxado só tirado). Se mudou outros, só pelo "Desfazer".

### P-05: qual atividade tirar

- Regra: RN-32 (RK-4 e RK-6) e RN-33.
- Leitura adotada: o botão tira 1 da atividade com mais vezes na semana (RK-6: só entre as que contam como perna); no empate, a última da lista da RN-06. Se só há corridas, tira 1 corrida. Para 6 ou 7 corridas em Começando do zero ou Iniciante, o botão leva direto a 5, que é onde o aviso deixa de valer.

### P-06: design system e telas antigas

- Origem: os ADRs 0143 e 0148 pedem que o design system e as telas acompanhem cada decisão visual.
- Problema: cor, letra, forma e componentes mudaram, e os dois ainda mostram o que havia antes.
- Leitura adotada: nesta entrega, a referência é `prototipo.html` com `3-design.md`. Atualizar os dois só depois que o usuário validar o visual no aparelho, para não refazer duas vezes.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
