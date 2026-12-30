# ADR 0246: Recuperação depois do objetivo e volta dos longões pelo teto do nível

- **Status:** Aceita (revisada pelo ADR 0275)
- **Data:** 2026-12-23
- **Complementa:** [ADR 0235](0235-regras-de-geracao-do-plano.md) e [ADR 0237](0237-pendente-e-virada-da-semana.md)

## Contexto

O plano que vem depois de um objetivo partia da maior corrida dos últimos 28 dias, e a própria prova entrava na conta: 42 km no domingo seguinte à maratona (P-70). Corrigido isso, a corrida longa feita sete semanas antes ainda sustentava um longão de 32 km logo depois de três semanas leves (P-130). Os ADRs 0235 e 0237 não tratam do que vem depois do objetivo.

Registro feito no fechamento da entrega 001. A decisão é de Produto, nas rodadas 2 e 3.

## Decisão

- O treino do objetivo **não conta como corrida mais longa** em nenhuma regra.
- O plano novo começa por semanas de **recuperação**, só com leves de até 5 km: 1 semana depois de um objetivo até 10 km, 2 até 30 km e 3 acima.
- O número informado no setup nunca passa do **teto do nível** (6, 12 ou 18 km). Só corrida marcada no app levanta esse teto, até o pico do objetivo novo.
- Depois de um objetivo, só levanta o teto a corrida que **ainda estiver nos 28 dias quando os longões voltarem**.

Descartado: partir da maior corrida da recuperação (o Intermediário levaria cerca de 8 meses até a próxima maratona) e partir de 70%, como na volta de uma pausa (o Iniciante ainda voltaria com 18 km). O detalhe está nas RN-15 e RN-41 e no Plano C de [`1-produto.md`](../entregas/001-meu-plano-no-celular/1-produto.md).

## Consequências

- Depois da maratona, o longão volta em 6, 12 ou 18 km, e a próxima maratona sugerida fica mais longe: 33, 21 ou 16 semanas.
- A recuperação não tem dias sem correr nem olha como a pessoa se sente. Fica para depois.
- As duas semanas sem treino forte do começo do plano passam dentro da recuperação. Por isso, depois de um objetivo acima de 10 km, o Avançado volta com dois treinos fortes de uma vez (P-140), a rever na próxima entrega.
