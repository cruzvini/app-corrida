# ADR 0237: Treino sem resposta fica pendente, e a semana vira ao abrir o app

- **Status:** Aceita
- **Data:** 2026-12-22
- **Revisa:** [ADR 0044](0044-detalhamento-semanal-na-rotina-das-22h.md) (gatilho) e [ADR 0213](0213-strava-opcional-com-agora-nao.md) (ajuste em modo manual)
- **Complementa:** [ADR 0049](0049-falha-de-sincronizacao-suspende-nao-feito.md) e [ADR 0107](0107-ajustes-do-strava-so-pelo-motor-de-regras.md)

## Contexto

Sem backend, não há rotina das 22h para marcar o não feito nem para detalhar a semana. Em modo manual, o ADR 0213 suspende o não feito automático, mas também deixa o plano seguir como se tudo tivesse sido feito, o que é arriscado para quem parou e voltou.

## Decisão

- Treino que passou do dia sem marcação fica **pendente**. Nunca vira "não feito" sozinho.
- O Hoje oferece resolver os pendentes dos últimos 7 dias. Depois disso, eles contam como não feitos **só nos cálculos**.
- A semana vira na **primeira abertura do app** na semana nova: a próxima ganha detalhe e vale uma regra de proteção, em que o longão não passa em mais de 10% (ou 0,5 km) a maior corrida feita nos últimos 28 dias. Se isso mudar o plano, a pessoa vê o antes e o depois e pode desfazer.
- Volta depois de 7, 14 ou 28 dias parado é gradual (RN-40 de [`1-produto.md`](../entregas/001-meu-plano-no-celular/1-produto.md)).

## Consequências

- Uma regra só cobre longão perdido, semana aliviada e pausa longa.
- Quem treina e não marca pode ver o plano baixar depois de 7 dias. O pedido de resposta aparece antes, e dá para desfazer.
- Com o backend, a rotina das 22h volta a valer, e a regra de proteção continua.
