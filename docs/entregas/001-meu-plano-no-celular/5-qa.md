# 5. QA: Meu plano no celular

- **Rodada:** 1
- **Data:** 2026-12-22
- **Etapa do SDLC:** testes

## Resumo

A base é boa. Gerei cerca de 310 mil planos e comparei cada um, semana a semana, com um cálculo meu feito só a partir do texto de Produto: nenhuma diferença. O armazenamento resistiu a tudo o que tentei.

Os defeitos estão nas pontas, onde duas regras se encontram. Dois deles mandam correr bem mais do que a regra permite, sem aviso. Por isso a entrega volta.

| Severidade | Pendências |
|---|---|
| Alta | [P-70](pendencias.md), longão do tamanho da prova depois de concluir o objetivo. [P-71](pendencias.md), a proteção do longão não vale com dois na semana |
| Média | P-72, data nova que muda a semana e diz que não. P-73, histórico some depois do plano novo. P-74, aviso de um plano que já mudou. P-75, parada longa e data perto |
| Baixa | P-76 a P-84 |

Conferidas: P-40 (só a data muda, a meta fica), P-41 (9,7 ms no plano de 44 semanas) e, no que dá sem aparelho, P-42.

## Como testei

| O quê | Quanto |
|---|---|
| Oráculo próprio, escrito do texto das RN-14 a RN-29, sem código do motor nem o verificador do Desenvolvedor | cerca de 310 mil planos: tipo, fase, distâncias, dias, qualidade, blocos, pace, duração, volume e avisos RK-1 a RK-4 de cada um. O dia livre também, e, quando a qualidade virou leve, uma busca confirmou que não havia outra saída |
| O oráculo pega defeito? | 15 erros plantados no plano e 6 no motor, em cópia: pegou os 21 |
| Vidas ao acaso: marcar, faltar, sumir, mover, tirar, encaixar, aliviar, trocar data e plano, desfazer | cerca de 7.800 pessoas, mais de 100 mil mudanças, com invariantes próprios. Estado sempre legível, passado intacto, desfazer sempre exato |
| Navegador, com relógio controlado | 24 roteiros em 390 × 844 e 375 × 667, claro e escuro, letra em 100, 140 e 200% |
| Armazenamento estragado | 24 casos: vazio, truncado, outra versão, campo errado, rascunho torto. Tela de falha ou app normal, nunca branco, e o disco nunca foi tocado |
| Suíte do repositório | 906 testes, lint, formatação e tipos sem erro |

**Testes novos em `tests/unit/rules-engine/`:** `oraculo.ts` e `oraculo.test.ts` (plano inteiro contra o cálculo à parte) e `relogio.test.ts` (ano novo, 29 de fevereiro, fuso, relógio que volta). Os testes dos defeitos abertos estão descritos nas pendências e entram com a correção.

## Os planos fazem sentido para um corredor?

Li dez planos inteiros: do zero até 5 e 10 km, iniciante de 62 anos, intermediário nos 10 e 21,1 km, avançado nos 5 km e na maratona, uma corrida por semana, prazo curto e sem objetivo.

- **Sim, no primeiro plano.** Sobem devagar, descansam na hora certa, separam os treinos puxados, protegem as pernas e chegam descansados ao objetivo. Quem começa do zero recebe uma progressão conhecida e segura. Os paces de quem corre 5 km em 28:00 batem com as faixas usuais de treino.
- **Não, no plano seguinte.** É a P-70: 42 km no domingo depois da maratona.
- **Conservador para quem já corre muito** (P-83): 30 km no mês viram 18 na primeira semana.
- **Repetitivo no avançado:** na maratona, limiar de 3 × 2 km e intervalado de 6 × 1 km se repetem em dez semanas de carga, e o ritmo de prova só aparece na última. Não machuca, mas prepara pouco. Está na regra; é sugestão para Produto, não defeito.
- Início na segunda com 5 corridas põe um leve na véspera do primeiro longão. A RN-14 manda, e só acontece uma vez.

## Rastreio

Evidência: **O** oráculo, **V** vidas ao acaso, **N** navegador, **S** suíte do repositório.

| Regra | Resultado | Evidência |
|---|---|---|
| RN-01, 02, 03, 04, 05, 06, 07, 08, 11, 12 | passa | N, S |
| RN-09 e a tabela de prazos | passa, 25 de 25 sugestões e 25 de 25 limites | O, S |
| RN-10 | passa | O, N |
| RN-13 | passa; a falha de geração só na suíte, porque o provedor local não falha | S, N |
| RN-14, 15, 16, 17, 19 a 30 | passa | O, S |
| RN-18 | **falha** fora do primeiro plano | P-70 |
| RN-31 | passa na geração e em cada mudança do mesmo plano | O, V |
| RN-32, 33 | passa; exceções raras | P-76, P-78 |
| RN-34, 35, 36, 37, 38 | passa | V, N |
| RN-39 | **falha** com dois longões; aviso sobra depois da mudança | P-71, P-74 |
| RN-40 | **falha** se a data vier para perto | P-75 |
| RN-41 | passa; o plano que vem depois, não | P-70 |
| RN-42 | **falha** na data nova perto de hoje | P-72 |
| RN-43, 44, 45, 47 | passa | V, N |
| RN-46 | passa em data e plano novo; **falha** no histórico e no teto | P-73, P-70 |
| RN-48, 49 | passa, pela leitura da P-01 | N |
| RN-50, 51, 52 | passa; nenhum código usa rede | N |
| RN-53 | **falha** nas semanas de antes do plano novo | P-73 |

| Critério | Resultado |
|---|---|
| CA-01 a CA-12, CA-14 a CA-16, CA-18, CA-20 a CA-26, CA-28 a CA-32 | passa. O CA-26 tem a ressalva da P-72 |
| CA-13 | passa na suíte |
| CA-17 | passa no caso escrito; falha se o longão de domingo passou para segunda (P-71) |
| CA-19 | passa; falha se a data vier para perto (P-75) |
| CA-27 | passa na semana atual; as anteriores somem (P-73) |
| CA-33 | nenhuma requisição para fora no navegador; falta o modo avião no iPhone |

| Critério de UX | Resultado |
|---|---|
| UX-01 | passa: "Marcar como feito" termina em 518, e a barra começa em 609 |
| UX-02, UX-03, UX-04, UX-05, UX-07, UX-10 | passa |
| UX-06 | passa: fechar pelo véu, por "Cancelar", por "Fechar" e pela tecla Esc não muda nada. O voltar do Android não foi testado |
| UX-08 | passa em 140 e 200%: nada cortado, nada fora da tela, faixa rola com hoje no centro |
| UX-09 | passa na árvore de acessibilidade: rótulos, papéis, foco no título da folha e de volta a quem abriu. Falta o VoiceOver |

Nenhum alvo de toque abaixo de 44 nas telas conferidas. Tempo: passaram a meia-noite com o app e com a folha abertos, a virada da semana, do mês e do ano, 29 de fevereiro, o fuso e o relógio que volta. A exceção é a P-77.

**A falha intermitente do Desenvolvedor:** não achei defeito do app nela. A explicação mais provável está na P-79.

## Riscos que ficam

- **Números não validados com gente.** O oráculo prova que o app faz o que a regra diz, não que a regra é a ideal.
- **Voltas depois de parar** têm mais combinações do que testei uma a uma, e foi de onde saíram dois defeitos. É o que mais vale observar no uso real.
- **"Fiz" conta a distância prevista.** Quem corre menos e marca "Fiz" recebe um limite maior do que deveria (RN-38, por decisão).
- **Desinstalar perde tudo.** O Perfil avisa. Enquanto roda no Expo Go, apagar o Expo Go também apaga.
- **Só há a versão 1 dos dados.** A primeira mudança de formato é o próximo risco de perda de plano, e deve vir com teste de migração a partir de um estado real.

## Só dá para conferir no iPhone

1. Modo avião em todo o fluxo (CA-33).
2. Teclado: "Continuar" visível, vírgula no teclado decimal, foco no campo com erro.
3. Calendário do sistema no início, no objetivo e em "Mudar a data".
4. Fechar o app de verdade no meio do setup e logo depois de marcar um treino.
5. Deixar aberto de um dia para o outro, com a tela bloqueada à meia-noite.
6. Arrastar a folha, e o gesto de voltar em "Mudar o plano" com algo mudado.
7. Letra do sistema no máximo: corte do número grande e da vírgula.
8. VoiceOver no setup, na marcação e em "Fazer em outro dia".
9. Vibração, e o azul no sol.

VEREDITO: devolvido (P-70, P-71, P-72, P-73, P-74, P-75)
