# 5. QA: Meu plano no celular

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** testes

## Rodada 3

**A P-130 está corrigida, e nada de médio para cima apareceu.** P-120, P-130, P-131 e P-133 conferidas e fechadas. Três achados baixos ficam para depois da entrega.

| ID | Severidade | O que é |
|---|---|---|
| [P-140](pendencias.md) | baixa | Avançado depois da maratona: de 25 para 62 km, com dois treinos fortes, na primeira semana de volta. É o que a regra diz |
| P-141 | baixa | Plano: "longão de 8 km" numa semana em que ele já baixou ou saiu. Vem da rodada 1 |
| P-142 | baixa | Plano: mudança desfeita aparece como se valesse |

| O que rodei | Quanto | Resultado |
|---|---|---|
| Oráculo, depois de outro plano | 55 mil planos | nenhuma diferença |
| Oráculo, primeiros planos | 10 mil | nenhuma |
| Oráculo, da marcação ao plano (novo na CI): a pessoa faz o objetivo, e ele recalcula, dos treinos marcados, a corrida que levanta o teto | 1.000 pessoas, até 4 planos cada, no dia seguinte e no meio da recuperação | nenhuma |
| O oráculo pega defeito? | 7 erros plantados na regra nova | os 7 |
| Plano C, lido da tabela de Produto por um roteiro meu, e os itens embaixo dela (CA-42) | 12 linhas | 12 batem. Com o motor da rodada 2, saem os valores entre parênteses |
| Vidas ao acaso | 300 do meu roteiro e 300 da suíte | nenhum defeito; um alarme do meu roteiro era falso |
| Estado gravado pelas rodadas 1 e 2 | 250 vidas de cada, e uma de cada no navegador | abre, muda e desfaz, com o passado igual |
| Suíte, lint, formatação e tipos | 1.050 testes | sem erro |

**P-130 pela tela**, Intermediário: 21 semanas até 7 nov, primeiro longão de 12 km, e S2, S4 e resumo com as frases de 2-ux.md. Com 1º ago, avisa e oferece 7 nov ou 16 km. Na segunda da volta, Hoje e Plano dizem 12 km, sem ajuste nem aviso; mover ou aliviar um treino ali também não cria aviso falso. **P-131:** "Recomeçar do meu ponto de hoje" em 303 × 96, e o botão de risco em 303 × 100, dentro do bloco; vale até em 320 × 568. **P-133:** "O longão de domingo, 28 fev, fica 5 km maior…". **P-120:** campo e ajuda juntos na tela em todos os tamanhos. **Percurso completo** nos dois temas, sem erro no console nem pedido à rede.

**Maratona depois de maratona, com olho de corredor:** o do Intermediário está **bom**: 20 km por três semanas, 36 na volta, longão de 12 a 30 em 15 semanas, com três descargas. O do Avançado está **aceitável**: 16 semanas e rampa certa até 32, mas a volta é brusca (P-140). Nos dois, há corrida de 5 km no dia seguinte à maratona se a pessoa aceitar "Hoje"; dias sem correr já estão em "Depois desta entrega".

### O que conferir no iPhone (lista final)

1. Calendário do sistema no início, no objetivo e em "Mudar a data".
2. Teclado: "Continuar" visível, vírgula no decimal, foco no campo com erro. Em "Corri e não marquei", a ajuda à vista com o teclado aberto.
3. Letra do sistema no máximo: número grande, vírgula, links e botões de risco em duas linhas.
4. Folhas: arrastar, tocar rápido duas vezes, e o gesto de voltar em "Mudar o plano" com algo mudado.
5. Fechar o app de verdade no meio do setup e logo depois de marcar.
6. Aberto de um dia para o outro, com a tela bloqueada à meia-noite.
7. Modo avião em todo o fluxo (CA-33). No Expo Go, abrir com rede e só então desligar.
8. VoiceOver no setup, na marcação e em "Fazer em outro dia".
9. Vibração, e o azul no sol.
10. Plano gravado numa versão anterior mantém os longões que tinha. Para receber a regra nova, mudar uma resposta em "Mudar o plano".

Android só com um app instalado (P-42). VEREDITO da rodada 2: devolvido (P-130). O desta está na última linha.

## Rodada 2

**As 28 pendências corrigidas estão corrigidas.** Nenhuma voltou, e não achei regressão. Um achado médio novo reabre a rodada: é da regra, não do código.

| ID | Severidade | O que é |
|---|---|---|
| [P-130](pendencias.md) | **média** | Depois de uma prova longa, três semanas de 5 km e, na quarta, longão de 26, 30 ou 32 km, sem aviso que fale disso. É o que recebe quem aceita o que vem preenchido |
| P-131 | baixa | Letra a 200%: "Recomeçar do meu ponto de hoje" sai da tela |
| P-132 | baixa | "Semana mais leve" nas etapas 3, 7 e 8: o antes e o depois têm o mesmo texto |
| P-133 | baixa | O RK-7 diz "O longão" sem dizer qual, com dois na semana |
| P-134 | baixa | "Maior longão" da data nova conta semana que passou parada |

**Se for preciso escolher:** só a P-130 justifica a rodada. Ela só alcança quem terminar uma prova acima de 30 km, e há contorno, mas é treino errado no caminho padrão. As outras quatro cabem depois.

### O oráculo

Refeito a partir do texto de Produto, e não do código. **O Desenvolvedor não tinha mexido nele.** Agora cobre teto do longão inicial, corrida marcada no app, etapa em que a pessoa está, pausa, recuperação e fases contadas depois dela.

| Varredura | Planos | Diferenças |
|---|---|---|
| Primeiros planos | 21 mil | nenhuma |
| Depois de outro plano: objetivo de 1 a 100 km feito há 1 a 24 dias, com e sem pausa | 105 mil | 3, um caso só |
| Planos novos criados no meio de vidas ao acaso, inclusive nos primeiros 28 dias | cerca de 6 mil | nenhuma |
| Pega defeito? | 6 erros plantados nas regras novas | os 6 |

- **As 3 diferenças** eram perna no domingo da recuperação, na véspera do ritmo do objetivo. O Desenvolvedor achou o mesmo por conta própria e corrigiu durante o meu teste (`80188f9`). Rodei de novo 30 mil planos na versão corrigida: nenhuma.
- Essa correção tira o ritmo do objetivo de toda segunda depois da recuperação, com perna ou sem. É uma leitura a mais da RN-25, pelo lado seguro. Aceitei.
- `oraculo.test.ts` tem um teste novo na CI: 800 planos depois de outro.

### O que retestei

**O** oráculo, **V** vidas ao acaso, **N** navegador, **S** suíte, **M** motor em roteiro próprio.

| Pendência | Prova | Resultado |
|---|---|---|
| P-70, CA-34 | O exemplo da RN-41 pela tela: 7 semanas, três com quatro leves de 5, longões de 12. S2, S4, resumo, Hoje e Plano dizem o mesmo (N, O) | passa; ver P-130 |
| P-71, CA-35 | Segunda 8, quarta 5,5, sexta 5,5, domingo 8,5, com aviso (N, V) | passa |
| P-72, CA-36, UX-12 | Oito datas novas numa quarta. O número da primeira linha é o das linhas de baixo, inclusive antes do início do plano (N, V) | passa |
| P-73, CA-37, UX-13 | Três toques até o treino antigo, desmarcar baixa de 71 para 66 km e fica assim ao reabrir (N, V) | passa |
| P-74, CA-38 | Some ao mover, aliviar, trocar a data e o plano. Continua depois de marcar outro treino. O registro fica (N, V) | passa |
| P-75, CA-39 | 37 dias e data para a semana seguinte: só leves de 3. 15 dias: parte de 5,5, que é 70% de 8,5. Nenhuma mudança trouxe treino forte (N, V) | passa |
| P-76 | Longão de domingo feito ou sem resposta: segunda avisa, e o encaixe oferece quinta. Não feito: segunda volta a valer (M) | passa |
| P-78 | 200 combinações de nível, distância e tempo: a data sugerida tira o aviso (M) | passa |
| P-79 | Relógio de verdade, 0 a 450 ms entre os toques: a folha fica. Nas opções, 60 a 400 ms: idem. 25 idas e voltas em ritmo de gente, sem falha (N) | passa |
| P-81 | As nove etapas (V) | passa; ver P-132 |
| P-83 | Avançado com 30 km: 18 no primeiro plano e ao trocar a idade em quatro datas (M) | passa |
| P-84, CA-41, UX-14 | Os dois caminhos. Com 10 km informados, o plano parte de 10 e o aviso sai (N) | passa |
| P-90, CA-40, UX-11 | S1, Perfil e "Apagar tudo?". As frases proibidas foram procuradas em cerca de 20 telas (N) | passa |
| P-91 | Os dois casos da pendência, na suíte; li a correção (S) | passa |
| P-92, P-93 | 15 endereços estranhos: a tela abre ou volta ao Hoje. `/_sitemap` não lista nada (N) | passa, com a nota abaixo |
| P-44, P-80, P-99, P-100, P-110, UX-15 a UX-17 | Textos lidos nas telas (N) | passa |
| P-111 a P-115 | Capturas em 375 × 667 (N) | passa |
| P-94, P-95, P-97 | Lidos | passa |

**Nota da P-93:** depois de mexer em `app.json`, a exportação comum reaproveita o cache do Metro e ainda mostra o mapa de rotas. Com `--clear`, sai certo. Foi assim que testei.

### Regressão

- **Vidas ao acaso:** cerca de 1.100 pessoas e mais de 50 mil mudanças, 377 delas já na versão corrigida. Incluem concluir, recomeçar, pausar e mudar de novo. Nenhum defeito.
- **Dado da rodada 1:** 400 vidas gravadas com o motor antigo abrem no novo com o passado igual e o mesmo plano. Todas mudam e desfazem.
- **Navegador:** setup, marcar, mover, mudar a data, mudar o plano, desfazer, apagar, os 24 dados estragados da rodada 1, disco cheio, fuso, 29 de fevereiro e folha aberta à meia-noite. Nenhum erro no console.
- **Letra:** 100, 140 e 200%, claro e escuro, com as telas novas. Só a P-131.
- **Suíte:** 1.020 testes, lint, formatação e tipos sem erro.

### Os planos que vêm depois de um objetivo

Li quatro inteiros.

| Depois de | Plano novo | Com olho de corredor |
|---|---|---|
| 5 km, do zero | 10 km em 14 semanas | **Bom.** Uma semana leve, longão de 5 a 9,5 sem pressa, progressivo só da 7ª em diante |
| Meia, Intermediário | 10 km em menos tempo, 16 semanas | **Bom.** Duas semanas leves, qualidade só na terceira. Monótono: longão de 15 em todas as semanas de carga. Seguro, mas não ensina nada novo |
| Maratona, Intermediário | sem objetivo | **Bom.** Três semanas de 20 km e volta em 14 de longão, longe dos 54 km que fazia |
| Maratona, Avançado | maratona de novo | **Não.** De 25 para 76 km numa semana, com 32 no domingo. Nenhum treinador faria. É a P-130 |

A recuperação está certa em tamanho e conteúdo. O que falta é a rampa depois dela, quando o objetivo novo também é longo.

### Não coberto

- Nada em iPhone: a lista da rodada 1 continua valendo, mais o teclado em "Corri e não marquei" (P-120).
- P-91 com disco lento de verdade: só na suíte.
- P-120, P-121 e P-122 seguem com a leitura adotada. Conferi que o app faz o que elas dizem; a decisão é de UX e de Produto.

---

# Rodada 1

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

A lista atual está na Rodada 3.

1. Modo avião em todo o fluxo (CA-33).
2. Teclado: "Continuar" visível, vírgula no teclado decimal, foco no campo com erro.
3. Calendário do sistema no início, no objetivo e em "Mudar a data".
4. Fechar o app de verdade no meio do setup e logo depois de marcar um treino.
5. Deixar aberto de um dia para o outro, com a tela bloqueada à meia-noite.
6. Arrastar a folha, e o gesto de voltar em "Mudar o plano" com algo mudado.
7. Letra do sistema no máximo: corte do número grande e da vírgula.
8. VoiceOver no setup, na marcação e em "Fazer em outro dia".
9. Vibração, e o azul no sol.

VEREDITO: aprovado
