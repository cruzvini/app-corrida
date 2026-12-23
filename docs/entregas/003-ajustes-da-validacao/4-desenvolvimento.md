# 4. Desenvolvimento: Ajustes da validação

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento
- **Partes:** motor em [`4a-motor.md`](4a-motor.md), componentes em [`4b-visual.md`](4b-visual.md) e, aqui, estado e telas. O que está nos dois primeiros não se repete.
- **Dependência nova:** nenhuma.

## Rodada 2

As dez pendências pedidas estão corrigidas: P-340 a P-346, P-350, P-351 e P-360. Nenhuma dependência nova.

| Pendência | O que mudou | Onde |
|---|---|---|
| P-340 | A meta é da última distância **válida**. Outra válida a troca; "Outra" em branco ou com número que não vale, não. O leitor de tela ouve a meta nova depois da frase do rodapé, sem uma calar a outra | `edicao.ts` (motor), `loja.ts`, `TelaObjetivo.tsx` |
| P-341 | `aplicar` e `naoFazer` agora gravam antes de mostrar, como a prévia do plano. A folha só fecha se salvou; senão, a tarja entra no rodapé e o mesmo botão tenta de novo. Enquanto salva, ela não fecha | `loja.ts`, `FolhaDeMudanca.tsx` |
| P-342 | Perfil e Plano usam o mesmo rótulo e o mesmo caminho | `TelaPerfil.tsx`, `TelaMudarPlano.tsx` |
| P-343 | O motivo sai da mesma conta nas três telas | `estado/telas/mudarPlano.ts` |
| P-344 | A semana guarda o dia em que ganhou treinos ([ADR 0266](../../decisions/0266-a-semana-guarda-quando-ganhou-treinos.md)). Campo opcional, sem migração | `virada.ts`, `consultas.ts` (motor), `faixa.ts`, `plano.ts` |
| P-345 | Ao sair da tela, meta apagada ou incompleta volta à última válida. Vale também no tempo recente | `metaAoSair` (motor), `loja.ts` |
| P-346 | O atributo vai direto no elemento: o `Pressable` da web o apaga | `acessibilidade.ts` |
| P-350, P-351 | Texto novo nos dois diálogos; variável no comando do Supabase | `textos/telas.ts`, `globalSetup.ts` |
| P-360 | O risco fica embaixo da data | `TelaObjetivo.tsx` |

**Testes.** Cada um falha com o código da rodada 1: conferi voltando `apps` e `packages` para 66d27b6.

| Critério | Teste |
|---|---|
| CA-103 a CA-106, CA-108, DS-47 | `telas/mudarPlanoAchados`; o da P-341 mudou, porque agora a folha fica aberta em vez de o Hoje avisar |
| CA-107 | `rules-engine/faixa` e `estado/telas`; e o sorteio de vidas compara cada dia da faixa com os dias em que o app abriu |
| CA-109 | `telas/replanejar` e `telas/appleWatch` |
| UX-69 | `componentes/acessibilidade`, e o navegador |
| P-351 | **sem teste na suíte**: os de integração pedem Docker. Provei com um `npx` de mentira, que recebe a variável com a correção e não recebe sem ela |

**No navegador**, em 375 × 667 e 390 × 844, claro e escuro, sem erro no console. Olhei as capturas:

- P-360: em 375, o título do risco vai de 509 a 533, e o rodapé começa em 559.
- P-341: a tarja vai de 558 a 589 na folha da data, em 375. Os botões não saem do lugar em nenhuma das três folhas.
- P-344: "App fechado" em 11 não encosta no vizinho, com quatro dias seguidos.
- P-346: `aria-disabled="true"` no limite, com o foco na seta, e o atributo sai quando ela volta a valer.

**Leituras que adotei**

| Ponto | Leitura |
|---|---|
| Meta de volta à distância do plano | se a pessoa só abriu "Outra" e voltou, a digitada continua, porque a distância não trocou |
| "Última válida" | a que estava no campo quando ela começou a digitar. Sair do campo com uma meta inteira faz dela a última |
| Distância que falta ou não vale | a linha da tela única não mostra meta |
| Setup do primeiro plano | não mudou: lá não há plano de onde a meta voltar |

**Limites:** o iPhone de verdade continua na P-312: leitor de tela, fila de anúncios e a folha da data com o calendário do sistema.

**Achei e não mexi:** P-361 e P-362, baixas, que já existiam.

**Comandos:** `lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.674 testes. Pacotes de iOS e web exportados, a web com `--clear`.

Daqui para baixo, o parecer da rodada 1.

## O que mudou

| Assunto | Como ficou | Onde |
|---|---|---|
| Mudar o plano | Uma entrada, uma tela, a resposta e a prévia. A folha de três opções, a lista com "Editar" e o "Salvar" saíram | `telas/mudarPlano`, `estado/telas/mudarPlano.ts`, `textos/mudarPlano.ts` |
| Tempo recente | É a mesma tela, começando por essa resposta. "Mudar outra coisa" leva ao resto | `TelaTempoRecente.tsx` |
| Confirmar | A linha acima do botão, o título, o botão e o que é gravado saem da mesma conta do motor (`efeitoDaEdicao`) | `loja.ts` (`preverEdicao`) |
| Salvar | Registro e prévia **gravam antes de mostrar**. Se falhar, a folha ou a prévia fica aberta, com tudo nela | `loja.ts` (`gravarEMostrar`) |
| Hoje | "Desmarcar" no lugar de "Marcar", também nos pendentes; "Como foi?"; faixa com todas as semanas; a aba Hoje, tocada de novo, volta a hoje | `telas/hoje`, `estado/telas/faixa.ts` |
| Detalhe | "Como foi?", desenho da atividade e "Desmarcar" num "Não fiz" que passou, inclusive de plano anterior | `telas/detalhe` |
| Apple Watch na web | O botão do iPhone, que só explica. No Android, nada | `NoAppleWatch.tsx` |
| Erro | "Não consegui salvar" e "Não consegui montar" em amarelo | `AvisoDeErro.tsx`, `avisos.tsx` |

## Critérios

Os testes ficam em `tests/unit/mobile/telas`, salvo indicação. "Motor" é o `4a-motor.md`.

| Critério | Teste |
|---|---|
| CA-76 a CA-83 | `mudarPlano`, e a conta no motor |
| CA-84, CA-85 | `registro`, `hoje` |
| CA-86 a CA-90, CA-93 | `registro` |
| CA-91, CA-92 | `mudarPlano`, e todos os caminhos no motor |
| CA-94 | `estado/telas`: as quatro combinações de corrida e outra atividade |
| CA-95 | navegador: marca acima do número, em qualquer ponto da rolagem |
| CA-96 | `hoje` |
| CA-97 a CA-99 | `registro` |
| CA-100 | `appleWatch` |
| CA-101 | `tema/contraste`, e no código o verde só existe no sinal, e o amarelo, na tarja e no bloco |
| CA-102 | motor, e no navegador com quatro arquivos da 001 e da 002: abriram e desfizeram |

**Toques contados no app**, de "Mudar o plano" até confirmar: melhorar o tempo, 5, com ou sem tempo recente; informando no caminho, 8; data, 4; semana mais leve, 3; corridas por semana, 5. São os do `2-ux.md`.

## Conferido no navegador

No app exportado, contra o protótipo, sem erro no console.

- **375 × 667 claro:** as cinco tarefas, dia só de força, corrida mais força, não feito com outro previsto, comentário de 500 caracteres, Apple Watch, planos da 001 e da 002, e as semanas até o começo do plano anterior e até o objetivo.
- **375 escuro e 390 × 844:** força prevista e feita, pendentes; no 390 escuro, mudar o plano inteiro.
- **Letra:** 130% no claro e 200% no escuro, em 375: Hoje, mudar o plano, prévia, folha, faixa e detalhe. Nenhum texto cortado.
- **Medidas em 375**, somando os 20 de área segura que a web não tem: "Deixar a semana mais leve" termina em 658; "Sua corrida hoje", com o objetivo mudado, em 553; data de 417 a 511; setas na mesma altura nas cinco paradas em que medi.
- **Achei e corrigi olhando:** os campos do tempo nasciam atrás do rodapé em 375 (a tela rola até eles); "Comentar" ficava recuado sob a corrida que saiu do dia, que não tem ícone.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| "Hoje não tem corrida." quando a corrida de hoje saiu do plano | a frase não aparece: a corrida ainda está no dia, riscada |
| "Não volta do zero", no recomeço | também some se o plano novo passa a corrida e caminhada e o de agora não era: "com corrida e caminhada" |
| 28 dias sem correr, mas a pessoa informou uma corrida | a prévia não diz que ela não corre |
| Riscos na tela do objetivo | os que a mudança criou e, sempre, o prazo. Os outros já existiam |
| "Não muda:" | lista tudo o que ficou igual, inclusive objetivo, tempo e meta |
| "Corri e não marquei", voltar | em branco, sai direto; com algo digitado, pergunta (muda o que a P-84 fazia) |
| Tempo digitado pela metade | sobrevive a voltar e reabrir. "Ver o que muda" na tela única não o conta |
| Semana que passou, no leitor de tela | diz o que foi feito, e não o previsto |

Os textos que não estavam no `2-ux.md` são três, na P-331.

## Limites

- **Nada em aparelho:** gesto, teclado, leitor de tela e vibração continuam na P-312. O gesto da faixa foi simulado na galeria (4b), e não de novo no Hoje.
- **Folha da data e da semana mais leve:** fechavam e gravavam depois. Mudou na rodada 2 (P-341).
- **Android:** o diálogo de data é do sistema e não mostra "Entra junto com o que você já mudou."
- **Voltar do segundo plano no mesmo dia** mantém a semana em que a pessoa estava. Só abrir o app de novo ou virar o dia volta a hoje.
- **Plano concluído** continua sem faixa, como antes: as semanas dele estão no Plano.

## Comandos

`lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.640 testes. Pacotes de web e iOS exportados.

VEREDITO: aprovado
