# 5. QA: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Etapa do SDLC:** testes
- **Código testado:** `7d8a7b9`, exportado para a web de novo e comparado com a `main` (`origin/main`), exportada do mesmo jeito

**Os critérios passam, fora as exceções já registradas na P-500 à P-502.** Achei um problema novo, de severidade baixa, que não segura a liberação. Nada do que é salvo mudou.

| ID | Severidade | O que é |
|---|---|---|
| [P-503](pendencias.md) (nova, UX) | baixa | No Hoje, quem precisa rolar para achar "Marcar como feito" pode não ver o "Feito" entrar: ele fica acima da tela. Antes, a faixa aparecia |
| P-502, do Desenvolvedor | baixa | Confirmada, com as faixas de letra. Entre os tamanhos de letra do iPhone, acontece só em 390 com 123,5% |
| P-500, da UX | baixa | Confirmada, com as mesmas medidas do Design |

## O que ninguém tinha visto

### Aviso no topo (CA-138): passa

| Aviso | Obtido |
|---|---|
| Confirmação de "semana mais leve" | inteira. "Feito" na linha do nome, 12 abaixo do bloco |
| Volta depois de pausa, com corrida | sai ao marcar, por regra própria (RN-40) |
| Volta depois de pausa, com outra atividade | fica igual, nada se move, e "Feito" vem abaixo dele |
| Recado "Feito. A mudança que ele tinha causado foi desfeita.", no detalhe | inteiro embaixo da barra, que mostra a situação |
| "Não consegui salvar. Tente de novo.", ao marcar e ao desmarcar | aparece, e a situação volta ao que está salvo |

Foram 34 dias com aviso de volta, em 375 e 390, e também a 200% em 375. "Feito" nunca encostou no bloco.

**O encolhimento de 34 é igual ao da `main`.** Não é desta entrega:

| Ao marcar com a confirmação na tela | `main` | Agora |
|---|---|---|
| Base do aviso, 375 | 149 → 115 | 149 → 115 |
| Linha do treino, 375 | 301 → 267 | 301 → 267 |
| Linha do treino, 390 | 280 → 246 | 280 → 246 |

Sugestão para Produto: a exceção da RN-107 fala em aviso que "entra ou sai"; falta dizer que ele também pode encolher.

### Rótulo mais longo (CA-135): passa

O mais longo que o app gera é "Semana 43 de 53, fase de construção", num plano de 364 dias. Marquei 55 dias desse plano em cada largura, com todas as datas da fase de construção e dias das outras fases. Data, rótulo e "Feito" inteiros, sem se encostar, e a linha não se move.

### P-502, medida de 2 em 2%

| Largura | Letra em que "Não feito" abre linha própria |
|---|---|
| 360 | 112 a 114% |
| 375 | 116 a 120% |
| 390 | 124 a 128% |
| 393 | 126 a 128% |
| 402 e 430 | nenhuma, até 134% |

O iPhone usa 111,8, 123,5 e 135,3% (tabela do React Native). Só 390 com 123,5% cai no caso. Nada é cortado. Concordo com a severidade baixa.

## O que rodei

| Risco | Como | Quanto | Resultado |
|---|---|---|---|
| Marcar o treino errado, ou não salvar | toque duplo, marcar e desmarcar cinco vezes, desmarcar com a linha enchendo, gravação que falha | navegador | o salvo e a tela sempre concordam |
| O "Feito" de ontem no treino de hoje | app aberto na meia-noite, já feito e com a linha ainda enchendo | navegador e teste novo | o treino novo abre previsto |
| Previsto mudar sem querer (CA-144) | captura contra a da `main` | 496 pares, mais 6 de plano concluído e antes do início | idênticos |
| Topo que pula ao marcar | posição antes, durante, depois, ao desmarcar e ao reabrir | 70 dias com treino a 100%, claro e escuro; 19 de 112 a 200% | só a outra atividade a partir de 150% (P-500) |
| Regressão | `test:unit` inteiro, já com os testes novos | 1.744 | verde |

`lint`, `format:check` e `typecheck` verdes.

**Testes novos:**
- `tests/unit/mobile/telas/situacaoNoAlto.test.tsx`: os três tipos de aviso, a gravação que falha e a virada do dia.
- `vagas.test.ts`: 61.506 combinações de largura, sempre no primeiro lugar em que cabe.
- `useSituacaoMostrada.test.tsx`: linha que acaba de encher depois de desmarcar.

## Rastreabilidade

| Regra ou critério | Evidência | Resultado |
|---|---|---|
| RN-103, CA-131, DS-63 | navegador e suíte | passa |
| RN-104, CA-137, CA-139 | corrida, corrida e caminhada, outra atividade, objetivo, dia passado e plano anterior | passa |
| RN-105, CA-136, UX-84 | mesma letra e cor do nome; com dois treinos, inferiores segue com "Marcar". **Se é lido como do treino, só o usuário diz** | passa |
| RN-106, CA-135 | acima | passa |
| RN-107, CA-132, DS-64 | tabela "O que rodei"; também com número de quatro caracteres, como "10,5" | passa, com a P-500 |
| RN-108, CA-133, UX-87 | amostra a cada 40 ms: "Feito" só aparece depois da linha. No detalhe rolado até o fim, também | passa |
| RN-109, CA-134, UX-88 | toque no "Feito" nas duas telas | passa |
| RN-110, CA-140, UX-90 | 14 treinos não feitos; "Não feito" aparece uma vez | passa, com a P-500 e a P-502 |
| RN-111, CA-141, UX-89 | rótulos e anúncios lidos na página; o texto do alto fica fora do leitor | passa. Falta o VoiceOver |
| CA-138 | acima | passa |
| CA-142, UX-85 | 112 a 300%: nada cortado nem sobreposto. Movimento reduzido: sem escala | passa |
| CA-143, DS-60 | cores dos pontos: verde só no disco, cercado pelo topo. Disco e "F" com 18, 0,25 de diferença. Em cinza, lê-se "Feito" | passa |
| CA-144 | tabela "O que rodei" | passa |
| UX-82, DS-61, DS-62 | linha de base com até 0,5 de diferença. Menor folga a 100%: 12 depois da seta e 105 depois de texto. Com letra maior, nunca abaixo de 8 e 12 | passa |
| UX-83 | não vale para "Ioga ou pilates" | P-501 |
| UX-86, DS-65 | barra de 48, 93 ou 117 conforme a letra, igual em toda situação; o voltar não se move | passa |
| UX-91, DS-67 | suíte e captura | passa |
| DS-66 | suíte | passa |

## Limites

- **Nada em aparelho.** Ver no iPhone: a linha de base das fontes, o VoiceOver e o "Feito" perto de "Semana 1".
- A letra grande é simulada, até 300%. O iPhone vai a 357%.
- Arquivo corrompido e versão desconhecida abrem a mesma tela de falha da `main`. Não testei mais que isso, porque a entrega não mexe no que é salvo.

VEREDITO: aprovado
