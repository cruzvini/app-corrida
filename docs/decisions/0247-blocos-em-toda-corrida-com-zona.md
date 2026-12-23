# ADR 0247: Blocos em toda corrida, com cinco esforços e zona cardíaca

- **Status:** Aceita
- **Data:** 2026-12-23
- **Revisa:** [ADR 0024](0024-treinos-estruturados-por-blocos.md) (leve com bloco único) e [ADR 0216](0216-treino-sem-meta-de-pace.md) (três intensidades, sem zona)
- **Complementa:** [ADR 0235](0235-regras-de-geracao-do-plano.md), [ADR 0245](0245-motor-com-estado-serializavel-e-previa.md) e [ADR 0246](0246-recuperacao-e-volta-dos-longoes.md)

## Contexto

Ao abrir a prévia da entrega 001, o usuário viu um leve de 2 km com um bloco só e perguntou onde estavam os blocos. Pela regra, o leve e o longão tinham bloco único, e só eles existem nas duas primeiras semanas. Ele pediu também a zona cardíaca, que o ADR 0216 deixou fora do MVP. O alerta de zona do Apple Watch usa as zonas do relógio da própria pessoa, então mostrar a zona não exige nenhum dado novo.

## Decisão

- **Leve e longão ganham aquecimento e desaquecimento**, tirados da própria distância. Abaixo de 3 km, só aquecimento. Bloco único fica só no dia do objetivo.
- **Cinco esforços em palavras, um para cada zona:** bem leve (1 a 2), leve (2), moderado (3), forte (4) e muito forte (5). O limiar passa de "moderado" para "forte", como o fim do progressivo, que já tinha o mesmo pace.
- **A palavra manda** quando discorda da zona ou do pace. O app não mostra bpm nem pede frequência cardíaca.
- **Treino forte continua só da 3ª semana em diante.** Depois de um objetivo acima de 10 km, as duas semanas contam de quando os longões voltam (P-140 da entrega 001).
- **Plano já salvo** ganha os blocos novos nas corridas de hoje em diante, sem contar como mudança. Treino feito e dia passado não mudam.

Os números estão nas RN-60 a RN-65 e na RN-69 de [`1-produto.md`](../entregas/002-blocos-workout-e-cores/1-produto.md).

Descartado: somar o aquecimento à distância, que aumentaria o volume sem passar pelos limites do ADR 0235; e calcular bpm pela idade, que é impreciso e brigaria com as zonas do relógio.

## Consequências

- Toda corrida tem o que seguir desde o primeiro dia, e a distância e a progressão não mudam.
- O formato dos blocos salvos muda, e o plano antigo precisa ser atualizado ao abrir.
- A duração estimada sobe de 1 a 2 min, porque o aquecimento é mais lento.
- A zona é uma referência aproximada, principalmente para quem está começando.
