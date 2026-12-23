# ADR 0253: No detalhe, a linha do treino corre em cinco raias, uma por zona

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0242](0242-a-linha-do-treino.md) (altura da linha pelo esforço)
- **Complementa:** [ADR 0247](0247-blocos-em-toda-corrida-com-zona.md) e [ADR 0250](0250-hoje-resume-os-blocos-e-o-detalhe-explica.md)

## Contexto

O usuário pediu para ver os blocos por pace e zona e escolheu as "Raias" entre duas propostas (Design recomendava a planilha). Faltava uma regra que desenhasse qualquer treino, inclusive os que a prancha não tinha.

## Decisão

- **Cinco raias de 28 pt**, com número e nome do esforço à esquerda. A largura do trecho é a distância ou o tempo, e a altura, a zona.
- **"Zona 1 ou 2" corre na divisa** das duas raias. **O trote é um traço fino**, porque não tem zona.
- **Feito:** linha branca, com a área em vermelho até o campo "Feito".
- **Treino antigo sem zona** não tem raias: usa a linha do Hoje.
- **O Hoje continua com a linha solta**, agora com cinco alturas, e uma linha de texto por bloco.
- **As linhas de texto ficam embaixo das raias** e são o que o leitor de tela lê.

## Consequências

- A geometria vira função pura, com teste para cada treino da tabela de exemplos de Produto.
- Com letra a partir de 130%, os nomes das raias saem e ficam os números.
- Bloco sem zona nova precisa de regra antes de aparecer nas raias.
