# 5. QA: pendências do app

- **Rodada:** 1
- **Data:** 2026-12-30
- **Etapa do SDLC:** testes
- **Código testado:** `057d33d`, exportado para a web e comparado com o motor de `005b883`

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

VEREDITO: devolvido (P-607)
