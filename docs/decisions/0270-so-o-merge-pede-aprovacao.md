# ADR 0270: Só o merge pede a aprovação do usuário

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** gestão do projeto
- **Complementa:** [ADR 0230](0230-esteira-de-sete-agentes.md) (o que é reservado ao usuário) e [ADR 0268](0268-board-no-trello.md) (ciclo do card)

## Contexto

O `CLAUDE.md` pedia confirmação antes de qualquer push ou PR. Na entrega 004, isso parou o trabalho já pronto e deixou dúvida se a tarefa tinha terminado. Push de branch e PR não mudam a `main` e podem ser desfeitos. O que muda o app é o merge.

## Decisão

- **Todo merge pede a aprovação do usuário**, uma vez para cada PR, com a CI verde.
- **Push de branch, abrir ou atualizar PR e mover card no Trello não pedem confirmação.** O Claude faz e conta o que fez.
- Nada vai direto para a `main`.
- Continua com o usuário o que o ADR 0230 já reserva a ele: gasto de dinheiro, dado pessoal saindo do aparelho, ação irreversível (apagar dado, reescrever histórico enviado) e mudança no foco do app.

## Consequências

- A entrega chega ao usuário já com o PR aberto e a CI rodada, e a única pergunta é o merge.
- O repositório é público, e o push publica. A conferência de segredo e de dado pessoal acontece **antes** do push, na etapa de Segurança, e não depois dele.
