# ADR 0271: Leitura enxuta no começo da sessão

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** gestão do projeto
- **Complementa:** [ADR 0268](0268-board-no-trello.md) (o board é a fonte da verdade)

## Contexto

Em 24/12/2026, responder "próximo passo" levou a sessão a cerca de 150 mil tokens. Perto de metade era conversa e leitura: o board inteiro, com a descrição de todos os cards concluídos, os detalhes de pendências já fechadas e ADRs inteiros. A resposta só usou o que estava aberto. O board, as pendências e os ADRs crescem a cada entrega, então esse custo também cresceria.

## Decisão

Para dizer onde o projeto está ou qual é o próximo passo, o Claude lê só:

1. **Git:** `git fetch`, a diferença para a `origin/main` e os PRs abertos.
2. **Trello:** as listas "Em andamento", "Revisão" e "Backlog", uma por vez. A lista "Concluído" e o board inteiro, só se a pergunta for sobre o que já foi entregue.
3. **Pendências:** só as linhas abertas, pelo comando que está no `CLAUDE.md`. O detalhe de uma pendência, só quando ela for a tarefa.

ADR, parecer e índice de decisões se leem quando a tarefa pedir, achando o arquivo pela busca. O que o trabalho precisa continua sendo lido por inteiro: a regra vale para o levantamento, não para a entrega.

Descartado: **arquivar os cards concluídos**, que esconde do usuário o que já foi entregue; e **um arquivo de situação atual**, que seria uma segunda fonte da verdade ao lado do board.

## Consequências

- O custo do levantamento acompanha o que está aberto, e não o histórico.
- O filtro das pendências lê o começo da coluna "Estado". Pendência encerrada precisa começar com "fechada", "corrigida" ou "resolvida", e a fechada só em parte precisa dizer "continua aberta".
- Conectores e ferramentas que vêm carregados na sessão ficam de fora: quem os liga e desliga é o usuário.
