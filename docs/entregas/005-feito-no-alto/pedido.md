# Entrega 005: "Feito" no alto do treino, sem barra extra

- **Data:** 2026-12-27
- **Card:** https://trello.com/c/T4Yg6c9S
- **Origem:** o usuário viu o Hoje com o treino feito no iPhone (Expo Go)
- **Branch:** `claude/gallant-lamport-eekgi4`, a partir da `main`

## O que o usuário pediu (literal)

> Quando aparece o feito, acaba criando mais uma barra para poder mostrar esse status, pensei em deixar esse status no canto superior direito, faça essa e outras sugestões

### O que a captura mostra

O Hoje com um treino feito, no tema claro. De cima para baixo, no topo grafite: a data à esquerda e a semana à direita; o nome do treino com a seta; a medida em destaque; a linha cheia, branca com a área vermelha, de borda a borda; e, embaixo dela, uma faixa grafite só com o disco verde e "Feito". O chão claro começa depois dessa faixa.

## Decisões já tomadas pelo usuário

- **A faixa de "Feito" embaixo da linha sai.** Nada entra no lugar dela: a linha cheia volta a ser o fim do topo.
- **O status vai para o canto superior direito** do topo.
- **UX e Design não reabrem essas duas escolhas.** Se algo nelas for inviável, a pergunta vai para o usuário.

## O que cabe aos agentes decidir

- **O encaixe com "Semana 1"**, que já ocupa o canto superior direito: qual fica onde, em qual linha e com que peso. O rótulo pode ser longo ("Semana 3 de 10, fase de base", "Faltam 3 dias"), e a data também.
- **As "outras sugestões":** UX e Design propõem melhorias para o treino feito no Hoje. Entra nesta entrega a que for pequena, reversível, restrita a este estado da tela (e ao mesmo componente no detalhe) e não mudar regra de negócio. As outras viram lista curta em `2-ux.md` e `3-design.md`, na seção "Sugestões para depois", para o usuário escolher.

## O que conferir

- Os outros lugares que usam o mesmo componente: o detalhe do treino, a outra atividade (ADR 0265) e o dia do objetivo.
- O "Não feito", que hoje aparece no chão: dizer se fica como está ou acompanha, para os dois não ficarem em lugares sem lógica entre si.
- A sequência de marcar (a linha enche, depois o sinal entra) com o sinal longe da linha, e a tela que não pode pular.
- Aviso no topo com o treino feito (confirmação, recado e volta depois de pausa).
- Claro e escuro, 375 × 667 e 390 × 844, letra grande do sistema, movimento reduzido e leitor de tela.
- Verde nunca sobre `cor` nem sobre `superficieNoTopo`, e nunca em letra (ADR 0264).

## Onde está no código

`apps/mobile/src/componentes/CampoDeFeito.tsx` (`TreinoNoTopo` e `CampoDeFeito`), `apps/mobile/src/telas/hoje/`, `apps/mobile/src/telas/detalhe/`, `apps/mobile/src/tema/medidas.ts`, a galeria e os testes do Hoje, do detalhe e da linha.

## Fora do pedido

- A faixa de dias (entrega 004), a folha "Como foi?" e as regras de marcar e desmarcar.
- E2E (#20), backend (#4) e as pendências abertas das entregas anteriores.

## Ambiente

- Container Linux na nuvem, Node 24. Chromium e Playwright já instalados: não instalar de novo. Para ver a tela, `npm run exportar:web -w @app-corrida/mobile`.
- **ADRs:** os números 0272 e 0273 estão em PRs abertos (#50 e #51). Esta entrega usa do **0274** em diante.
- **Pendências:** esta entrega usa do **P-500** em diante.
- Uma só execução do Jest por vez. Durante o trabalho, só os arquivos de teste afetados.
