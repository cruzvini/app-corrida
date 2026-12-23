# ADR 0249: Exportar a corrida em `.workout` para o Apple Watch

- **Status:** Aceita (revisada pelo ADR 0259)
- **Data:** 2026-12-23
- **Complementa:** [ADR 0009](0009-prototipo-pessoal-depois-health.md), [ADR 0010](0010-expo-go-sem-apple-developer.md), [ADR 0231](0231-primeira-entrega-no-aparelho.md), [ADR 0232](0232-versao-web-para-validacao.md) e [ADR 0247](0247-blocos-em-toda-corrida-com-zona.md)

## Contexto

O usuário quer seguir os blocos no relógio. O app Exercício recebe treinos em arquivos `.workout`, que não exigem app nativo e, por isso, cabem no Expo Go. A Apple não documenta o formato: o mapa dos campos foi levantado por terceiros (pesquisa no [`pedido.md`](../entregas/002-blocos-workout-e-cores/pedido.md)). Cada passo aceita no máximo um alerta.

## Decisão

- Exportar **uma corrida prevista por vez**, de hoje em diante, nas semanas detalhadas. Só no iPhone: Android e web não mostram a ação.
- **Os passos seguem os blocos**, com a mesma soma. A última repetição vai sem recuperação, como no plano.
- **O app escolhe o alerta pelo esforço:** zona no leve e no moderado; pace no forte, ou zona se não houver pace. Intervalado e objetivo só têm alerta com pace. Aquecimento, desaquecimento, recuperação e corrida e caminhada não têm.
- **O app não promete o que não sabe:** não diz que o treino foi importado, está no relógio ou foi feito. Marcar continua à mão.
- O arquivo não tem data nem dado pessoal além dos paces, só sai quando a pessoa compartilha. A cópia que o app cria para isso é temporária (ADR 0254, revisto na rodada 2 da entrega 002).

O detalhe está nas RN-70 a RN-76 de [`1-produto.md`](../entregas/002-blocos-workout-e-cores/1-produto.md).

Descartado: enviar pelo WorkoutKit, que exige app nativo, fora do Expo Go (ADR 0010); e perguntar o alerta a cada envio.

## Consequências

- Uma atualização da Apple pode fazer o relógio recusar o arquivo. O resto do app não depende dele.
- Só um aparelho de verdade prova que funciona: o usuário abre um arquivo de teste antes de as telas serem feitas (P-200).
- Treino mudado no plano não muda no relógio. É preciso exportar de novo.
