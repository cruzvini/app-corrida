# 4. Desenvolvimento: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** desenvolvimento
- **Dependência nova:** nenhuma
- **Partes:** A, o motor, em [`4a-motor.md`](4a-motor.md) (P-140, P-151 e a função da P-141); B, o app, aqui (P-141, P-142, P-150 e P-500 a P-503)

## Rodada 2

**Perder ou adiar o primeiro longão da volta não encolhe mais o plano (P-607).** O Avançado fica com 12 km na semana seguinte e chega a 19,5; o Intermediário, 8,5 e 18. P-602, P-610 e P-612 também estão prontas. Todos os números que Produto calculou à mão (7,5, 8 e 11 km) saíram iguais do motor.

### O que mudou

Motor em `packages/rules-engine/src`; app em `apps/mobile/src`.

| Assunto | Como ficou | Onde |
|---|---|---|
| RN-122, a conta | A leve segurada pelo teto guarda, no próprio treino, a distância que teria sem ele. Ela acompanha o treino se ele muda de dia ou de plano, e diminui com "Semana mais leve" e com a virada | `treinos.ts`, `semana.ts`, `semanaMaisLeve.ts`, `virada.ts` |
| RN-122, numa função só | `maiorCorrida` devolve a feita, que os textos citam, e a que limita, que as regras usam. O RK-7 olha também corridas previstas e faz a conta dele, com a mesma `distanciaQueLimita` | `virada.ts`, `conflitos.ts` |
| De onde veio o número | `parteDeLeveSemTeto` é a pergunta única da UX: decide linha, nota, ajuda e prévia | `partida.ts`, `edicao.ts` |
| RN-123 | Antes da segunda-feira da volta, leve de até 5 km. Treino forte, só da 3ª semana do calendário em diante | `estrutura.ts`, `recuperacao.ts`, `semana.ts` |
| RN-124 | A proposta com leve sem o teto fora dos limites é recusada. A de cada treino sai da semana conferida, e não do provedor | `coerencia.ts`, `plano.ts`, `leitura.ts` |
| Textos | Aviso e registro, "Mudar o plano", ajuda do campo e prévia, como na `2-ux.md` | `textos/`, `estado/telas/` |

**Estado salvo: a versão continua 3.** Cinco campos novos, todos opcionais: `distanciaSemTetoKm` no treino, `maiorSemTetoKm` na medida da semana e no histórico, `partidaSemTetoKm` no histórico e `pelaLeveSemTeto` no motivo do longão menor. Registro sem o último abre com o texto de antes. Nenhuma dependência nova.

### Critérios

| Critério | Onde se prova |
|---|---|
| CA-162 a CA-170, UX-102, UX-104 a UX-106 e UX-109 | `rules-engine/longaoDaVolta`. A CA-168 cobre os 42 dias possíveis entre o prazo e a volta, nos quatro níveis, com e sem objetivo |
| CA-168, também no plano sorteado | oráculo, ajustado a partir do texto da RN-123 |
| UX-101 a UX-105, UX-108, UX-109, CA-166 | `mobile/telas/longaoDaVolta`, `mobile/textos/mudancas` e navegador |
| UX-107, DS-70 e DS-72 | sem código nesta rodada: valem as medidas do Design |

**CA-163, com o motor da `main` (34290b1) rodando fora do repositório:**

- 256 combinações (21,1 e 42,2 km, 34 e 62 anos, quatro níveis, 2, 3, 5 e 6 corridas; longão feito, adiado, tirado ou "não feito"): **longões iguais em todas**, na segunda-feira e vivendo até o objetivo.
- 400 pessoas sorteadas, com seis semanas de respostas, semana mais leve, data e plano novos, e desfazer: 396 iguais. Nas quatro diferentes, a pessoa desfez o ajuste num dia em que a `main` já recusava. As leves da 2ª semana já são de 8 km e não mudam com o ajuste, então o primeiro dia afetado chega mais tarde.
- Quem fez o longão tem o mesmo plano da rodada 1, até o objetivo, nos quatro níveis.

Os longões medidos na `main` estão no teste, em números. Não ficou cópia do motor.

### Conferido no navegador

App exportado, em 375 claro e 390 escuro, com letra padrão. Sem erro de página nem sobra na largura.

- **Passar o longão para segunda:** a prévia diz 13 km maior. No dia seguinte, o aviso e o registro trazem o texto novo, com os dois longões.
- **Desfazer:** o Plano passa de "prazo curto" para "semana puxada".
- **CA-165:** "plano a partir de 11 km" na linha, no "Antes" e no "Depois" e no texto do leitor de tela. A nota e a ajuda dizem 5 km. Trocando por 5, voltam os textos de antes.
- **15 dias sem correr:** 7,5 km, com a nota da pausa.
- **CA-167:** trocar a idade no domingo 04/07 mantém a leve de 5 km.

### Leituras que adotei

| Ponto | Leitura |
|---|---|
| UX-105 com o longão de domingo | "Corrida ainda prevista conta com a distância que tem": a segunda (18 km) diz 13, e o domingo (19,5 km) diz 11,5, contra as leves de 8 previstas antes dele. O outro longão que também passa do limite não entra ([P-613](pendencias.md)) |
| Leve dos dias da RN-123 | vale os 5 km que tem, como a da recuperação |
| "Voltar direto aos {km} de antes", na data sugerida | não aparece quando o número veio da RN-122: a pessoa não correu essa distância |
| Trocar para "Começando do zero" na volta | parte do mesmo número, e a prévia também não diz "a partir do que você já corre" |

### Testes que mudaram por decisão

- `voltaDasLeves`, "RN-39: a virada só reduz a partir do valor com teto": de 5,5 e 3,5 km para 12 e 8, como Produto previu.
- `oraculo.ts`: a RN-123. Nenhum outro teste mudou.

### Limites

- **Plano salvo por uma prévia da rodada 1**, que não chegou à `main`: a leve dela não guarda a distância sem o teto. Nesse plano, perder o longão ainda encolheria os seguintes, até a semana ser refeita.
- Não medi os textos novos com letra aumentada (DS-74): o Design mediu os mesmos textos até 300%. Nada em aparelho, e o E2E fica com a CI.

`lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.858 testes (eram 1.812).

VEREDITO: aprovado

---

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
