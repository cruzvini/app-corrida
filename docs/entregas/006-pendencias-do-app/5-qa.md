# 5. QA: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** testes
- **Código testado:** `f992d8b`, exportado para a web e comparado com o motor da `main` (`34290b1`)

## Rodada 2

**A P-607 está resolvida, e nada bloqueia.** Perder, adiar ou tirar o primeiro longão da volta dá os longões da `main`: 12 e até 19,5 km no Avançado, 8,5 e até 18 no Intermediário. Achei um resto pequeno do mesmo assunto, nas leves de quem tem 60 anos ou mais ([P-614](pendencias.md), baixa).

### Outros caminhos que encolhem ou inflam o plano

Os dois motores viveram as mesmas ações, e comparei os longões das semanas e dos treinos depois de cada uma.

| O que rodei | Resultado |
|---|---|
| 2.800 pessoas, com objetivo no domingo: pausas de 8 a 29 dias, "Semana mais leve", mover, tirar, desfazer, data, tempo, idade, nível, corridas e distância novas | 2.784 iguais. Em 12, só muda até quando dá para desfazer. Em 4, longão menor: P-614 |
| 2.000 pessoas, com objetivo em qualquer dia da semana, com treino sem resposta no lugar de "não feito" | 1.981 iguais. Em 12, um motor aceita a mudança e o outro recusa; não abri uma a uma. Em 6, a causa é a RN-123, que mudou leves e treinos fortes antes da volta. Em 1, longão menor: P-614 |
| Plano mudado duas vezes, a primeira em cada dia da semana antes da volta e das duas seguintes: 1.680 casos | só difere quem muda antes da volta e depois **baixa o nível** para Iniciante: 7,5 ou 6 km, no lugar de 11. É a RN-123: na `main`, os 11 vinham da leve que a P-602 corrigiu |
| Todas as combinações de longões perdidos nas seis primeiras semanas, e sete de semanas perdidas: 1.680 casos | aos 34 anos, longões e leves iguais. Aos 62, só o Avançado difere: P-614 |

- **Não infla:** com as mesmas mudanças, nenhum longão nem leve ficou maior que o da `main`. Em um dos 6 casos da RN-123, "Desfazer" pegou outra mudança em cada motor, e os planos ficaram com datas diferentes.
- **Quem atualiza o app no meio da volta** com um plano da `main` continua com os mesmos longões.

### O que o Desenvolvedor declarou

| Ponto | Parecer |
|---|---|
| Leitura da UX-105: 13 km na segunda e 11,5 no domingo | **Aceita.** A UX manda contar a corrida prevista com a distância que tem, e a leve de 8 é uma |
| P-613 | **Baixa**, confirmada no app. Achei um caso parecido, também da `main`, e juntei a ela |
| 4 de 400 diferentes ao desfazer | **Confirmado, e é ganho.** A `main` recusa porque as leves da semana também mudaram e o dia delas passou. Agora só o longão muda, e ele ainda não chegou |
| Textos novos sem medida com letra aumentada | **Medidos:** 240 telas, em 375 e 390, claro e escuro, de 100 a 300%. Nada cortado nem fora da largura, e número e unidade sempre juntos (DS-74) |
| Plano salvo por uma prévia da rodada 1 | não chegou à `main`. Sem efeito para quem usa |

### Rastreabilidade

| Critério | Evidência | Resultado |
|---|---|---|
| CA-162, CA-163, CA-166 | motor da `main` ao lado; no app, adiar e tirar, com o app aberto na virada e reaberto | passa |
| CA-164 | suíte; pausas e "Semana mais leve" nas pessoas sorteadas | passa |
| CA-165, UX-103, UX-104, UX-108, UX-109 | navegador, com 11, "11,0", 5, "5,5", "5.5", vazio, 0 e 999 no campo | passa |
| CA-167, CA-168 | navegador e suíte; conferência nova nas pessoas sorteadas | passa |
| CA-169, CA-170 | suíte | passa |
| UX-101, UX-102, UX-106 | mil pessoas: nenhum aviso cita a leve sem o teto como corrida feita nem nega uma feita. Só 25 deles eram do texto novo | passa |
| UX-105 | navegador e suíte | passa, com a P-613 |
| UX-107, DS-70, DS-72 | nenhum código de tela ou rolagem mudou; as medidas são do Design | não repeti |

### Exploratório

- Toque duplo ao confirmar, meia-noite com o app aberto, e fechar e reabrir: uma mudança só, e o mesmo plano.
- Desfazer devolve os longões de antes, e o Plano passa de "prazo curto" para "semana puxada".

### Testes novos

- `acaso.ts` e `invariantes.ts`, nas pessoas sorteadas: nenhum treino forte antes da 3ª semana da volta, leve de até 5 km antes dela (RN-123), e o aviso só cita corrida feita (RN-122).
- Quebrei o código de quatro formas, e em todas algum teste acusou.
- `propriedades.test.ts`: afrouxei a conta de quantos sorteios caem na volta, de um terço para um quarto. Com outra semente, ela falhava por um caso, sem erro no motor.
- Não há teste para a P-614, porque ele falharia hoje.

`lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.858 testes.

**Limites:** os da rodada 1. Nada em aparelho nem em Android, a letra é simulada na web, e não testei com o teclado aberto.

Veredito da rodada 2: aprovado.

---

## Rodada 1

Código testado: `057d33d`, comparado com o motor de `005b883`.

## Resultado

**Devolvo por um bug médio, que esta entrega criou.** Depois da maratona, quem perde ou só adia o primeiro longão da volta passa a ter longões de 5,5 km, e o plano novo de 42,2 km não passa de 8,5 (na `main`, 12 e 19,5). O resto passa, com pendências baixas.

| ID | Severidade | O que é |
|---|---|---|
| [P-607](pendencias.md) (nova, Produto) | **média** | O teto das leves derruba o limite do longão na virada (RN-39), contra a RN-112 |
| P-608 (nova, Design) | baixa | "Não feito" fora da vista com letra acima de 200% |
| P-609 (nova, Desenvolvedor) | baixa | No dia do objetivo já feito, a edição e a prévia discordam. Igual na `main` |

### Severidade das que o Desenvolvedor abriu

| ID | Severidade | O que medi |
|---|---|---|
| P-602 | baixa | **Objetivo no domingo: nunca. No sábado: 1 dia. Na segunda: 6 dias.** Nesses dias, trocar qualquer resposta que refaz o plano leva a leve de 5 para 11 km e adianta os treinos fortes em uma semana. Igual na `main`. Os fortes contrariam a RN-65 |
| P-603 | baixa | Passa do teto em 12 a 19% das mudanças entre semanas, sempre no lugar de outra leve: mais 1,5 ou 3 km |
| P-604 | baixa | Só texto. Confirmei 38, 51,5 e 65 km com a data sugerida |
| P-605 | baixa | As mesmas 3 em 1.500, nos dois motores. Nenhum treino a fazer sai errado |
| P-606 | baixa | Há um segundo caso real: 40 min, de 125 a 129% |

Como a rodada 2 vai abrir pela P-607, vale resolver nela também a P-602, que é da mesma regra, e as correções de texto (P-601, P-604 e P-606).

## Lacunas que o Desenvolvedor declarou

| Lacuna | O que rodei | Resultado |
|---|---|---|
| CA-159 só com "Corrida e caminhada" | 35 treinos dos 8 tipos de corrida, marcados como feitos, em 375 e 390, em oito letras de 100 a 200%: 560 medidas. Mais "Corrida e caminhada" de 1 em 1%, de 100 a 134%, também em 360 | a linha do treino se move **0** em todas |
| Só quatro outras atividades | as **sete**, feitas e não feitas, nas mesmas larguras e letras: 224 medidas | inteiras, à direita, sem se encostar |
| Escuro visto em parte | um quarto das medidas acima no escuro. Situação, folha da prévia, Plano com a mudança e com ela desfeita, nos dois temas | igual ao claro. Menor contraste: 4,6, no botão vermelho; "Desfeita", 17,3 |

## Rastreabilidade

| Regra ou critério | Evidência | Resultado |
|---|---|---|
| RN-112, CA-145 a CA-147 | suíte; 25 mil planos nos dois motores: só as leves mudam, só depois de mais de 10 km, só em Intermediário e Avançado | passa no plano recém-criado. **P-607** depois da virada |
| RN-113, CA-149 | suíte, com conferência nova em 2.500 planos por execução | passa, menos a **P-607** |
| RN-114, CA-148 | teste novo: objetivo em cada dia da semana, 14 dias de mudança, com virada do ano e 29 de fevereiro | o teto vale sempre. P-602 antes da volta; **P-607** no primeiro longão |
| CA-150 | suíte e os 25 mil planos | passa |
| RN-115, CA-151, CA-152 | suíte, com os dois estados gravados pelo motor anterior | passa |
| RN-116, CA-153 a CA-155, UX-96 | teste novo no motor e na tela, com pessoas sorteadas | passa |
| RN-117, CA-156, UX-95, DS-73 | navegador nos dois temas, também depois de fechar e reabrir | passa |
| RN-118, CA-157, UX-92 a UX-94 | teste novo: todo texto da prévia, em pessoas sorteadas. Plano novo, no navegador e na suíte | passa |
| RN-119, CA-158, UX-83, UX-85, DS-71 | 1.312 medidas de lugar. Menor folga: 7,4 depois do número, com 0,5 de tolerância | passa. Na outra atividade, a linha própria aparece desde 160% com "Feito" |
| CA-159 | tabela acima | passa |
| RN-120, CA-160, UX-97 a UX-100, DS-68 a DS-70 | 270 casos de "Marcar", em três larguras, até 300%; 96 de "Não vou fazer" | passa até 200%. Acima, P-608 |
| DS-72 | navegador | passa |
| RN-121, CA-161 | commit `98ffef8` separado: nenhum teste mudou, e os 653 do motor passam | passa |

## Exploratório

| Risco | Resultado |
|---|---|
| Não salvou ao marcar | avisa, nada é gravado, a tela não se mexe, e a segunda tentativa grava e rola |
| Toque duplo; marcar e desmarcar três vezes | o salvo e a tela concordam, e desmarcar não rola |
| Meia-noite com a linha enchendo | o treino fica feito no dia certo, e o novo abre previsto |
| Movimento reduzido | sem percurso |
| Campos novos estragados no que está salvo (oito formas) | recusados, como os outros campos. A ausência deles é aceita |
| Pessoas sorteadas depois de um objetivo longo | 1.500 vidas de 40 ações: 1 falha, a P-609 |

## Testes novos

- `voltaDasLeves.test.ts`: o teto em cada dia da volta, com o objetivo em cada dia da semana.
- `invariantes.ts`: a leve do descanso não passa da semana anterior (RN-113).
- `acaso.ts`: o longão escrito é o maior que está na semana (RN-116).
- `telas/previaAoAcaso.test.tsx`: prévia nunca no passado, confirmação nunca no presente, e o longão da lista.

Quebrei o código de seis formas, e em todas algum teste acusou. `lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.812 testes. Não há teste para a P-607: o resultado certo depende de Produto.

## Limites

- **Nada em aparelho nem em Android**, e o E2E só roda na CI. A lista "Validar no iPhone" do Desenvolvedor continua valendo.
- A letra grande é simulada na web.
- Leitor de tela: conferi os textos, e não a leitura.

Veredito da rodada 1: devolvido (P-607). O da rodada 2 está na última linha.

VEREDITO: aprovado
