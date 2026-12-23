# ADR 0233: Quatro níveis de corrida e a corrida mais longa recente no setup

- **Status:** Aceita
- **Data:** 2026-12-22
- **Revisa:** [ADR 0204](0204-descricao-dos-niveis-com-referencias.md)
- **Complementa:** [ADR 0015](0015-nivel-de-corrida-sugerido-e-confirmado.md) e [ADR 0104](0104-prazo-sugerido-pelas-regras.md)

## Contexto

`docs/concepcao.md` tem quatro níveis validados (Não praticante, Iniciante, Intermediário e Avançado). O ADR 0204 desenhou três, com outros limites, que ele mesmo chama de provisórios, e deixou um vão: quem corre 7 km não cabe em nenhum. Além disso, sem o Strava, as regras não sabem de onde o plano deve partir, e o nível sozinho é grosso demais para isso.

## Decisão

- São **quatro níveis**, sem vão entre eles, cada um com duas referências: frequência e o que a pessoa já consegue. A tabela está na RN-03 de [`1-produto.md`](../entregas/001-meu-plano-no-celular/1-produto.md).
- Iniciante, Intermediário e Avançado informam também a **corrida mais longa sem parar das últimas 4 semanas**, em km (aceita 0). Ela define o longão inicial. O Não praticante não informa: começa na corrida e caminhada.
- Quando o Strava entrar, as regras sugerem os dois valores pelo histórico, e a pessoa confirma.

## Consequências

- O setup ganha um campo e o plano começa no ponto certo. O maior risco de lesão está no salto em relação à maior corrida recente, então é o dado que mais protege.
- As telas do nível, desenhadas com três opções, precisam ser revistas.
