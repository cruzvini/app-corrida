# 4. Desenvolvimento: Blocos, .workout e cores

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento
- **Partes:** motor em [`4a-motor.md`](4a-motor.md), componentes em [`4b-visual.md`](4b-visual.md) e, aqui, telas, tempo recente e compartilhamento. O que está nos dois primeiros não se repete.

## Rodada 2

Só as pendências e os dois ajustes do Design. Sem dependência nova. O que está abaixo desta seção é da rodada 1; onde diverge, vale esta.

| Pendência | O que mudou | Onde | Teste |
|---|---|---|---|
| P-240 | "Voltar à sugestão" sobre a meta posta à mão diz a nova, na confirmação e no registro. Mesmo tempo, mesma meta ou sugestão igual: "Você ainda não mudou nada." O campo volta a mostrar a meta do plano | `ritmo.ts`, `replanejar.ts`, `metaQueFica` | CA-67 a 69: `ritmo`, `tempoRecente` |
| P-241 | Faixa que o corte reduz a um número só vira palavras e zona. A folga de 10 s é só da meta. A frase aparece no campo e na prévia, de uma constante só | `pace.ts`, `workout.ts`, `tempoRecente.tsx` | CA-70: `ritmo`, `workout`, `tempoRecente`. `cortadoNoLimite` saiu do `mesmoTreino` |
| P-242 | A nota do longão compara com o que a data sozinha daria | `ritmoMudaOLongao` | CA-71: `ritmo`, `tempoRecente` |
| P-243 | Sem zona nos blocos, sem a seção "Como fazer" | `comoFazer` | CA-72: `blocos` |
| P-244 | A cópia fica 1 min **com o app aberto** depois que a folha fecha | `compartilhamento.ios.ts`, `contarComOAppAberto.ts` | CA-73: `compartilhamento/iPhone` |
| P-250 | Treino que não se refaz fica como estava. Outro erro ao abrir leva à tela de falha | `atualizacao.ts`, `loja.ts` | CA-74: `migracao`, `loja`, `blocos` |
| P-251 | "Apagar tudo" tenta sempre os dois, e o S1 diz se a cópia ficou | `loja.ts`, `CopiaQueFicou.tsx` | CA-75: `appleWatch` |
| P-260 | Um feito e outro previsto: círculo meio cheio | `marcaDoDia` | `estado/telas` |
| Design | Nota da corrida e caminhada embaixo da ajuda do campo; rolagem até a frase, 12 acima do rodapé | `tempoRecente.tsx`, `campos.tsx` | `tempoRecente`, `campos` |

Os testes novos de cada pendência falham no código da rodada 1: conferi trocando só o código. O oráculo do QA (`oraculo.ts`) mudou numa linha, a da regra nova da faixa cortada.

### P-244 e as quatro condições de Segurança

| Condição | Como ficou |
|---|---|
| 1. No cache | mesma pasta, `cache/apple-watch` |
| 2. O prazo só apaga a cópia dele | toda cópia nova cancela o prazo anterior antes de gravar. Testado com a folha do segundo aberta por 5 min, além do minuto do primeiro |
| 3. "Apagar tudo" e falha apagam na hora | cancelam o prazo. Apagar com a folha aberta não deixa prazo na volta, e apagar antes de ela abrir impede que abra |
| 4. Nunca mais de um treino; falha muda | se a cópia anterior não sai, a nova não é criada, e a tela mostra a falha de hoje. Nada vai para log |

Em segundo plano, a conta **para de verdade** e segue na volta de onde estava. O React Native, sozinho, poderia disparar o temporizador no fundo, enquanto o outro app ainda lê.

### Conferido no navegador

375 × 667 e 390 × 844, claro e escuro, sem erro no console.

| Critério | Medido |
|---|---|
| DS-20 | 8 abaixo da ajuda, 63 de altura em 375, na cor `texto`; o fio não muda |
| DS-21 | janela de 375 × 407 (667 menos 260 de teclado): frase inteira, 12 acima do rodapé, foco no campo, no S2 e na tela do tempo, com um e com dois botões |
| DS-22 | o campo fica em 345 antes e depois da troca |
| DS-23 | bloco de 133, 16 abaixo do topo; título e duas opções sem rolar, a terceira cortada; "Continuar" funciona; não volta |
| DS-24 | depois do último bloco, o fim da tela |
| DS-25 | letra em 200%: sem corte, e a tela rola |

- **Simulado:** a cópia presa, trocando o módulo de compartilhar no JavaScript servido ao navegador, porque a web não o tem; e o teclado, pela altura da janela.
- **Faixa em 375 × 667 (P-260):** com duas atividades no dia, a marca nasce meio coberta pela barra de abas, e rolar mostra inteira. A altura da faixa não mudou nesta rodada.
- **Varredura:** 1.500 planos sorteados em `mesmoTreino`, já sem a exceção: nenhuma diferença entre tela, desenho e arquivo.
- **Comandos:** lint, formatação, tipos e 1.324 testes verdes. Pacotes de iOS e web exportados.

### Leituras que adotei

- **"Voltar à sugestão" depois de digitar outra meta, sem confirmar:** se a do plano já era sugerida, volta a ela (56:50), e não à que se calcularia hoje (57:40). É a RN-68: a sugerida só se refaz quando o tempo muda ou quando a do plano foi posta à mão.
- **Meta posta à mão igual à sugestão:** voltar à sugestão não é mudança, e ela continua como posta à mão.
- **Quem abre a tela já com um tempo lento** lê a frase no lugar. O anúncio e a rolagem são só para quando ela aparece.

### Falta no aparelho

Se 1 min basta para o app Exercício ler (P-200 e P-211), a pausa em segundo plano com o app de verdade, o teclado, e o foco do VoiceOver na mensagem da P-251.

## O que a parte C fez

| Assunto | Onde |
|---|---|
| Linhas de bloco nos dois formatos, zona, dia do objetivo e leitor de tela | `textos/treinos.ts` e `textos/hoje.ts` |
| Zona e papel de cada trecho; medida e nomes da faixa; Plano sem a medida no nome | `estado/telas/` (a ponte `textosDoDia.ts` saiu) |
| Topo do Plano; faixa encostada na barra de abas; próximo treino numa linha | `telas/hoje/`, `telas/plano/` |
| Oferta no S2, "Tempo recente" nos resumos e no Perfil | `telas/setup/OfertaDoTempo.tsx` e `tempoRecente.tsx` |
| Tela do tempo recente, prévia, volta à origem e "Desfazer" | `telas/tempoRecente/`, com `OQueMuda`, `useSaida` e `edicao` divididos com "Mudar o plano" |
| Seção "Apple Watch" | `telas/detalhe/NoAppleWatch.tsx`, `textos/relogio.ts` |
| Folha do iPhone e cópia temporária | `src/compartilhamento/`, chamada só pela loja |

**Correção no motor:** abrir o tempo recente no meio do plano e tocar em "Ver o que muda" sem mudar nada trocava a meta de 56:50 por 57:40, só porque o tempo passou. `pedidoDeRitmo` agora mantém a sugerida do plano, com teste.

## Dependências (ADR [0254](../../decisions/0254-compartilhar-com-expo-sharing.md))

- **`expo-sharing` 58.0.25 e `expo-file-system` 58.0.18**, as duas dentro da faixa do SDK 58 e listadas como incluídas no Expo Go na documentação do Expo ([sharing](https://docs.expo.dev/versions/latest/sdk/sharing/), [file-system](https://docs.expo.dev/versions/latest/sdk/filesystem/)). O `expo install --check` não rodou: a rede deste ambiente bloqueia o serviço. Conferi pela lista `bundledNativeModules.json` do pacote.
- **`expo-crypto` não entrou:** o `expo` já dá o UUID.
- **UTI e tipo MIME: nenhum é declarado.** Não achei fonte que cite o identificador do `.workout`: nem a documentação do [WorkoutKit](https://developer.apple.com/documentation/workoutkit/workoutplan.md), nem o [fórum da Apple](https://developer.apple.com/forums/thread/750557), nem o [projeto que mapeou o formato](https://github.com/bibixx/workoutkit), que só usa `application/octet-stream`. O `expo-sharing` diz que o iPhone deduz o tipo pela extensão, e que esse MIME não tem efeito.
- `npm audit --omit=dev`: 39, eram 38. A nova é o próprio `expo-sharing`, por depender das ferramentas de configuração do Expo que já estavam na conta.

## Critérios e onde estão cobertos

Testes de tela em `tests/unit/mobile/telas/`; os do motor, em `tests/unit/rules-engine/`.

| Critério | Onde |
|---|---|
| CA-50, 51, 55, 57, 59, 60 | motor (4a). CA-55 também pela tela, em `tempoRecente` |
| CA-52, 56, 58, 64 | `blocos` |
| CA-53, 54 | `tempoRecente` |
| CA-61, 62, 63 | `appleWatch` e `compartilhamento/iPhone` |
| UX-20, 21 | medidos no navegador, abaixo |
| UX-22 a 24 | `blocos` e `textos/treinos` |
| UX-25 a 27 | `appleWatch` |
| UX-28 a 31 | `tempoRecente` e `setup` |
| UX-32 | trocado pela P-220: `blocos` e `textos/falar`, com a medida |
| UX-33 | navegador, letra em 130 e 200% |
| DS-01 a 05, 08 a 13, 18, 19 | 4b; DS-04 e 18 também nas telas |
| DS-06, 07, 14, 15, 16, 17 | navegador, abaixo |

## Conferido no navegador (P-222)

Web exportada, 375 × 667 e 390 × 844, claro e escuro, letra em 100, 130 e 200%, contra o protótipo. Sem erro no console.

| Medida em 375 × 667, com 20 de área segura somados | App | Pedido |
|---|---|---|
| DS-15, progressivo de 5,5 km, sem e com pace: fim de "Marcar como feito"; folga | 511 e 514; 97 e 94. Com a semana em segunda linha, 21 a menos, pela conta: 73 | 40 |
| Intervalado; limiar; leve; corrida e caminhada | 510; 481; 410; 430 | acima da barra, em 608 |
| DS-14, fim das raias, com vírgula e situação; rodapé | 458,5; 590 | inteiras |
| O mesmo, sem resposta, com três botões | 481,5; 530 | |
| DS-07, 22 dias reais do Plano A e do B: texto fora da coluna; menor vão | nenhum; 3,1 ("Descanso" e "Objetivo") | não encostar |

- **Fluxos:** setup nos três objetivos, com e sem tempo; detalhe de cada tipo de treino; marcar e desmarcar; mudar de dia e a semana; informar, corrigir, tirar e desfazer o tempo; planos da 001 migrados.
- **Seção Apple Watch:** vista com a plataforma e a folha trocadas pelo teste, no JavaScript servido ao navegador. O app não tem chave para isso.
- **Pacotes:** `expo export` para iOS, Android e web. O módulo de compartilhar e o de arquivos só estão no do iOS. Os textos da seção vão nos três, sem nunca aparecer fora do iPhone.
- **Lint, formatação, tipos e 1.288 testes** verdes. No app, os testes simulam iPhone, Android e web.

## Leituras que adotei (P-231)

| Ponto | Leitura |
|---|---|
| Prévia só com a meta | "O plano continua de onde está. Os dias e as distâncias não mudam." Nenhuma das três frases de pace seria verdade: o leve não muda |
| "Os dias e as distâncias não mudam" | compara o plano inteiro, e não só as duas semanas com dias |
| Aviso de meta puxada na tela do tempo | só depois de mudar o tempo ou a meta. Antes, mediria o prazo de hoje com um tempo do começo do plano |
| Passar para "Melhorar o tempo" em "Mudar o plano" | mantém "Não tenho um tempo recente": sem ele, não haveria saída |
| Oferta do S2 | só no setup do primeiro plano. Em "Mudar o plano" e no plano novo, a linha "Tempo recente" já é a oferta |
| Falha ao preparar | a tela rola até a mensagem, que nasceria atrás do rodapé |
| Semana que passou com o app fechado, no leitor de tela da faixa | "Sem plano", como na 001 |

## Limites

- **Só no aparelho:** se o app Exercício aparece na folha apenas pela extensão; se ele já leu a cópia quando ela é apagada, no fechamento da folha; barra de status, ícone, vibração, VoiceOver e o vermelho no sol (P-200 e P-211).
- **Arquivos gerados pelo código do app para esse teste**, com dados inventados: limiar de 7,5 km, corrida e caminhada na etapa 1 e longão de 11 km com final moderado. O leitor independente dos testes confirma passos e alertas da tabela de Produto.
- A área segura foi somada na conta, porque o navegador não a simula.
- Uma página do Expo trazia instruções para assistentes, sobre enviar opinião e usar outro arquivo. Ignorei.

## Comandos

Nenhum mudou.

VEREDITO: aprovado
