# ADR 0263: Faixa que anda por semana com setas, e marca junto do número do dia

- **Status:** Aceita (revisada pelo ADR 0269)
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Revisa:** [ADR 0252](0252-faixa-e-listas-so-com-texto.md) (lugar da marca, meio círculo, dia sem medida e nome curto da musculação)
- **Complementa:** [ADR 0258](0258-outras-semanas-no-hoje.md) e [ADR 0260](0260-situacao-por-treino-verde-e-amarelo.md)

## Contexto

A marca de situação era a última linha da coluna, e a barra de abas a cobria quando o Hoje tinha mais conteúdo. O dia só de musculação tinha um vazio no lugar da distância, e o usuário sugeriu um emoji. Ele também quer andar para outras semanas, e um gesto sem sinal visível não se descobre nem serve a quem não consegue deslizar.

## Decisão

- **A marca fica na linha do número do dia ou acima dela.** Se o número aparece, a marca aparece.
- **Uma marca por treino**, na ordem dos nomes. O meio círculo sai.
- **"Superior" e "Inferior" no lugar de "Força"**, porque o ícone é o mesmo para os dois.
- **Dia sem medida mostra o ícone da atividade**, e não um emoji: o emoji traz cor própria, amarela no braço, que agora é só de alerta, e muda de desenho entre sistemas.
- **A faixa anda por semana, de segunda a domingo**, com o gesto e com duas setas sempre visíveis. O nome da semana fica entre elas, e ali aparece "Voltar a hoje".
- A altura é a mesma em toda semana.

Descartado: fixar a faixa acima da barra de abas ou no alto, que tiraria "Marcar como feito" da primeira tela em 375 × 667; e bolinhas de página, que avisam pouco e não cabem num plano longo.

## Consequências

- A faixa ganha 44 pt de cabeçalho.
- Ao sair da posição inicial, a faixa passa a parar em semanas inteiras. A posição com hoje no centro só volta por "Voltar a hoje".
- O gesto só se confere em aparelho.
