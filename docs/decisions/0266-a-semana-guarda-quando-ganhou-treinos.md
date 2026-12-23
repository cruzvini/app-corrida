# ADR 0266: A semana guarda o dia em que ganhou treinos

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento (motor de regras)
- **Complementa:** [ADR 0245](0245-motor-com-estado-serializavel-e-previa.md) (estado versionado)

## Contexto

O app detalha a semana ao abrir. Quem volta numa sexta ganha treinos de sexta em diante, e segunda a quinta ficavam vazias, iguais a descanso (P-344 da entrega 003). O estado não dizia por que o dia está vazio.

## Decisão

- **`Semana.detalhadaEm`**, opcional: o dia em que a semana ganhou treinos, só quando ela já tinha começado. Os dias sem treino antes dele passaram com o app fechado.
- Refazer a semana não muda o dia. Ela o leva para os planos anteriores e para o desfazer.
- **Sem o campo, nada muda:** o dia vazio continua descanso, porque não dá para saber. Por isso a versão do estado segue a 3, sem migração.
- Um provedor de plano não preenche o campo: a leitura da proposta o ignora.

Descartado: **guardar cada dia em que o app foi aberto**, que coleta mais do que a regra usa; e **deduzir do primeiro treino da semana**, que confunde com um descanso de verdade.

## Consequências

- A consulta `passouComOAppFechado` responde para a faixa e para o Plano, e as duas dizem o mesmo.
- Uma versão antiga do app abre o estado novo e descarta o campo.
