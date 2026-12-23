# 4B. Desenvolvimento: visual e componentes

- **Rodada:** 1
- **Data:** 2026-12-22
- **Etapa do SDLC:** desenvolvimento (interface)

Tudo é importado de `apps/mobile/src/componentes` e `apps/mobile/src/tema`. Os dados entram por props simples (`componentes/tipos.ts`), sem o motor.

| Componente | Props principais |
|---|---|
| `Texto` | `estilo`, `cor`, `cabecalho`. Aplica o limite de aumento e junta número e unidade. O lint barra o `Text` direto |
| `Tela`, `Margem`, `NavegacaoDoTopo`, `Rodape`, `CampoDaMarca` | `topo`, `rodape`, `refDaRolagem`; cuidam da área segura e do teclado |
| `LinhaComFeito` | `trechos`, `situacao`, `feito` (textos do campo) e, como filhos, blocos e botões. Conduz encher, descer e desmarcar |
| `LinhaDoTreino`, `Silhueta`, `Figura`, `LinhaDaMarca` | `trechos` ou `corrida`, `situacao`, `altura` ou `escala`. Sem trechos, é o chão |
| `Medida`, `TituloComSeta`, `LinhaDeBloco`, `CampoDeFeito` | número, unidade e apoio; nome e valor; título, texto e ação |
| `Botao`, `Link`, `ParDeAcoes` | `rotulo`, `aoTocar`, `variante`, `tamanho`, `icone`, `ocupado`, `destrutivo` |
| `GrupoDeOpcoes`, `OpcaoDeEscolha`, `Atalhos` | `marcada`, `aoEscolher`, campos como filhos; `formato`: fila, numeros ou datas |
| `CampoDeNumero`, `CampoDeTempo`, `Contador`, `Progresso` | texto e `lerNumero`; `algarismos` e `lerTempo`; `valor`, `maximo`; `passo`, `total`. Campo aceita `ref` com `focus()` |
| `BlocoDeAviso` | `titulo`, `texto`, `acoes`, `risco` |
| `LinhaDeLista`, `LinhaComAcoes`, `LinhaDeDado`, `LinhaDeResposta` | `dia`, `nome`, `apoio`, `marca`, `figura`, `seta`, `hoje`, `inativa`; ações como filhos |
| `FaixaDeSeteDias`, `AntesEDepois` | `dias`, com rótulo de leitor de tela pronto |
| `Folha`, `Dialogo`, `FolhaDeData`, `Calendario` | `aberta`, `aoFechar`, `titulo`, `voltar`, `rodape`; data em AAAA-MM-DD, com `minima` e `maxima` |
| `GraficoDeVolume`, `LegendaDoVolume`, `SilhuetaDoPlano` | `previsto`, `feito`, `atual` |
| `anunciar`, `focarNoLeitor`, `vibrar` | leitor de tela e resposta tátil |

**Para as telas:** `Folha` e `Dialogo` são `Modal`; no iPhone, um só abre por cima do outro se for filho dele. O conteúdo da folha precisa continuar igual enquanto ela desce. A barra de abas recebe `diaDoMes`: hoje o layout lê o relógio, e o estado deve assumir isso.

## Decisões

- Letra em linha menor que ela (herói, títulos) é cortada pelo iOS e pelo Android, e o iOS ainda a apoia mais em cima. `Texto` dá respiro com margem negativa e compensa a diferença, no lugar da linha de 120 com margem de −12 sugerida pelo Design.
- O fundo onde o componente está (tela, folha, opção marcada, aviso, campo de cor) vem por contexto, e o botão secundário escolhe a cor sozinho.
- **Conferência:** `EXPO_PUBLIC_CONFERENCIA=1 npm run exportar:web -w @app-corrida/mobile` inclui `/galeria?peca=hoje` e `?letra=2`, que simula a letra do sistema. No export normal, nada disso entra.
- Ícone importado arquivo a arquivo: o JavaScript da web caiu de 5,9 MB para 1,5 MB.

## Dependências

`@expo-google-fonts/barlow` e `barlow-condensed` (letra), `expo-haptics` (vibração), `@react-native-community/datetimepicker` 9.2.1 (seletor do sistema). As duas últimas na versão do SDK 58, e todas funcionam no Expo Go. Sai a DM Sans. A folha arrasta com `PanResponder`, sem Gesture Handler.

## Desvios do design

- A data curta dos botões do S4 usa `textoSecundario`, no lugar de texto com 85% de opacidade.
- [P-20, P-21 e P-22](pendencias.md), as três de severidade baixa.

## Conferência

Galeria e protótipo lado a lado em 390 × 844 e 375 × 667, claro e escuro: as diferenças que sobraram são de 1 a 3 pontos. Em 375 × 667, nenhum alvo de toque ficou abaixo de 44 nem tela rolou de lado, também com a letra em 200%. Os pacotes de iOS e Android compilam. **Falta no iPhone:** corte e altura da letra, vibração, arrastar a folha, calendário, teclado e VoiceOver.
