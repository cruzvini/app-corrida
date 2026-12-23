# ADR 0236: Replanejar por regras enquanto o Piu não existe

- **Status:** Aceita (revisada pelos ADRs 0248 e 0255)
- **Data:** 2026-12-22
- **Revisa:** [ADR 0078](0078-replanejar-treino-com-o-piu.md), [ADR 0085](0085-sugestoes-do-piu-geram-proposta.md) e [ADR 0060](0060-acao-adiar-a-prova.md)
- **Complementa:** [ADR 0018](0018-replanejamento-acoes-prontas-e-conversa.md), [ADR 0047](0047-so-o-ajuste-mais-recente-pode-ser-desfeito.md) e [ADR 0231](0231-primeira-entrega-no-aparelho.md)

## Contexto

Os ADRs 0078 e 0085 deixaram mudar um treino e aliviar a semana só com a IA, porque mexer num treino sem olhar os seguintes estraga o plano. A primeira entrega não tem IA, e replanejar com flexibilidade é o foco do app: sem isso, não há o que validar.

## Decisão

Quatro mudanças determinísticas, todas passando pela mesma reorganização da semana:

1. **Não vou fazer** (ou não fiz);
2. **Fazer em outro dia**;
3. **Semana mais leve**;
4. **Mudar o plano**, com as respostas do setup preenchidas. Se só a data do objetivo muda, o plano continua de onde está, e isso cobre o "Adiar objetivo".

Em todas: a pessoa vê o antes e o depois dos dias afetados e confirma; só muda de hoje em diante; treino perdido não é compensado; só a mais recente pode ser desfeita. O detalhe está nas RN-42 a RN-47 de [`1-produto.md`](../entregas/001-meu-plano-no-celular/1-produto.md).

## Consequências

- O cuidado do ADR 0078 continua: os próximos dias são reavaliados, agora por regra.
- O critério 6.8 muda nesta fase: sem IA, replanejar funciona.
- Com o Piu, ficam para ele o motivo em texto livre, a mudança sob medida e os casos que a regra não prevê. Se as quatro mudanças continuam existindo ao lado dele é decisão daquele épico, com o que o uso mostrar.
