# 5. QA: Blocos, .workout e cores

- **Rodada:** 1
- **Data:** 2026-12-23
- **Etapa do SDLC:** testes

**Nenhum treino errado e nenhum plano perdido.** O motor, a passagem do plano da 001 e a coerência entre tela, desenho e arquivo passaram em varreduras grandes. Devolvo por dois achados médios, os dois em volta do treino: uma mudança de meta que o app não sabe dizer e a cópia para o Apple Watch, apagada cedo demais.

| ID | Severidade | O que é |
|---|---|---|
| [P-240](pendencias.md) | **média** | "Voltar à sugestão", ou redigitar o mesmo tempo, muda a meta e confirma com "Pronto." e mais nada. No registro, a mudança fica sem frase |
| P-244 | **média** | A cópia do treino é apagada no instante em que a folha fecha. Risco provável, sem prova no aparelho |
| P-241 | baixa | Pace cortado em 15:00 ou 2:30 vira "Ritmo da meta" em "Completar", e alerta fora da faixa no arquivo |
| P-242 | baixa | Data e tempo juntos: a nota do longão culpa o ritmo pelo que foi a data |
| P-243 | baixa | "Como fazer" novo em treino feito antes da atualização fala do que ele não tem |

**Se for preciso escolher:** a P-244 vem primeiro, e antes de o usuário testar no relógio. Do jeito que está, um teste que falha não diz se o relógio recusou o formato ou se o arquivo já tinha sumido.

## O que rodei

| Risco | Como | Quanto | Resultado |
|---|---|---|---|
| Plano da 001 aberto na 002 | O motor da 001 e o da 002, lado a lado, com o mesmo estado e as mesmas ações: abrir dias depois, marcar, mover, tirar, aliviar, mudar a data, desfazer | 1.357 estados, 3 sorteios, cerca de 33 mil passos | mesmos dias, tipos, distâncias, repetições, situações e registro. As diferenças que sobraram são do meu roteiro ou da nota "Era" que a P-202 corrigiu. Deixei de fora 143 estados com objetivo acima de 10 km no histórico, em que a RN-65 muda o plano de propósito |
| O mesmo treino em cinco lugares | Leio de volta o que está escrito no Hoje e no detalhe, e comparo com as raias, a linha solta e o `.workout` lido por fora do motor. Conta repetições, trotes, zonas, paces e alertas | 6.400 planos, cerca de 380 mil corridas, os 8 tipos | só a P-241 |
| O teste acima pega defeito? | 6 erros plantados numa cópia | | os 6 |
| Tempo recente no meio do plano | Pico recalculado por mim; o plano com e sem a mudança, vivido por 45 dias | cerca de 1.000 mudanças | a semana atual nunca muda; com o mesmo pico, o plano inteiro fica igual |
| Oráculo de Produto | Li as mudanças que o Desenvolvedor fez nele contra as RN-60 a 66: corretas | 12 mil planos por varredura e 200 vidas | nenhuma diferença |
| Vidas ao acaso, com o tempo mudando no meio | | 340 pessoas, cerca de 21 mil ações | nenhum defeito |
| Suíte, lint, formatação e tipos | | 1.289 testes | sem erro |

**Teste novo na suíte:** `tests/unit/mobile/textos/mesmoTreino.test.ts`, com 150 planos (9 s). Ele pula os casos da P-241 até a correção.

**Não rodou aqui:** o teste de integração pede Docker. Nada nesta entrega mexe no Supabase.

## Tempo recente, pela tela

| Situação | Resultado |
|---|---|
| Do detalhe ao mesmo treino com pace, "Desfazer" ali, e de novo com "Outra" (7,5 km) | passa; o plano volta igual |
| Vindo do Perfil e de "Mudar o plano"; tirar; cancelar a retirada | passa: o tempo volta ao campo |
| Meia-noite com o campo pela metade | passa: o que foi digitado fica |
| Dois toques em "Usar este tempo" | uma mudança só |
| Sair com algo digitado, voltar do navegador, recarregar | pergunta antes; recarregar descarta |
| Semana mais leve e depois tempo; desfazer o tempo | a semana continua mais leve |
| Tempo, meta e data de uma vez | três frases certas; a nota do longão erra (P-242) |
| 18 entradas estranhas (vazio, "0:99", vírgula, letras, negativo, 25 h) | erro claro ou tempo certo |
| Meta: voltar à sugestão; redigitar o mesmo tempo | **P-240** |
| S2: fechada, aberta vazia, pela metade, "Começando do zero" e volta | passa |

## O `.workout` (RN-70 a 76)

A seção foi vista com a plataforma trocada numa cópia do código, fora do repositório.

- **Quando existe:** corrida prevista, de hoje em diante. Some em treino feito, passado e em outra atividade, e volta ao desmarcar. Na web, não aparece.
- **Texto e alerta** batem em todos os treinos sorteados. Treino aliviado mostra "Este treino mudou no plano." e exporta `live-run-leve-5-km`; treino que só mudou de dia usa o texto normal.
- **Compartilhar ou cancelar:** tela e rolagem iguais, um arquivo só com dois toques. A falha aparece sem rolar, e o toque seguinte tenta de novo.
- **Conteúdo:** o leitor dos testes recusa campo desconhecido. Só há identificador, nome, passos e alertas.
- **A cópia apagada no fechamento (P-244):** a biblioteca passa à folha o endereço do arquivo, e avisa só que ela fechou. Com as cópias que ela mesma cria, espera o compartilhamento seguinte para apagar. O mais seguro sem guardar: apagar cerca de 1 min depois, antes de cada nova cópia, ao abrir o app e em "Apagar tudo".

## Critérios

**T** suíte, **V** varredura, **N** navegador.

| Critério | Prova | Resultado |
|---|---|---|
| CA-50, 51, 58, 60 | T, V | passa |
| CA-52 | T, N | passa no detalhe; no Hoje, vale a P-210 |
| CA-53 | T, N | passa; a exceção é a P-241 |
| CA-54 | T, N | passa: 5 passos, e a oferta não pede nada |
| CA-55 | T | passa |
| CA-56, 57 | V, N | passa, com três planos da 001 abertos na tela |
| CA-59 | T, V | passa |
| CA-61, 62 | T, N | passa |
| CA-63 | T | passa; a P-244 muda quando a cópia some |
| CA-64 | T, N | passa |
| UX-20, 21; DS-15 | N | progressivo de 6 km sobra 103 com pace e 106 sem; intervalado 99; limiar 107. Número com vírgula tira 8, e a semana em segunda linha, 21. Tudo em 375 × 667, com 20 de área segura |
| UX-22, 23, 25 a 29, 33 | T, V, N | passa |
| UX-24 | T, N | passa, menos em treino antigo (P-243) |
| UX-30 | T, N | passa |
| UX-31 | T, N | falha só na P-241 |
| UX-32, trocado pela P-220 | T | passa |
| DS-01, 19 | busca no código e leitura das imagens | nenhum azul; ícone vermelho e branco |
| DS-02, 03, 05 | T, N | passa |
| DS-04, 06, 08, 12, 13, 16, 17, 18 | N | passa. A barra de status só se vê no aparelho |
| DS-07 | N | 6 semanas em 375, inclusive com dois treinos por dia: nada sai da coluna; o menor vão é 2,5 ("Natação" e "Natação") |
| DS-09 | N | em 130 e 200%, hoje abre no centro e nada corta |
| DS-10, 11 | V | passa |
| DS-14 | N | sem resposta, com três botões: raias até 481, rodapé em 530 |

**Textos** lidos nas telas contra o `2-ux.md`, inclusive os do Perfil e de "Apagar tudo?" no iPhone: iguais.

**Regressão da 001 no navegador:** marcar, desmarcar, trocar de dia, tirar e devolver, pendentes, plano concluído, plano novo, apagar tudo e 8 dados estragados. Sem erro no console.

## Limites e sugestão

- **Só no iPhone:** P-200, P-211 e P-244; barra de status, VoiceOver, vibração e o vermelho no sol.
- **Sugestão, sem regra por trás:** na semana 7 do Plano B, informar um tempo só um pouco melhor que 28:00 piora a meta sugerida, de 56:50 para perto de 57:40, porque faltam menos semanas. A conta é a da RN-68, mas a prévia não explica. Cabe junto da P-230.

VEREDITO: devolvido (P-240, P-244)
