# ADR 0234: Setup só com dado que uma regra usa, e tempo recente informado à mão

- **Status:** Aceita (revisada pelo ADR 0248)
- **Data:** 2026-12-22
- **Revisa:** [ADR 0039](0039-lesoes-e-limitacoes-no-setup.md), [ADR 0099](0099-nome-no-perfil.md), [ADR 0213](0213-strava-opcional-com-agora-nao.md), [ADR 0214](0214-outro-objetivo-combinado-com-o-piu.md) e [ADR 0215](0215-passos-do-setup-com-pace-na-tela-da-distancia.md)
- **Complementa:** [ADR 0021](0021-pace-alvo-sugerido-pelo-strava.md) e [ADR 0231](0231-primeira-entrega-no-aparelho.md)

## Contexto

O setup desenhado pede nome, peso e lesões, que só serviriam à IA ou ao cabeçalho do Perfil. Sem IA e sem login, ninguém os usaria, e lesão é dado de saúde. Do outro lado, falta um dado: sem o Strava, não há de onde tirar pace, e "Melhorar o tempo" ficaria sem ritmo nenhum. Os ADRs 0213 (pace só pelo nível) e 0215 (sem histórico, sem pace) se contradizem nesse ponto.

## Decisão

- **Dado sem regra que o use não entra.** Nome, peso e lesões saem do setup e do Perfil até o Piu e o login existirem.
- A opção **"Outro"** do objetivo não aparece até o Piu existir.
- Pace **não** é tirado do nível: vale o ADR 0215.
- Em "Melhorar o tempo", a pessoa pode informar um **tempo recente** (distância e tempo). Com ele, as regras calculam as faixas de pace e sugerem a meta. Sem ele, o plano usa intensidade em palavras (ADR 0216).
- Os paces de treino vêm do tempo de hoje, não da meta.

## Consequências

- Menos perguntas e nenhum dado de saúde em texto no aparelho.
- Quando o Piu e o login entrarem, nome, peso e lesões voltam, cada um com o uso que o justifica.
- Quando o Strava entrar, o tempo recente vira sugestão.
