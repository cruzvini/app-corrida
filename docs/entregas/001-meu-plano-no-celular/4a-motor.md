# 4a. Desenvolvimento: motor de regras e provedor local

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento (parte A). As telas estão na parte C.

## Rodada 3

**P-130.** Só levanta o teto do longão inicial a corrida marcada que ainda estiver nos 28 dias antes da segunda em que os longões voltam (RN-15).

- **Campo novo:** `historico.maiorNaVoltaKm`, só quando há `historico.objetivo`. Quem gravou o plano antes não o tem, e aí vale `maiorCorridaKm`, com os longões que o plano já tinha. A versão do estado continua 1.
- **Uma linha de regra**, em `tetoDaPartida` (`partida.ts`). Data sugerida, limite do aviso, virada e RK-7 já partiam dela e mudaram junto. A corrida que vem preenchida e o ponto de partida de quem começou do zero não mudam.
- **Números de Produto:** o Plano C inteiro bate com o motor, sem corrigir nenhum dos dois lados: longão, leves, volume, semanas, limites e datas.
- **Um teste antigo mudou com a regra:** sem objetivo definido depois da maratona, o Intermediário volta em 12 km, e não em 14, como o Plano C diz.
- **Testes:** `rodada3.test.ts`, com o Plano C, a CA-42, a troca de idade na segunda da volta, todo nível e par de objetivos, objetivo no meio da semana e dado antigo. Sem a correção, 13 dos 20 falham; os outros são os casos do Plano C que não mudam.
- **Varreduras, sem erro:** 60 mil planos depois de outro, 60 mil primeiros planos, 1.500 paradas e 1.500 vidas de 60 ações. À parte, sem ficar no repositório, 2.000 pessoas que marcam ao acaso e montam outro plano até 24 dias depois do objetivo: das 1.039 em recuperação, nenhuma volta acima do teto.
- **Leitura adotada:** P-135, de quem começou do zero.

**Para o QA:** `oraculo.test.ts` continua passando, mas não prova a regra nova, porque o sorteio dele não gera o campo. O ponto é a `marcada` de `tetoDaPartida`, em `oraculo.ts`: `historico?.maiorNaVoltaKm ?? historico?.maiorCorridaKm ?? 0`. Falta também sortear `maiorNaVoltaKm` em `sortearDepoisDeOutro`, junto com `objetivo`. Não mexi em nenhum dos dois.

## Rodada 2

**O que mudou na API** (só acréscimos, fora a lista de recusas):

| Para | O que usar |
|---|---|
| Nota de recuperação no S4, no resumo e em "O que muda" (RN-41) | `recuperacaoInicial(respostasParciais, hoje)` no setup e `recuperacaoDoPlano(plano)` num plano pronto: `{ semanas, distanciaKm, daCaminhada, ateOObjetivo }`, ou nulo sem recuperação |
| Data sugerida "{3} delas de recuperação" | `sugerirPrazo(...).semanasDeRecuperacao`, já dentro de `semanasCheias` |
| Rótulo da semana | tipo de semana novo, `recuperacao`. Vale também para a primeira, mesmo parcial. A do objetivo continua `objetivo` |
| "O primeiro longão é de {12} km" (RN-15) | `primeiroLongao(respostasParciais)`: compare com `corridaMaisLongaKm`. Nulo em corrida e caminhada |
| Nota de "Sua corrida hoje" depois de 14 a 27 dias parado (RN-40) | `historico.pausa`: `{ dias, km, voltouEtapa }`. `km` já está em `corridaMaisLongaKm`; a maior marcada está em `historico.maiorCorridaKm`. `voltouEtapa` separa "o plano volta uma etapa" de quem já está na 1 |
| "…sem contar o objetivo" | `historico.objetivo` presente |
| Semanas anteriores (RN-53) | `semanasAnteriores(estado, hoje)`: por plano, do mais novo ao mais antigo, com as semanas da mais nova à mais antiga |
| "Corri e não marquei" (RN-40) | `temSemanaSemTreinos(estado, hoje)`: verdadeiro leva a informar a corrida mais longa |
| Aviso do Hoje (RN-39) | `ajusteDaSemana(estado, hoje)` já volta nulo quando o plano não está mais como o aviso diz. Depois de uma data nova, só a parada de 28 dias fica, sem o motivo `prazoCurto`. Dois longões menores são dois motivos `longaoMenor` |
| Volta na corrida e caminhada (P-100) | `voltaAosPoucos.etapa`: a etapa a que a semana voltou. Nula na corrida contínua |
| "Você seguiu com" | `riscosEmVigor(plano, hoje, estado.anteriores)`: o terceiro argumento é novo, para ver o longão de ontem no plano que saiu |
| "Semanas até o objetivo" (P-99) | `previa.plano` já conta os dois lados a partir do começo do plano novo. Se der o mesmo número, a linha não aparece |
| Recusa nova | `semanaDeVolta`: treino puxado que a pausa tirou não entra na semana por mudança (RN-40). Também na semana de recuperação (RN-41) |

**O que mudou no comportamento**, com o exemplo de Produto em `rodada2.test.ts`, no nome do teste:

| Pendência | O que era e o que ficou |
|---|---|
| P-70, P-83 | O teto do longão inicial é o da RN-15, e o número informado não o levanta. O objetivo não conta como corrida mais longa. A recuperação sai da data do objetivo, guardada em `historico.objetivo`: por isso vale também ao mudar o plano ou a data de novo |
| P-71 | A virada confere todos os longões que faltam. Semana refeita não aumenta o longão que veio de outra. O RK-7 não conta o que não foi feito |
| P-72 | A prévia lista todo dia que muda e só os que mudam: antes, um plano novo listava até dia igual, porque o treino trocava de identidade |
| P-74 | A regra está em `ajusteDaSemana`, e o registro não muda. Desfazer a mudança devolve o aviso |
| P-75 | A semana refeita por data nova passa pelos mesmos limites da virada. Plano novo parte de 70%, e mudar de novo no dia seguinte não devolve nem tira outros 30%. **A mais:** "Voltar para o plano" e "Desfazer" também devolviam o treino forte tirado antes da pausa |
| P-76 | Conflitos e encaixe olham os planos anteriores, sem mexer neles |
| P-78 | Saiu de graça: a sugestão usa o tempo recente, como o aviso |
| P-81 | A etapa mais leve sai da conta da RN-45, e não de uma lista |
| **A mais** | Quem já passou da etapa 9 e mudava o plano duas vezes seguidas voltava à etapa 1 |

**Dado já guardado:** a versão continua 1. Campo novo que falta é opcional ou ganha nulo. Plano da rodada 1 com longão acima do teto novo abre, muda e desfaz: a barreira da RN-31 só recusa o que a mudança estraga. `estadoAntigo.test.ts` usa um estado gravado de verdade pelo motor da rodada 1. Esse plano segue com os longões que tinha até a pessoa montar outro.

**Leituras adotadas**, além da P-121 e da P-122:

- Depois de 28 dias, a semana refeita tem leves de exatamente 3 km (CA-39), mesmo que o polimento desse menos.
- Semana de recuperação que cai no polimento é de recuperação: fase base, leves de até 5 km. A do objetivo fica com a menor entre a dela e a da recuperação, sem ritmo do objetivo.
- Pausa de 14 a 27 dias sem nada marcado nos primeiros 28 dias: 70% do longão de que o plano partiu, e não do número informado.
- Desfazer o próprio ajuste da pausa continua devolvendo o treino forte: é escolha da pessoa (RN-47).

## Como está organizado

`packages/rules-engine` tem as regras e os números (`parametros.ts`, um arquivo só). `packages/ai-provider` tem a interface de provedor, o provedor local, que só junta as peças do motor, e o falso, para testes. Motivos no [ADR 0245](../../decisions/0245-motor-com-estado-serializavel-e-previa.md). Nenhuma dependência nova.

Toda função é pura: recebe o estado e `{ hoje, agora }` e devolve outro estado. Quando nada muda, devolve o mesmo objeto. O que pode não valer agora volta como `{ ok: false, erro }`, com um código que a tela traduz. Nada lança exceção.

## API pública

| Para | Funções |
|---|---|
| Setup | `validarResposta`, `validarSetup`, `mudarRespostas`, `completarRespostas`, `sugerirPrazo`, `sugerirMeta`, `primeiroLongao`, `recuperacaoInicial`, `avisosDoSetup`, `lerDistancia`, `limitesDaData`, `limitesDoInicio` |
| Gerar | `gerarPlano(provedorLocal, respostas, contexto)`, do `ai-provider`; no motor, `montarPlano`, `estruturarPlano`, `detalharSemana` |
| Estado | `estadoInicial`, `guardarRascunho`, `iniciarPlano`, `abrirODia`, `lerEstado`, `dispensarAviso` |
| Marcar | `marcarFeito`, `desmarcar`, `marcarNaoFeito`, `voltarParaOPlano` |
| Replanejar | `prever` e depois `aplicar`; `desfazer`, `recusaDeDesfazer`, `opcoesDeDia`, `recusaDaSemanaMaisLeve`, `limitesParaMudarAData`, `respostasParaMudar`, `classificarMudanca`, `inicioDoPlanoNovo` |
| Consultar | `treinosDoDia`, `diasComTreinos`, `pendentesRecentes`, `proximoTreino`, `situacaoDoTreino`, `semanaDoDia`, `rotuloDaSemana`, `volumeDaSemana`, `volumeDaSemanaDoDia`, `fasesDoPlano`, `momentoDoPlano`, `balancoDoPlano`, `semanasAnteriores`, `temSemanaSemTreinos`, `recuperacaoDoPlano`, `riscosEmVigor`, `ajusteDaSemana`, `pausaDeHoje` |

**Cuidados para quem usa:**

- Editar resposta é sempre por `mudarRespostas`: é ela que derruba a data ou a meta sugerida que deixou de valer.
- `abrirODia` roda ao abrir, ao voltar do fundo e quando o dia vira.
- "Não fiz" de um pendente é `marcarNaoFeito`; "Não vou fazer" de hoje em diante é o pedido `tirar`, que entra no registro. Com `encaixar: true`, ele serve aos dois.
- `aplicar` recusa a prévia (`previaVencida`) se o dia virou ou o plano mudou: prever de novo e mostrar.
- Fases podem se repetir depois de adiar o objetivo no polimento: agrupar por `fasesDoPlano`, e não pelo nome.

## Decisões

- **A conta da semana só roda de novo quando as marcações mudam.** Por isso o que a pessoa replaneja depois da virada fica, e abrir o app duas vezes não muda nada.
- **Um ajuste automático por semana.** Responder a um pendente refaz a conta do plano sem o ajuste; se ele deixa de fazer sentido, sai e fica no registro como desfeito. Se a pessoa mudou algo à mão depois, a conta só pode baixar mais, e não devolver.
- **A distribuição das outras atividades olha à frente** (nota de Produto na RN-24): a cada escolha, confere se as que faltam ainda cabem.
- **Desfazer guarda só o trecho mudado**, e o estado de um ano de treinos fica abaixo de 700 KB.
- **Migração:** a estrutura existe e está testada; só há a versão 1.

## Desvios e leituras adotadas

As lacunas das regras estão em [`pendencias.md`](pendencias.md), P-07 a P-16, cada uma com exemplo. Nenhuma tabela de Produto precisou mudar. Além delas:

- Treino de um plano anterior só pode ser marcado, não movido.
- Um longão trazido da semana seguinte para antes do desta pode passar do passo: avisa com o RK-7. Numa semana de volta ou de recuperação, é recusado.
- `identificar()` continua nos dois pacotes até o app deixar de usar o teste de fumaça do ADR 0134.

## Testes

- As tabelas de Produto (planos A e B, prazos e limites) e as regras que passam pelo motor, com o número da RN ou do CA no nome do teste.
- **Propriedades, na CI:** 2.500 combinações de respostas e 100 pessoas mexendo ao acaso, em cerca de 18 s com cobertura. A RN-31 está escrita de novo nos testes, sem usar a conferência do motor.
- **Varredura maior, à parte:** 350 mil combinações sem nenhum erro da RN-31, com todas as semanas detalhadas. No replanejamento, uma em 5.000 pessoas achou um defeito (treino tirado de um plano já trocado voltava para um dia ocupado). Corrigido, com teste, e outras 10.000 pessoas (350 mil ações) passaram.
- **Rodada 2, na CI:** mais 2.500 planos que vêm depois de outro, com objetivo recente, corrida marcada, etapa e pausa sorteadas, e 100 pessoas que param de 7 a 37 dias e mudam a data ou o plano. As vidas ao acaso agora concluem o objetivo, montam outro plano e conferem recuperação, prévia, aviso, histórico, limite de todos os longões e o que a pausa tirou.
- **Rodada 2, varredura à parte, sem erro:** 100 mil planos depois de outro, 40 mil primeiros planos, 20 mil contra o oráculo do QA, 7 mil paradas e 5.500 vidas de 60 ações. No caminho, 1 plano em 40 mil tinha perna no domingo da recuperação e ritmo do objetivo na segunda. Corrigido, com teste.
- **Cada correção foi desfeita de propósito** para ver o teste dela falhar. Ficaram duas trocas sem teste que as acuse, sem efeito encontrado: o tipo de objetivo na sugestão de prazo (P-78) e a conferência final ao desfazer.
- **Arquivos do QA:** não mexi em `oraculo.ts`, `oraculo.test.ts` nem `relogio.test.ts`. O da rodada 1 só cobria primeiros planos, e passou igual: nada mudou neles. A recuperação e o teto com corrida marcada estão em `invariantes.ts`. Nos meus testes, três valores mudaram com a regra: RN-45 (da etapa 3 para a 1), CA-27 (15 semanas dos dois lados) e RN-41 (a primeira semana é de recuperação).
- Para repetir: `PLANOS=100000 VIDAS=3000 SEMENTE=7 npx jest --selectProjects unit:pacotes propriedades`.
- Isso prova que os números são coerentes, não que o plano é ideal para uma pessoa real.

## O que não foi feito

- Provedor com IA e controle de custos: ficam para o épico do motor (ADR 0128).
- Mudança de vários dias de uma vez e preferência de dia do longão: fora da entrega, por decisão de Produto.
