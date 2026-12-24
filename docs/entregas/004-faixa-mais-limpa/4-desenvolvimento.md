# 4. Desenvolvimento: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Etapa do SDLC:** desenvolvimento
- **Dependência nova:** nenhuma. Entra um ícone do Phosphor, que já é do app.

## O que mudou

| Assunto | Como ficou | Onde |
|---|---|---|
| Quem aparece no dia (RN-95 e RN-96) | O motor entrega os treinos na ordem da faixa: principal, segundo e o resto. A folha do dia e o Plano continuam na ordem do plano | `emOrdemDaFaixa`, em `packages/rules-engine/src/faixa.ts` |
| O que o dia responde (RN-94) | Um destaque só: medida, ícone **ou** sinal. O tipo não deixa ter dois ao mesmo tempo | `componentes/tipos.ts`, `estado/telas/faixa.ts` |
| A coluna | Quatro linhas de altura fixa, com ou sem conteúdo. Saem o risco, o "km", o segundo nome e a fila de sinais | `componentes/faixa/ColunaDaFaixa.tsx` |
| Letra abaixo de 130% | `LetraFixa`, um contexto do tema: o que está dentro dele fica no tamanho padrão. Só a coluna usa | `tema/escalaDaLetra.ts`, `Texto.tsx` |
| X forte | `MarcaDaSituacao` ganha `forte`. O padrão das outras telas não muda | `Icone.tsx` |
| Leitor de tela | O texto não mudou, só a ordem dos treinos, que vem do motor | – |
| Galeria | As semanas do protótipo, na peça `faixas` | `galeria/exemplos.ts` |

Nada do que é salvo mudou: leitura, gravação e versão do estado estão como na 003 (CA-126).

## Critérios

Testes em `tests/unit/mobile`, salvo indicação.

| Critério | Onde se prova |
|---|---|
| CA-110, CA-112, CA-114, CA-116, CA-117, CA-121, CA-122 | `estado/telas`, com planos do motor; o desenho de cada caso em `componentes/faixa` |
| CA-111, CA-115, CA-124 | `telas/hoje`: o dia vira com o app aberto, e a distância está no detalhe e no Plano |
| CA-113, UX-77 | `telas/hoje`, e o navegador: as posições das linhas são as mesmas antes e depois |
| CA-118 | `rules-engine/faixa` (ordem) e a galeria |
| CA-119, CA-120, UX-73, UX-78, UX-80 | `rules-engine/faixa`, `estado/telas` e `telas/hoje`, tirando o leve e passando o longão de verdade |
| CA-123 | `telas/registro`, e 148 de altura no navegador |
| CA-125 | `estado/telas` e `telas/blocos`; no navegador, "Leve, 7 quilômetros, não feito. Superiores, feito" |
| CA-126 | os testes de migração, que não mudaram |
| CA-127, CA-128, CA-130 | navegador |
| CA-129, UX-79 | **não conferi em tons de cinza no app.** As formas são as do protótipo |
| RN-95 e RN-96 em qualquer estado | o sorteio de vidas (`rules-engine/acaso`) confere a ordem de cada dia depois de cada passo |
| DS-49, DS-50, DS-54, DS-56 a DS-58, UX-75 | `componentes/faixa` |

Testes que mudaram por decisão: os que esperavam a fila de sinais, o risco, "km" e o segundo nome.

## Conferido no navegador

App exportado para a web, no Edge, sem erro no console. Dados inventados.

- **Hoje, em 375 × 667 e 390 × 844, claro e escuro:** marcar, desmarcar, abrir um dia que passou, a folha do dia com dois treinos, as setas e a semana sem os dias.
- **Fim da rolagem, com um pendente:** a faixa vai de 450 a 598 em 375, com a barra em 608; de 627 a 775 em 390, com a barra em 785. Iguais aos números do Design.
- **Linhas:** 7, 28, 59 e 79 em todos os dias das 13 semanas da galeria, e 76 em "plano" e "fechado" (DS-52).
- **Menor vão entre vizinhos:** 4,6 em 375 e 6,8 em 390, com dois "40 min". Em 360, 2,5. Nenhum texto cortado.
- **Sinal e algarismos:** os dois com centro em 16 da linha 2 (DS-53, só na web).
- **Letra:** 148 a 112%; 151 a 124%, porque o cabeçalho cresce; 178 a 130%; 226 a 200%. As colunas têm 104 abaixo de 130%.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| Letra do sistema **menor** que 100% | as colunas também ficam no tamanho padrão. O Design só fala de 100 a 130% |
| Semana sem os dias, a 130 e 200% | não segue 178 e 226, porque o DS-58 é das semanas com dias. Na galeria, deu 175 e 283 |

## Pendência aberta

P-431, baixa, para o Design: na semana "Casos raros" do protótipo, a quarta mostra um leve não feito como principal e tiros feitos embaixo. Pela RN-95, é o contrário. O app e a galeria seguem a RN-95.

## Limites

- **Nada em aparelho.** Faltam ver no iPhone o alinhamento do sinal com os números, a letra do sistema entre 100 e 130% e o leitor de tela.
- A CA-127 pede também um aviso no Hoje: o plano de teste só tinha pendente.
- O dia com três treinos foi conferido por teste, e não no navegador.

## Comandos

`lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.701 testes. Depois da suíte inteira só mudaram a ordem de um exemplo da galeria e um comentário do motor: rodei de novo `lint`, `format:check`, `typecheck` e os testes da faixa, da galeria e do estado, mas não a suíte toda.

Tirando a `emOrdemDaFaixa`, cinco testes de `rules-engine/faixa` falham.

VEREDITO: aprovado
