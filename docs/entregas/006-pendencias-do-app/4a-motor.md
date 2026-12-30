# 4a. Desenvolvimento, parte A: motor

- **Rodada:** 1
- **Data:** 2026-12-30
- **Regras:** RN-112 a RN-115 (P-140), RN-116 (P-141) e RN-121 (P-151). ADR 0275.
- **Dependência nova:** nenhuma. `apps/mobile` não mudou.

## O que mudou

**P-151, em commit próprio.** `replanejar.ts` passou de 1.047 linhas para 174. O corpo das funções é o mesmo.

| Arquivo | O que tem |
|---|---|
| `umTreino.ts` | mover, trocar, pôr no lugar de uma leve e tirar |
| `semanaMaisLeve.ts`, `mudarData.ts`, `mudarRitmo.ts` | cada mudança da semana ou do plano |
| `simulacao.ts` | a forma comum de um pedido simulado |
| `simular.ts` | do pedido ao plano simulado, e as conferências |
| `opcoesDeDia.ts` | a lista de "Fazer em outro dia" |
| `replanejar.ts` | `prever` e `aplicar` |

**P-140.**

| Assunto | Onde |
|---|---|
| Teto das leves pela semana do calendário | `recuperacao.ts`, `leveComTeto`; números em `parametros.ts` |
| Carga continua da leve sem o teto; descarga e polimento, da que a semana teve (RN-113) | `estrutura.ts`, `virada.ts` e `mudarData.ts` |
| Lembrar do objetivo por mais duas semanas (RN-114) | `edicao.ts`, campo `historico.objetivoLongo` |
| Plano salvo na volta, antes da regra (RN-115 e CA-152) | `leitura.ts`, `lembrandoOObjetivo` |

**Estado salvo: a versão continua 3.** Há dois campos novos, os dois opcionais: `semana.leveSemTetoKm`, só quando o teto reduziu a leve, e `historico.objetivoLongo`, só quando ele não é o próprio `objetivo` da recuperação. Ao ler um plano que começou na volta sem guardar o objetivo, o motor o recupera do plano anterior. Os treinos não mudam; só as semanas que forem refeitas ganham o teto.

## Contrato da parte B

```ts
import { longaoDaSemana } from '@app-corrida/rules-engine';

longaoDaSemana(plano, semana); // número de km ou null
```

- É o longão a escrever ao lado do volume, na lista do Plano e na faixa do Hoje. `null` = só o volume.
- Sem os dias, devolve o previsto. Com os dias, o maior que está na semana, feito ou não; "não feito" e passado para outra semana não contam. Com 1 corrida por semana, é ela.
- Recuperação, objetivo e corrida e caminhada dão `null`. O texto da semana do objetivo continua decidido por `semana.tipo`.
- **Troca nas telas:** onde `previstoDaSemana` lê `semana.longaoKm`, passar o resultado desta função. O volume continua em `volumeDaSemana`. `semana.longaoKm` ainda é o da estrutura, e não o que está escrito.
- Para semana de plano anterior, passar o plano dela.
- Para P-142 e P-150 o motor não muda: `mudanca.desfeitaEm` já diz se e quando foi desfeita.

## Números conferidos

- **Tabela por nível: as 7 linhas batem**, depois de 21,1 e de 42,2 km.
- **Plano C: as linhas listadas batem.** As outras, as datas sugeridas e o limite do aviso de prazo não mudaram.
- **Uma condição que a CA-145 não diz (P-604):** os números valem para prazo folgado. Com a data sugerida, o Avançado com 5 corridas faz 38, 51,5 e 65 km, porque o longão sobe toda semana. As leves são as mesmas: 5, 8 e 11.

## Testes

- `lint`, `format:check`, `typecheck` e `test:unit` verdes: 1.778 testes (eram 1.744). No motor, 99,7% das linhas e 97,4% dos ramos.
- **Divisão:** nenhum teste mudou, nem em importação. Fora do repositório, 1.500 pessoas sorteadas nos dois motores: 15 milhões de chamadas, com resultados idênticos.
- **CA-145 a CA-152** em `voltaDasLeves.test.ts`; a RN-116 em `longaoDaSemana.test.ts`. CA-151 e CA-152 usam dois estados gravados pelo motor anterior, com dados inventados.
- **Testes que mudaram por decisão:** Plano C (`rodada3`), duas sequências em `rodada2` e o oráculo, reescrito a partir do texto da RN-112, sem usar o motor.
- **Fora do repositório:**
  - 40 mil planos e 300 vidas iguais aos do oráculo;
  - 60 mil planos comparados com o motor anterior: só mudaram semanas depois de objetivo acima de 10 km, em Intermediário e Avançado. Longões, dias, data sugerida e avisos ficaram iguais;
  - 400 estados gravados pelo motor anterior, na recuperação e na volta: todos abriram iguais, aceitaram tirar um treino e, com data nova, seguiram o teto.
- **App no navegador:** não aberto nesta parte, que não tem tela. Fica com a parte B.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| Polimento que começa antes de qualquer carga | não há semana de referência; depois de uma semana que o teto segurou, a leve não sobe até o objetivo (RN-113) |
| 1 corrida por semana | nada muda nas semanas comuns; na de entrada e na do objetivo, em que a corrida é leve, o teto vale (CA-150) |
| Treino forte no polimento, dentro do alcance do teto | usa a mesma distância da leve, como sempre; pode ficar menor e, se não couber, virar o tipo que cabe |
| Objetivo curto feito durante a recuperação de um longo | a recuperação é a do curto, como antes, e a volta do longo continua valendo |

## Pendências abertas

P-602, P-603 e P-604, para Produto, e P-605, para depois. Todas baixas, em [`pendencias.md`](pendencias.md). Nenhuma impede a parte B.

VEREDITO: aprovado
