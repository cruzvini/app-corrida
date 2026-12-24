# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-431 | 1 | Desenvolvedor | Design | Baixa | O protótipo mostra um dia que a RN-95 não permite | Aberta |
| P-441 | 1 | QA | Desenvolvedor | Baixa | Com letra acima de 100% e o Hoje no fim da rolagem, a seta sai de baixo do dedo ao deixar uma semana sem os dias | Aberta |
| P-471 | 1 | Tech Lead | Desenvolvedor | Baixa | Às vezes, o segundo toque na seta se perde, se vier cerca de meio segundo depois do primeiro. Já existia na 003 | Aberta |

## Detalhes

### P-431: "Casos raros" do protótipo contradiz a RN-95
- **Passos:** abrir `prototipo.html`, semana "Casos raros", quarta-feira (`Leve 7 x + Tiros 5 v`).
- **Obtido:** o não feito do leve em destaque, com "Leve", e os tiros feitos embaixo.
- **Esperado (RN-95, item 2):** entre duas corridas, a que não está "não feita" vem antes: o feito em destaque, com "Tiros", e o leve não feito embaixo.
- **Evidência:** no app e na galeria, vale a RN-95. Só o exemplo do protótipo está trocado.

### P-441: a seta anda ao sair de uma semana sem os dias, com letra acima de 100%
- **Passos:** 375 × 667, letra a 112%. Com as setas, ir até a semana 10, que ainda não tem os dias. Rolar o Hoje até o fim. Tocar na seta da esquerda.
- **Obtido:** a semana sem os dias tem 176 de altura, e a 9 tem 148. A página encurta, e as setas descem 29. A 124%, descem 39: um segundo toque no mesmo ponto quase erra a seta, que tem 44.
- **Esperado (UX-59):** trocar de semana não muda a posição das setas, em qualquer tamanho de letra. A 100% está certo.
- **Evidência:** topo da seta antes e depois do toque, na versão de antes desta entrega e na de agora:

  | Letra | Antes da 004 | Agora |
  |---|---|---|
  | 100% | 408 e 408 | 450 e 450 |
  | 112% | 369 e 391 | 419 e 448 |
  | 124% | 350 e 375 | 407 e 446 |
  | 130% | 339 e 365 | 394 e 419 |
  | 200% | 114 e 303 | 185 e 374 |

- **Por que é baixa:** já existia e só acontece nessa posição da rolagem. Entre 100 e 130% o salto cresceu de 22 a 25 para 29 a 39, porque as colunas pararam de crescer e o texto da semana não. O DS-57 e a seção 4 do Design pedem isso, então a correção começa por uma escolha de Design.
- **Correção do registro (Tech Lead, rodada 1):** o segundo toque erra a seta, e não "quase". A 124%, ele cai na linha do treino sem resposta e **abre o detalhe dele**. Medi no navegador, em 375 × 667, com dois pendentes e dois cliques no centro da seta, com 1,5 s entre eles:

  | Letra | Antes da 004 | Agora |
  |---|---|---|
  | 112% | acerta a seta | cai no vazio |
  | 124% | cai no vazio | abre o detalhe do pendente |
  | 130% | cai no vazio | cai no vazio |

  Continua baixa: nada é marcado nem salvo, e "voltar" desfaz. Mas a entrega piorou o caso, então é a primeira a corrigir.

### P-471: o segundo toque na seta às vezes se perde
- **Passos:** 375 × 667, letra padrão, na web. Com as setas, ir até a semana 10. Clicar duas vezes na seta da esquerda, com 500 ms entre os cliques.
- **Obtido:** em parte das vezes, a faixa para na semana 9. Com 150, 300, 700 ou 1.500 ms, sempre chegou à 8.
- **Esperado:** cada toque anda uma semana.
- **Evidência:** acontece também na versão de antes da 004, e `FaixaDeSemanas.tsx` só mudou um comentário nesta entrega.
- **Causa provável, não confirmada:** o `assentar` da primeira animação roda logo depois do segundo toque, com a rolagem ainda na semana 9, e devolve a parada para ela.
- **Por que é baixa:** basta tocar de novo. Conferir no iPhone.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
