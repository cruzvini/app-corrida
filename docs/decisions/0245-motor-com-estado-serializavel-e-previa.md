# ADR 0245: Motor com estado serializável, prévia antes de aplicar e geração por peças

- **Status:** Aceita
- **Data:** 2026-12-22
- **Complementa:** [ADR 0004](0004-motor-de-regras-isolado.md), [ADR 0022](0022-ia-propoe-regras-validam-plano.md), [ADR 0128](0128-ai-provider-no-epico-do-motor-de-regras.md), [ADR 0231](0231-primeira-entrega-no-aparelho.md), [ADR 0235](0235-regras-de-geracao-do-plano.md) e [ADR 0236](0236-replanejar-por-regras-sem-ia.md)

## Contexto

O provedor local propõe o plano, e o motor valida e replaneja (ADRs 0022 e 0231). As contas são quase as mesmas: esticar a sequência do longão serve à geração, à virada da semana e à data nova; distribuir os treinos na semana serve à geração e às mudanças. Se cada pacote tivesse a sua versão, elas se afastariam. Também falta decidir quem guarda o que é preciso para desfazer.

## Decisão

- **As contas ficam no motor**, com os números em `parametros.ts`. O provedor local, em `packages/ai-provider`, só junta as peças: pede a estrutura, detalha as duas primeiras semanas e devolve a proposta. `ai-provider` depende de `rules-engine`, e nunca o contrário.
- **A resposta de qualquer provedor é tratada como dado desconhecido.** O motor confere o formato e a RN-31 antes de virar plano.
- **O motor é dono do estado inteiro** (respostas em construção, plano, trechos anteriores, mudanças), num objeto só, versionado e serializável. Cada operação é uma função pura que recebe o estado, o dia e a hora, e devolve outro estado. O app só guarda e mostra.
- **Mudar é um pedido em dois tempos:** `prever` devolve o antes e o depois, e `aplicar` refaz a conta e recusa a prévia se o dia ou o plano mudou no meio.
- **Desfazer** usa uma cópia do trecho do plano que a mudança tocou, guardada só para a mais recente. As marcações feitas depois são preservadas.
- **Ler é validar:** `lerEstado` recebe um JSON desconhecido, copia só os campos conhecidos e devolve estado ou erro, sem exceção. Versão antiga passa por migração.

## Consequências

- A tela não tem regra nem conta. Trocar o armazenamento local pelo Supabase não muda o motor.
- O provedor com IA entra sem mexer no fluxo: a proposta dele passa pela mesma validação.
- O formato do estado vira contrato: mudar um campo exige subir a versão e escrever a migração.
