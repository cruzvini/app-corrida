# ADR 0268: Board do projeto no Trello

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** gestão do projeto
- **Revisa:** [ADR 0175](0175-acompanhamento-no-board-com-painel.md) e [ADR 0176](0176-coluna-revisao-para-pr-aberto.md)

## Contexto

O ADR 0175 pôs a fonte da verdade no GitHub Project "App Corrida". Na prática, não funcionou: as entregas 001 a 003 foram concluídas e nunca apareceram no board. O usuário decidiu passar tudo para um projeto novo no Trello.

## Decisão

- A fonte da verdade do andamento é o board **"App corrida live run"**, no Trello: https://trello.com/b/CTSU0zLf (privado).
- As **quatro colunas e o ciclo do ADR 0176 continuam**, agora com cards: Backlog → Em andamento → Revisão (PR aberto) → Concluído (PR na `main`).
- **Toda entrega tem card e branch, e entra por PR com o link do card na descrição.** Issue nova no GitHub não é mais criada.
- As 22 issues viraram cards, com descrição, critérios, comentários e o número original no título (`#21`), porque os ADRs e os PRs citam esses números.
- As issues que ainda estão abertas (#3 a #7, #20 e #21) ficam como histórico e fecham junto com o card.
- Etiquetas: Épico, Setup do monorepo, Design, Entrega e Processo.

## Consequências

- O merge não move mais o card sozinho, como fazia o `Closes #n`. Quem abre o PR move para Revisão, e quem faz o merge ou o fechamento move para Concluído.
- O GitHub Project fica parado. Apagar ou não é decisão do usuário.
- O painel em artifact lê o GitHub Project (`scripts/painel/gerar-dados.mjs`) e deixa de refletir o andamento. Falta decidir se ele passa a ler o Trello ou se sai. Resolvido pelo [ADR 0272](0272-painel-le-o-trello.md).
