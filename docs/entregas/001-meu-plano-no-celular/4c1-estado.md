# 4c1. Desenvolvimento: textos, dados e estado

- **Rodada:** 1
- **Data:** 2026-12-22
- **Etapa do SDLC:** desenvolvimento

Tudo ligado ao motor e ao provedor local de verdade em `src/estado/motor.ts`, o único lugar que sabe quais são.

## O que as telas usam (`src/estado`)

- **Raiz:** `<ProvedorDoEstado>` em volta do app, em `app/_layout.tsx`. Ele lê o disco e acompanha o dia.
- **`useRetrato()`**: `carga` (`abrindo`, `pronto`, `falhou`), `estado`, `contexto`, `erro` (`textos.NAO_SALVOU`), `montando`, `confirmacao`, `respondidos`, `edicao`.
- **`useAcoes()`**: não mudam entre desenhos. As de treino respondem na hora com `{ ok, valor }` ou `{ ok: false, erro }`; `repetido` é toque duplo e não mostra nada; os outros erros vão por `textos.textoDaRecusa`.
- **`useTela(montarX)`**: refaz a conta só quando o estado ou o dia muda.

| Tela | Dados | Ações |
|---|---|---|
| Setup | `respostasDoSetup`, `passoAtual`, `passosDoSetup`, `errosDoPasso`, `avisosDasRespostas`, `montarSemana`, `montarDatas`, `erroDoTempo`, `montarMeta`, `montarResumo`, `passosQueFaltam` | `responder`, `trocarRespostas` (botão de risco), `irParaOPasso`, `montarPlano`, `comecarPlanoNovo`, `descartarRascunho` |
| Hoje | `montarHoje(estado, contexto, respondidos)`, `montarConfirmacao`, `montarDia` | `marcarFeito`, `desmarcar`, `marcarNaoFeito`, `voltarParaOPlano`, `dispensarAviso`, `desfazer`, `sairDaTela` ao perder o foco |
| Detalhe | `montarDetalhe`, `TEXTO_DO_BOTAO` | as mesmas |
| Folhas | `montarMudarTreino`, `montarDias`, `montarNaoVouFazer`, `textoDaSemanaMaisLeve`, `montarMudarData`, `montarPrevia` | `prever`, `aplicar`, `naoFazer` |
| Plano | `montarTelaDoPlano`, `montarMudarPlano`, `montarMudancas` | `dispensarAviso(chaveDoPlanoPronto)` ao abrir |
| Mudar o plano | `montarRespostasDoPlano(estado, contexto, edicao.respostas)`; os passos são os do setup | `comecarEdicao({ recomecar })`, `editar`, `trocarEdicao`, `preverEdicao`, `aplicar`, `descartarEdicao` |
| Perfil, falha | `montarPerfil` | `apagarTudo`, `abrir` (tentar de novo) |

- **Pendente:** "Não fiz" primeiro chama `montarNaoVouFazer`; com `encaixar`, abre a folha; sem, `marcarNaoFeito`. "Seguir sem esse treino" e "Tirar este treino" são `naoFazer`.
- **`aplicar` devolve `previaVencida`:** prever de novo e mostrar com `textos.O_DIA_VIROU`.
- **Setup ou abas:** sem `plano`, ou com `rascunho` depois do concluído, é setup.
- **Leitor de tela:** `textos.falar(texto)` serve a qualquer texto. Os rótulos da tabela de Acessibilidade já vêm prontos em `rotulo…`.

## Decisões

- **Loja fora do React** (`loja.ts`): as regras de gravação e de dia são testadas sem tela. O React só escuta.
- **Se não salvar**, a tela volta ao que está no disco. A virada do dia não volta: ela se refaz igual depois.
- **Repositório** (`src/dados`): a gravação que espera é trocada pela mais nova. Apagar confere que apagou.
- **O instante** guarda a hora local com o fuso, então "hoje às 7:42" se lê do texto, sem conversão.
- **Toque duplo:** 500 ms por treino, e um só para todas as mudanças de plano.
- **Voz a partir do texto pronto:** a tela e o leitor nunca dizem coisas diferentes.

## Desvios e pendências

P-40 a P-45. P-41 (lista de dias lenta em plano longo) é do motor, e P-42 é uma linha em `app.json`: as duas antes do primeiro app instalado.

Testes: 245, em `tests/unit/mobile/{textos,dados,estado}`, com o motor de verdade e os planos A e B de Produto.
