# ADR 0276: Antes de confirmar, o app fala no presente, e a mudança desfeita diz só que foi desfeita

- **Status:** Aceita
- **Data:** 2026-12-30
- **Etapa do SDLC:** design (experiência)
- **Complementa:** [ADR 0240](0240-marcar-e-mudar-o-treino-onde-ele-aparece.md) (a prévia é a própria confirmação) e [ADR 0261](0261-mudar-o-plano-em-uma-entrada.md)

## Contexto

A mesma frase servia à prévia, à confirmação e ao registro. Em cima do botão "Mudar para sábado", a pessoa lia "Leve 5 km foi de sexta para sábado", como se já tivesse acontecido (P-150 da entrega 001). No fim do Plano, o problema era o inverso: uma mudança desfeita aparecia como se valesse (P-142).

## Decisão

- **Antes de confirmar, presente:** "Leve 5 km vai de sexta para sábado". Vale para títulos, notas e leitor de tela, em toda mudança que se confirma.
- **Depois de confirmar, passado:** confirmação, detalhe e registro não mudam. O ajuste que o app faz sozinho também não.
- **Mudança desfeita, no fim do Plano:** a frase continua, e embaixo fica só "Desfeita hoje às 9:10", no lugar de quem mudou e quando.

Descartado: **o futuro** ("irá de sexta para sábado"), mais longo e diferente das frases de ajuste, que já estão no presente; **a pergunta** ("Mudar leve 5 km para sábado?"), que repete o botão; e **riscar a frase desfeita**, porque o riscado no app marca o valor de antes.

Os textos estão nas seções 1 e 2 de [`2-ux.md`](../entregas/006-pendencias-do-app/2-ux.md).

## Consequências

- Cada tipo de mudança tem duas frases, e um tipo novo precisa das duas.
- Quem fez a mudança desfeita e quando fica a um toque, em "Mudanças no plano".
