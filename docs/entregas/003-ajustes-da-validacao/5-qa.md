# 5. QA: Ajustes da validação

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** testes

## Rodada 2

**As dez correções funcionam, e não achei regressão.** Sobrou um caminho raro da P-345, que abri como **P-370**, baixa. Nada errado se grava por ele, então não segura a entrega. Código testado: `bed13b1`.

| Pendência | Critérios | O que fiz | Resultado |
|---|---|---|---|
| P-340 | CA-103, UX-63 | 55:00 e 21,1 km: campo, tela única, prévia e plano com 2:06:10. De volta a 10 km, 56:50, ou 55:00 se era a do plano. "Outra" algarismo por algarismo, com vírgula | passa |
| P-341 | CA-104, UX-64, DS-46 | Data, semana mais leve, mover e tirar treino, com a gravação falhando duas vezes, toque duplo ao voltar e meia-noite com a folha aberta | passa. O plano salvo não muda, o botão não sai do lugar, e fica um registro só |
| P-342 | CA-105, UX-65 | Os três objetivos do Perfil até o fim, "Fechar", os endereços digitados à mão e o dia virando com a tela ou a folha aberta | passa. O plano concluído e o comentário continuam iguais |
| P-343 | CA-106, UX-66, DS-48 | Só 3 corridas, no dia do objetivo já feito. Depois, outra data, e voltar atrás | passa: a mesma frase nas três telas, também para o leitor de tela |
| P-344 | CA-107, UX-67, DS-45 | Aberto até 20/01 e de novo em 12/02: faixa, Plano, data nova, semana mais leve, desfazer, semana seguinte e plano recomeçado | passa. Sobram 11 entre dois dias seguidos, e o descanso de verdade continua |
| P-345 | CA-108, UX-68 | Vazio, 0, 5, 9 e 55:99, pelo objetivo e pelo tempo recente, com o voltar da tela e o do navegador | passa, menos a **P-370** |
| P-346 | UX-69 | Setas até os dois limites, pelo teclado | passa: indisponível, com o foco, e volta a valer |
| P-350 | CA-109, UX-70 | Diálogo na web; o do iPhone, na suíte | passa |
| P-351 | – | Os testes de integração com um `npx` de mentira | passa: a variável chega ao comando |
| P-360 | DS-47 | 21,1 km em 25/01, nos dois tamanhos e nos dois temas. Aceitar a data sugerida | passa: título de 509 a 533, e o rodapé começa em 559 |
| P-330 | UX-71 | Li os dois textos no código e rodei as recusas na suíte do motor | passa: iguais aos do `2-ux.md`. Não repeti na tela |

**Regressão**

| O quê | Quanto | Resultado |
|---|---|---|
| Edição sorteada pela loja: meta, distância, tempo, data e sair no meio, com falha e toque duplo ao confirmar | 6.257 pessoas, 4.472 prévias confirmadas | a tela, a prévia e o plano gravado iguais. Só apareceu a P-370 |
| Vidas sorteadas do motor, sementes 21 a 23 | 1.200 | sem erro. A P-361 não apareceu |
| Estados salvos pela 001, pela 002 e pela rodada 1 da 003 | 12 arquivos | treinos iguais, com o mesmo número de planos anteriores e de mudanças. Os sete da 001 e da 002 desfizeram, com o que foi feito mantido. Fecha o `rodada1`, que não valeu na outra rodada |
| Estado antigo reaberto semanas depois | 3 | só a semana nova ganha o dia em que foi detalhada |
| Trocas entre os objetivos (CA-76, 78, 80 e 83), antes do início e desfazer | 5 roteiros | passa |
| Letra a 130 e 200%, em 375: faixa, Plano, folha da data com a falha, objetivo com risco | 5 telas em cada | nada cortado. O risco fica abaixo da primeira tela, e o DS-47 só vale na letra padrão |
| `lint`, `format:check`, `typecheck` e `test:unit` | 1.675 testes, com o meu | sem erro |

**Teste novo:** a P-370 em `telas/mudarPlanoAchados.test.tsx`, em `test.failing`.

**Limites:** P-311, P-312 e o leitor de tela de verdade continuam só no aparelho. Os testes de integração em si pedem Docker. A P-361 e a P-362 continuam abertas, baixas.

Daqui para baixo, o parecer da rodada 1.

**Nenhum plano, marcação ou comentário se perde, e os nove pedidos do usuário funcionam.** Devolvo por três achados médios, todos em volta de "Mudar o plano".

| ID | Severidade | O que é |
|---|---|---|
| [P-340](pendencias.md) | **média** | A meta digitada fica no campo depois de trocar a distância: "Sua meta para 21,1 km", 55:00. Grava 2:06:10 |
| P-341 | **média** | Mudar só a data, ou aliviar a semana, e não conseguir salvar: o Hoje abre sem dizer nada |
| P-342 | **média** | Com o plano concluído, "Mudar o plano" do Perfil é um beco sem saída |
| P-343 | baixa | A data que deixou de caber muda sem o motivo, fora da tela do objetivo |
| P-344 | baixa | Dias com o app fechado, na semana de hoje, dizem "Descanso" |
| P-345 | baixa | Meta apagada vira "Meta de 0:00" na tela única |
| P-346 | baixa | Na web, a seta no limite não se diz indisponível |

**Ordem para corrigir:** P-340 primeiro, porque está no caminho exato de que o usuário reclamou.

## O que rodei

| Risco | Como | Quanto | Resultado |
|---|---|---|---|
| O que a tela diz é o que grava | Edições sorteadas pela loja, com dias vividos, comentários e desmarcados: tela única, rodapé, prévia, plano gravado, registro e desfazer comparados | 5.400 sorteios; cerca de 3.400 prévias confirmadas e desfeitas | nenhuma diferença. A P-340 está no campo da tela, e só apareceu no navegador |
| Mudar o plano | Navegador: as trocas entre os objetivos, com e sem tempo, meta à mão, distância com vírgula e fora do limite, prazo curto, data vencida, antes do início, 28 dias parado, meia-noite, toque duplo, recarregar, voltar do navegador, gravação que falha | 12 roteiros | P-340 a P-343 e P-345 |
| Registro | Navegador e motor: hoje, passado, plano anterior; só espaços, 399, 500 e 600 caracteres, emoji, HTML, palavra de 500 letras, 60 linhas, falha, cancelar, meia-noite com a folha aberta | todas as linhas da RN-85 | passa |
| Marcas da faixa | As nove combinações de previsto, feito e não feito entre corrida e outra atividade, em dia passado, hoje e futuro | 9 estados, 4 dias em cada | passa: marca, lugar, risco e leitor de tela certos |
| Outras semanas | Ida e volta até os limites, com plano anterior, sem objetivo, corrida e caminhada, antes do início e app fechado | 6 planos | passa, menos a P-344 |
| Estados da 001 e da 002 | Os sete arquivos no navegador | 7 | todos os treinos iguais. Seis desfizeram; no `rodada1`, pus o relógio antes do dia salvo, e o caso não vale |
| Registro estragado | 17 formas, de nulo a texto de 20 mil letras | 17 | o plano abre igual em todas |
| Suíte, lint, formatação e tipos | | 1.644 testes | sem erro |

**Testes novos na suíte**

- `estado/previaEGravado.test.tsx`: a comparação da primeira linha, com 150 pessoas (3 s).
- `telas/mudarPlanoAchados.test.tsx`: P-340, P-341 e P-342 em `test.failing`. Passam enquanto o defeito existe e quebram quando ele sair: aí, trocar por `test`.

## Critérios

**N** navegador, **S** sorteio, **T** suíte.

| Critério | Prova | Resultado |
|---|---|---|
| CA-76, 77, 78, 80, 82, 83 | N, S, T | passa |
| CA-79 | N, S | passa: a data fica, com o aviso. A data sugerida, oferecida pelo botão do risco, só na suíte |
| CA-81 | S, T | passa |
| CA-84 a CA-90 | N, T | passa |
| CA-91, CA-92 | S, T | passa |
| CA-93 | N | passa: não sobra nada no armazenamento |
| CA-94, CA-96 | N, T | passa |
| CA-95 | N | passa: a marca vem antes do número, então a barra de abas cobre o número primeiro |
| CA-97 a CA-99 | N | passa, inclusive abrir um treino do plano anterior, comentar, desmarcar e voltar à mesma semana |
| CA-100 | N, T | passa: a frase aparece inteira, sem arquivo. Some em treino feito, passado e de musculação. No Android, só na suíte |
| CA-101 | N, busca no código | passa: verde só no disco, amarelo só como fundo de risco ou erro |
| CA-102 | N, T | passa |
| UX-38 | N | passa, menos com o plano concluído (P-342) |
| UX-39, 40 | T | passa. Não recontei os toques |
| UX-41 a 48 | N, S, T | passa, menos P-340 e P-342 |
| UX-49 a 51, 53, 54, 56, 57 | N | passa |
| UX-52 | T | **falta o aparelho**: o teclado real não existe na web |
| UX-55, 58, 59, 61 | N | passa. Arrasto curto, longo, para os dois lados e vertical simulados no Hoje |
| UX-60 | N | os dias de outras semanas ficam fora do leitor de tela; o leitor de verdade, só no aparelho. P-346 |
| UX-62; DS-36 | N | passa a 130 e 200% em 375, e a 200% em 390 |
| DS-26 a 35, 37 a 44 | N, código | passa no que vi em 375 × 667 e 390 × 844, claro e escuro. DS-41 depende do teclado real |

**Textos:** extraí as frases do `2-ux.md` e procurei no código. Nenhuma falta.

**iPhone:** o código que cria e compartilha o `.workout` não mudou desde a 002. No botão, só entrou o desvio da web.

**Regressão no navegador:** setup do zero, com virada de ano e objetivo em 29 de fevereiro; objetivo no dia, feito e concluído; tirar, encaixar, mover e voltar ao plano; apagar tudo; arquivo ilegível. Sem erro no console.

## Limites

- **Só no aparelho:** P-312 (gesto, borda do Android), P-311 (teclado), VoiceOver, vibração, e as P-200, P-211 e P-222 da 002.
- **Integração** não rodou: pede Docker. Nada nesta entrega mexe no Supabase.
- **Emoji composto** (família, bandeira) conta mais de um para os 500. O `4a-motor.md` já diz isso, e o contador mostra o número certo.
- **Para Segurança (P-304):** o diálogo "Apagar tudo?" fala de plano, marcações e respostas, e não cita os comentários, que também são apagados.

Na rodada 1, foi devolvido por P-340, P-341 e P-342.

VEREDITO: aprovado
