# 4. Desenvolvimento: pendências do app

- **Rodada:** 1
- **Data:** 2026-12-30
- **Etapa do SDLC:** desenvolvimento
- **Dependência nova:** nenhuma
- **Partes:** A, o motor, em [`4a-motor.md`](4a-motor.md) (P-140, P-151 e a função da P-141); B, o app, aqui (P-141, P-142, P-150 e P-500 a P-503)

## Resultado

As nove pendências estão resolvidas, e a P-500 e a P-501 fecham como exceções aceitas (RN-119). Falta ver no iPhone a rolagem ao marcar.

## O que mudou no app

Caminhos a partir de `apps/mobile/src`.

| Assunto | Como ficou | Onde |
|---|---|---|
| Antes de confirmar (P-150) | O título da prévia tem frase própria, no presente. Os cinco outros textos da `2-ux.md` mudaram, inclusive no leitor de tela | `textos/mudancas.ts`, `textos/mudarPlano.ts`, `componentes/LinhaDeMudanca.tsx` |
| Longão escrito (P-141) | Plano e faixa usam a mesma função, com `longaoDaSemana` do motor | `estado/telas/consultas.ts` |
| Mudança desfeita (P-142) | "Desfeita hoje às 9:10" no lugar da autoria, na cor do texto | `estado/telas/plano.ts`, `componentes/LinhaDeLista.tsx` |
| Lugar da situação (P-502) | Folga de 8 depois do número; 12 só depois de nome sem seta | `tema/medidas.ts`, `componentes/situacao/vagas.ts` |
| Rolagem ao responder (P-503) | O destino é uma função pura. A conta é feita quando a situação entra na tela, e a tela rola uma vez | `telas/hoje/ateAResposta.ts` e `useAteAResposta.ts` |
| Galeria | Peças `ultimaMudanca` e `caminhadaNaoFeita`; textos novos em `antes` e `objetivo` | `galeria/` |

Nada muda no que é salvo por esta parte.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| "Não vou fazer": UX × Design | seção 1 do `3-design.md`: vai ao alto e desce só o que falta (P-601) |
| "Não vou fazer" num dia com outra atividade | o Hoje passa a outra para o topo, como antes. A tela vai ao alto, e "Não feito" aparece na linha do treino |
| Desmarcar enquanto a linha enche (UX-99) | não dá pela tela: "Desmarcar" só aparece depois. Rolar ou sair do Hoje cancela |
| Movimento reduzido | vale para toda rolagem do Hoje, inclusive a que já existia. É parte da P-600 |

## Critérios

Testes em `tests/unit/mobile`, a não ser onde está dito. "Navegador" é o app exportado para a web.

| Critério | Onde se prova |
|---|---|
| CA-145 a CA-152, CA-161 | [`4a-motor.md`](4a-motor.md). CA-151 e CA-152 também no navegador |
| CA-153 a CA-155, UX-96 | `telas/oQueOPlanoDiz`, `longaoDaSemana` (motor) e navegador. 1 corrida por semana, só no motor |
| CA-156, UX-95, DS-73 | `telas/oQueOPlanoDiz`; os dois temas, no navegador |
| CA-157, UX-92 a UX-94 | `textos/mudancas`, `telas/oQueOPlanoDiz`, `telas/mudarPlano*`, `telas/tempoRecente` |
| CA-158, UX-83, UX-85, DS-71 | `componentes/situacao` e navegador, com a ressalva de "Limites" |
| CA-159 | navegador: marcar "Corrida e caminhada" move a linha 0, em 375 e 390, em oito tamanhos de 100 a 200%. Os outros tipos de corrida, não medi de novo |
| CA-160, UX-97 a UX-100, DS-68 a DS-70 | `telas/ateAResposta` e navegador |
| DS-72 | navegador |

## Conferido no navegador

- **Marcar com a tela rolada, em 375:** o nome para em 8, com "Feito" entre 8 e 38 (100%), 133 e 174 (135%) e 134 e 179 (200%). São os números do Design. Com "Feito" à vista, a tela não se mexe.
- **Movimento:** a rolagem começa quando "Feito" entra, perto de 700 ms. Com movimento reduzido, uma posição só.
- **Cancelar:** a roda do mouse e o dedo, com a linha enchendo, impedem a rolagem.
- **"Não vou fazer":** 18 casos, em 375 e 390, a 100, 135 e 200%. A tela fica no alto, e só em 375 a 200% desce (34 ou 82), com "Não feito" a 8 da barra e a confirmação inteira.
- **Lugares:** sete treinos em 375 e 390, em oito tamanhos de letra. A situação fica à direita, com pelo menos 8 do vizinho e a tolerância de 0,5 que já existia ("Ioga ou pilates" não feito fica a 7,5 num caso).
- **Plano salvo pela versão anterior, na recuperação e na volta:** abre com 62 km nas semanas da volta e sem mudança registrada. Com data nova, a prévia mostra os dias, e o Plano passa a 38, 50 e 63,5 km.
- **Fluxo:** mudar de dia, confirmar, ver no Plano, desfazer e deixar a semana mais leve, em 375 e 390, claro e escuro, a 100, 135 e 200%. Sem erro de página nem sobra na largura. Na semana mais leve, "18 km, longão de 5,5 km".

## Testes que mudaram por decisão

| Arquivo | O que esperava |
|---|---|
| `textos/mudancas` | título da prévia igual à frase do registro |
| `estado/telas`, `telas/replanejar` | "trocaram de dia" na prévia |
| `estado/setup`, `componentes/mudarOPlano` | "mudou. Agora: …" |
| `telas/mudarPlano` | "Antes era …" e "ainda não tinha começado" |
| `telas/mudarPlanoAchados` | "a data de antes, ficou …" |
| `telas/tempoRecente` | "e agora ele usa o seu ritmo" |
| `componentes/situacao/vagas` | folga de 12 depois do número |

Sem mudar o que conferem: `textos/treinos` (a função recebe o longão), `estado/telas` (campo `desfeita`) e textos de exemplo em `componentes/folhas` e `componentes/mudarOPlano`. Os do motor estão no `4a-motor.md`.

**E2E:** não rodei, porque não há emulador. Nenhum `testID` foi tirado, e não mexi no setup, no Perfil nem nos textos que os fluxos conferem. Quem prova é a CI.

## Pendências

- **P-606 (nova, baixa, Design):** em 390, 34 min não feito ainda abre linha própria de 127 a 129% de letra.
- **P-600:** o Hoje já respeita o movimento reduzido. Continua aberta para o resto.
- **P-601 a P-605:** abertas, todas baixas.

## Validar no iPhone

- Marcar com a tela rolada: linha, "Feito" e subida parecem um gesto só? O mesmo com "Reduzir Movimento".
- Rolar com o dedo enquanto a linha enche: a tela fica onde você a deixou?
- Com aviso de volta no alto, marcar tira o aviso: a tela para com o nome no começo?
- "Não vou fazer" com a maior letra: confirmação e "Não feito" aparecem juntos?
- VoiceOver: a rolagem não tira o foco do lugar, e "Feito" é dito uma vez.

## Limites

- **Nada em aparelho nem em Android.** A posição na tela é medida pelo sistema, e no iPhone só dá para conferir abrindo o app.
- Das outras atividades, medi quatro: superiores, ciclismo, "Ioga ou pilates" e "Esporte com bola", nas duas respostas. As demais usam as mesmas funções.
- Leitor de tela: conferi os textos, e não a leitura.

## Comandos

`lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.807 testes (eram 1.778).

VEREDITO: aprovado
