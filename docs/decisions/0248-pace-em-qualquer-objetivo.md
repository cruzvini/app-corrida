# ADR 0248: Pace em qualquer objetivo, com tempo recente opcional

- **Status:** Aceita (revisada pelo ADR 0255)
- **Data:** 2026-12-23
- **Revisa:** [ADR 0103](0103-objetivo-em-tres-opcoes.md) (sem pace em "Completar"), [ADR 0234](0234-setup-so-com-dado-usado.md) (tempo recente só em "Melhorar o tempo"), [ADR 0236](0236-replanejar-por-regras-sem-ia.md) (o que faz o plano recomeçar) e [ADR 0239](0239-setup-em-cinco-passos-com-o-objetivo-primeiro.md) (onde o tempo é pedido)
- **Complementa:** [ADR 0021](0021-pace-alvo-sugerido-pelo-strava.md)

## Contexto

O pace só existia em "Melhorar o tempo", e o usuário quer vê-lo nos treinos. Quem quer completar uma distância também pode ter um tempo recente, e ele serve para dizer o que é "leve" para aquela pessoa. Além disso, informar o tempo depois recomeçava o plano da semana 1, embora só os ritmos mudassem.

## Decisão

- O **tempo recente é opcional nos três objetivos**. Com ele, os blocos têm faixa de pace; sem ele, esforço em palavras e zona.
- "Completar" e "Sem objetivo" continuam **sem meta de tempo**. O pace é referência de treino.
- No setup, ele é uma oferta junto de "como você corre hoje", sem passo, campo nem pergunta a mais para quem não tem.
- **Mudar só a data, o tempo recente ou a meta não recomeça o plano.** Dias, tipos e distâncias ficam, a não ser que o novo ritmo mude o teto do longão em horas; aí, as semanas depois da atual são refeitas, com prévia.
- **Revisão (rodada 2 da entrega 002):** mudar só a data mantém a meta, também a sugerida, que só é refeita com outro tempo recente ou quando a pessoa volta à sugestão (P-230 e P-240). Faixa que o limite de 2:30 a 15:00/km reduz a um número só vira esforço e zona, e o app diz quando nem o leve tem pace (P-241).

O detalhe está nas RN-66 a RN-68 de [`1-produto.md`](../entregas/002-blocos-workout-e-cores/1-produto.md). Descartado: estimar o pace pelo nível, que seria chute (ADR 0234).

## Consequências

- O usuário ganha pace no plano que já tem, sem perder o andamento.
- Em "Completar", o tempo recente passa a influenciar o longão de pico e a data sugerida nas distâncias longas. Protege quem corre devagar, porque o teto de horas usa o ritmo real.
- Um tempo antigo dá paces errados. O app ainda não avisa.
- Quando o Strava entrar, o tempo recente vira sugestão, como já dizia o ADR 0234.
