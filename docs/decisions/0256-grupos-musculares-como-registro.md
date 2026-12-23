# ADR 0256: Grupos musculares como registro, sem efeito no plano

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos
- **Complementa:** [ADR 0014](0014-musculacao-como-carga-no-plano.md) e [ADR 0137](0137-outras-atividades-como-registro-de-carga.md)

## Contexto

O usuário quer dizer o que fez na musculação ("costas, peito, posterior"). O plano só prevê superiores ou inferiores, e o critério 4.5 já deixava corrigir a divisão.

## Decisão

- Musculação **feita** aceita um ou mais de dez grupos: peito, costas, ombros, bíceps, tríceps, abdômen, quadríceps, posterior, glúteos e panturrilha.
- Opcional, nada vem marcado, editável sempre. Os dez valem para superiores e inferiores, porque o que foi feito pode não ser o previsto.
- **Não muda o plano.** Quem distribui a carga é o previsto.
- Ao desmarcar, os grupos somem e voltam se o treino for marcado de novo.

Descartado: grupos em natação, funcional e outras, que ficam com o comentário; e séries, cargas e exercícios, que o ADR 0014 deixa fora.

## Consequências

- Quem faz perna no lugar de superiores na véspera de um treino forte não recebe aviso. Pode mudar o treino à mão, e o aviso é uma ideia para depois.
- A correção do critério 4.5 passa a ser pelos grupos: o nome previsto não muda.
