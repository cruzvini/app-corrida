# 5. QA: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Etapa do SDLC:** testes
- **Código testado:** `f16c6bf`, com o pacote web exportado de novo

**A faixa faz o que as regras pedem, e nada do que é salvo mudou.** Achei um problema, de severidade baixa, que já existia antes desta entrega: não segura a liberação.

| ID | Severidade | O que é |
|---|---|---|
| [P-441](pendencias.md) | baixa | Com letra acima de 100% e o Hoje no fim da rolagem, a seta anda até 39 ao sair de uma semana sem os dias (UX-59). Na letra padrão, não acontece |
| P-431, do Desenvolvedor | baixa | Confirmo: o app segue a RN-95, e o exemplo do protótipo está trocado |

## O que rodei

| Risco | Como | Quanto | Resultado |
|---|---|---|---|
| Mostrar o treino errado do dia | **Teste novo:** toda combinação de 1 a 3 treinos, de 5 tipos, em ontem, hoje e amanhã, contra a RN-94 à RN-97 e a RN-101 | 8.340 dias | passa |
| O mesmo, com planos de verdade | Planos sorteados, com marcações e pausas, começando perto da virada do ano e de 29/02/2028 | 1.500 planos, 62.216 dias | sem erro. Todo dia passado com treino tem sinal, e nenhum futuro diz "sem resposta" |
| Estragar o plano | Vidas sorteadas do motor, semente 41 | 300 | sem erro |
| Perder dado, ou o leitor de tela dizer menos | A versão de antes e a de agora, com os mesmos quatro estados, dia a dia | 252 dias | o que fica salvo é igual. O texto falado só muda de ordem, em dois dias com duas corridas, como a RN-95 manda |
| Regressão | `test:unit` inteiro, sem o teste novo | 1.701 testes | verde |
| | `lint`, `format:check` e `typecheck`, com o teste novo | – | verde |

**Navegador:** Edge, 375 × 667 e 390 × 844, claro e escuro. Nenhum erro nem aviso no console.

## Rastreabilidade

"Exaustivo" é o teste novo, `tests/unit/mobile/estado/faixa.test.tsx`.

| Regra ou critério | Evidência | Resultado |
|---|---|---|
| RN-94, CA-110, CA-111, CA-112, CA-121 | exaustivo, planos sorteados e navegador | passa |
| RN-95, RN-96, CA-116, CA-117, CA-118 | exaustivo; CA-118 também na galeria | passa |
| RN-97 | exaustivo: um nome só, em qualquer situação | passa |
| RN-98, CA-127 | Hoje com aviso e pendentes, rolado até o fim: a faixa acaba em 598 com a barra em 608 (375) e em 775 com a barra em 785 (390) | passa |
| RN-99, CA-122 | antes do início, app fechado e descanso, no app | passa |
| RN-100, CA-124 | detalhe, folha e Plano mostram os km | passa |
| RN-101, CA-125 | exaustivo e a comparação com a versão anterior | passa |
| RN-102, CA-123 | 148 em toda parada, da semana 1 à 10. O texto da semana sem os dias é igual ao de antes | passa |
| CA-113 | marcar, desmarcar, toque duplo e recarregar. Com a gravação falhando, a distância fica e aparece "Não consegui salvar" | passa |
| CA-114 | não vou fazer e voltar para o plano, pela tela | passa |
| CA-115 | app aberto às 23:59 de 28/02, em outra semana: virou para 1/3, voltou a hoje, e o longão ficou sem resposta | passa |
| CA-119 | tirei o leve de sexta e passei o longão para lá, pela tela | passa |
| CA-120 | três treinos no dia, montado a partir do estado do CA-119 e visto na véspera, no dia e depois | passa: a faixa mostra dois; a folha e o leitor, três |
| CA-126 | comparação com a versão anterior; o estado reaberto não muda | passa |
| CA-128 | semana mais cheia, nos dois temas: "32,5" e "42,2" inteiros, vão mínimo de 5,6 em 375 | passa |
| CA-129, UX-79 | em tons de cinza, nos dois temas, ampliado 4 vezes. **O Desenvolvedor não tinha conferido** | passa |
| CA-130, UX-81 | 130 e 200%: nada cortado nem sobreposto | passa |
| UX-72 a UX-76, UX-78 | galeria, app e exaustivo | passa |
| UX-77 | as posições das quatro linhas dos dias são as mesmas antes e depois de marcar | passa |
| UX-80 | toque no desenho pequeno abre a folha; descanso não abre nada | passa |
| DS-49, DS-50, DS-52, DS-56 a DS-58 | medidos no navegador: linhas em 7, 28, 59 e 79; 178 a 130% e 226 a 200% | passa |
| DS-51 | menor vão de 4,6 em 375, com dois "40 min" | passa |
| DS-53 | algarismos, sinal e ícone com o centro em 16 da linha 2 | passa na web. **Falta no aparelho** |
| DS-54, DS-55 | X fino na folha, visto na tela, e no detalhe, lido no código; a figura correndo só é usada na faixa | passa |
| DS-59 | "Descanso" em hoje, 375, escuro: 0,9 até a borda de cada lado | passa, **no limite** |

**Regressão da 003:** CA-94, CA-97 a CA-99 e UX-58, UX-60 e UX-67 continuam valendo, na suíte e, em parte, no navegador. A UX-59 tem a P-441. O plano de teste não tinha plano anterior, então o CA-97 só foi visto na suíte.

**Também tentei:** armazenamento vazio e corrompido, toque duplo num dia, mudança de fuso para +14 e −10, dia do objetivo, plano terminado e 360 de largura (menor vão de 2,5, sem corte).

## Limites

- **Nada em aparelho.** Ver no iPhone: o DS-53, o DS-59, a letra do sistema entre 100 e 130% e o VoiceOver. Na web, a letra é simulada.
- **Vidas sorteadas:** rodei com um plano só nas outras propriedades do arquivo, e a que exige uma proporção de recuperações falhou por falta de amostra. Na suíte, com 2.500, ela passa.
- **Gesto:** movi a faixa pela rolagem do navegador, não com o dedo.
- Na comparação entre versões, um dos quatro estados não chegou à primeira semana na versão antiga: ficaram 7 dias sem par.

VEREDITO: aprovado
