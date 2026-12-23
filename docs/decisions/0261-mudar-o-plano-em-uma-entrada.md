# ADR 0261: Mudar o plano com uma entrada só, e a prévia que diz se continua ou recomeça

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Revisa:** [ADR 0241](0241-plano-em-uma-tela-com-a-semana-primeiro.md) (os três caminhos do botão "Mudar o plano")
- **Complementa:** [ADR 0255](0255-mudar-o-plano-mantem-o-que-o-app-sabe.md)

## Contexto

O usuário achou o fluxo esquisito. Eram duas listas para a mesma pergunta, telas que apareciam sem ninguém pedir e um "Salvar" que não salvava. Ir de "Completar" para "Melhorar o tempo" levava 12 toques e 8 telas. No fórum da Garmin, há quem tenha perdido o progresso ao mudar os treinos por semana sem saber que o plano recomeçaria.

## Decisão

- **"Mudar o plano" abre uma tela**, com as respostas em linhas tocáveis e a semana mais leve. A folha de três opções sai.
- **Objetivo, data e tempo recente ficam na mesma tela** quando a mudança é de objetivo. O que falta aparece ali, e não numa tela seguinte.
- **Da resposta vai-se direto à prévia**, com "Ver o que muda". Nenhum botão antes dela diz "Salvar".
- **A prévia diz no título** se o plano continua ou recomeça, mostra o que foi pedido, o que isso causa e o que não muda.
- **Voltar guarda; sair pergunta.**
- A data sozinha mantém a prévia na própria folha, com quatro toques.

Descartado: um passo a passo com contagem, porque só a distância pode faltar; e voltar à lista depois de cada resposta, que era um passo sem decisão.

## Consequências

- O mesmo caso passa a 5 toques e 3 telas.
- A data tem duas portas, a linha dela e a tela do objetivo.
- A tela do objetivo rola em 375 × 667.
