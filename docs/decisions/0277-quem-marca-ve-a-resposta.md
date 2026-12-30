# ADR 0277: No Hoje, quem responde com a tela rolada vê a resposta

- **Status:** Aceita
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (experiência)
- **Complementa:** [ADR 0242](0242-a-linha-do-treino.md) (a linha que enche) e [ADR 0274](0274-situacao-no-alto-do-treino.md) (o lugar do "Feito")

## Contexto

Com o "Feito" no alto do treino, quem rola o Hoje para achar "Marcar como feito" pode não ver a resposta entrar (P-503 da entrega 005). Acontece em telas pequenas, com aviso ou letra grande. No detalhe não acontece, porque a barra do alto não rola.

## Decisão

- Se "Feito" ou "Não feito" do treino do topo entra fora da vista, a tela rola **só o necessário** para mostrar o nome do treino e a situação.
- Se já está à vista, ou ao desmarcar, a tela não se mexe.
- **"Não vou fazer" é exceção:** passa sempre por uma folha e deixa no alto uma confirmação com "Desfazer". A tela vai ao alto e, se "Não feito" não couber, desce só o que falta. Se os dois não couberem juntos, fica a confirmação (P-601 da entrega 006).
- No "Feito", ela rola **depois** que a linha enche. Se a pessoa rolar ou desmarcar antes, não rola.
- Com movimento reduzido, muda de posição sem percurso.

Descartado: **ir ao alto da tela**, que tira da vista a linha cheia sem necessidade; **prender o nome do treino no alto**, que ocupa espaço todo dia por um caso raro; e **repetir "Feito" embaixo da linha**, que o usuário pediu para tirar.

## Consequências

- O Hoje precisa saber onde o nome está e o que está à vista, depois de a tela se rearrumar.
- A segunda atividade do dia e os treinos sem resposta não movem a tela: a resposta aparece na própria linha.
