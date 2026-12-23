# ADR 0258: Outras semanas na faixa do Hoje, do primeiro plano ao objetivo

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos
- **Revisa:** [ADR 0065](0065-faixa-de-7-dias-centrada-no-hoje.md) (a faixa deixa de ser fixa)
- **Complementa:** [ADR 0023](0023-plano-inteiro-com-detalhe-progressivo.md)

## Contexto

O usuário quer andar para o lado no Hoje e ver outras semanas. Só a semana atual e a próxima têm treinos por dia; das outras, o plano sabe o volume e o longão.

## Decisão

- O Hoje abre como antes: o dia atual, 3 antes e 3 depois.
- **Para trás**, até o primeiro dia do primeiro plano guardado. **Para a frente**, até a última semana do plano ou, sem objetivo, as próximas 4.
- Semana sem dias detalhados mostra o que se sabe **dela** e o dia do objetivo. Nenhum dia aparece como descanso, porque o app ainda não sabe.
- Só a faixa anda: o treino de hoje não muda. Tocar num dia com treino abre o detalhe.

Descartado: parar na semana que vem, que faria o "futuro" acabar em um gesto; e detalhar mais semanas, que o plano refaria a cada virada.

## Consequências

- A faixa e a aba Plano mostram parte da mesma informação: a faixa serve para olhar perto, e o Plano, para ver fases e o todo.
- UX escolhe o gesto, a forma de voltar a hoje e a alternativa para quem usa leitor de tela.
