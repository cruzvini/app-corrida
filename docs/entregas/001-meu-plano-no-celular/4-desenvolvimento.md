# 4. Desenvolvimento: Meu plano no celular

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento

Parecer da etapa inteira. O detalhe de cada parte está em [`4a-motor.md`](4a-motor.md) (regras), [`4b-visual.md`](4b-visual.md) (componentes) e [`4c1-estado.md`](4c1-estado.md) (textos, dados e estado). Aqui entram as telas e o conjunto.

## Rodada 3

A regra da P-130 está em [`4a-motor.md`](4a-motor.md). Aqui, a parte do app. Cada correção tem teste que falha sem ela.

| Pendência | O que mudou | Teste, em `tests/unit/mobile` |
|---|---|---|
| P-130 | S2, S4 e resumo dizem por que o longão volta menor. A frase aparece quando o plano começa pela recuperação de um objetivo acima de 10 km e parte de menos que a corrida mais longa | `telas/recuperacao`, `textos/setup` |
| P-133 | "O longão de {domingo} fica {5} km maior…", com vírgula quando há data | `textos/setup` |
| P-120 | A ajuda do campo diz por que o app pergunta | `telas/historico` |
| P-131 | Link e botão compacto vão até a largura do grupo e quebram em linhas. `GrupoDeLinks` guarda os espaços: 8 entre linhas e, a partir de 130%, 8 acima. Usado no aviso, no S4, no S5 e no detalhe | `componentes/controles` |

**Resultado:** `lint`, `format:check` e `typecheck` sem erro; 1049 testes em 46 arquivos, com 97,7% das linhas e 93,7% dos branches.

**No navegador**, com o relógio e o estado simulados, em 375 × 667 com letra a 100, 140 e 200%, e em 390 × 844 a 200%, sem aviso no console nem tela que role de lado:

- "Recomeçar do meu ponto de hoje" a 200%: 303 × 96, em duas linhas, à esquerda, como Design mediu. "Corri e não marquei" vem 8 abaixo.
- "21,1 km até 20 jun 2027" a 200%: 303 de largura, dentro do bloco, com 16 de folga à direita.
- S4 e resumo depois da maratona: os textos de 2-ux.md, palavra por palavra. Rolam inteiros a 200%.

**Leitura adotada:** quem começou do zero não informa a corrida mais longa, então não vê as frases da P-130.

**Não fiz: `CLAUDE.md`, seção Comandos (P-94 e P-95).** É o arquivo de instruções do projeto, e mudá-lo pede o aval do usuário, que não chegou até mim. O texto pronto:

> - Rodar o app: (como está) Só em rede de confiança e nunca com `--tunnel`: com o túnel, quem souber o endereço executa código no app aberto e lê o plano. Sempre no mesmo computador: em outro, o app abre vazio, e o plano antigo fica no iPhone, sem aparecer.
> - Exportar para a web: `npm run exportar:web -w @app-corrida/mobile` (sai em `apps/mobile/dist-web`). Depois de mexer em `app.json`, limpar o cache: `npm run exportar:web -w @app-corrida/mobile -- --clear`.

**Falta no iPhone:** a quebra dos links com a letra grande do sistema, e a ajuda do campo com o teclado aberto.

## Rodada 2

O motor está em [`4a-motor.md`](4a-motor.md). Aqui, a parte do app. Cada correção no código tem teste que cita a pendência.

| Pendências | O que mudou | Teste, em `tests/unit/mobile` |
|---|---|---|
| P-72, P-75 | "Mudar a data" e "O que muda" dizem quantos dias mudam e mostram cada um, por semana. Depois de uma pausa, dizem por que a semana continua leve | `estado/telas`, `telas/replanejar` |
| P-73 | "Semanas anteriores" de todos os planos, com título por plano. Treino antigo abre em 3 toques e se desmarca | `telas/historico` |
| P-71, P-74 | Dois longões num aviso só. O aviso some quando o plano mudou | `telas/historico` |
| P-84 | "Corri e não marquei" leva às semanas ou, se não há treinos para marcar, pergunta a corrida mais longa e refaz o plano | `telas/historico` |
| P-70 | Recuperação no rótulo, na fase, no S4, em "O que muda" e na confirmação; primeiro longão no S2 e no resumo | `telas/recuperacao` |
| P-79 | A folha só aceita toque 500 ms depois de abrir ou de trocar de passo. É a explicação mais provável da falha intermitente da rodada 1 | `componentes/folhas`, `telas/replanejar` |
| P-44, P-80, P-81, P-99, P-100, P-110 | Textos e contas | `textos/`, `estado/telas` |
| P-111 a P-115 | Chão, silhueta centrada, título antes do início, fio em todo rodapé, sem seta no objetivo | `componentes/`, `telas/hoje` |
| P-90 a P-93, P-97 (licença) | Entraram antes desta parte | `estado/loja`, `telas/enderecos`, `telas/setup` |
| P-94, P-95 | Avisos em "Como rodar no iPhone", abaixo | |
| P-40 | O contorno na loja já tinha saído na rodada 1 | |

**Resultado:** `lint`, `format:check` e `typecheck` sem erro; 1017 testes em 45 arquivos, com 97,7% das linhas e 93,7% dos branches. O pacote de iOS compila.

**No navegador**, em 390 × 844 e 375 × 667, claro e escuro: os casos acima, com toque duplo de 60 a 400 ms, sem nenhum aviso no console. Catorze estados gravados com o motor da rodada 1 abrem no de agora, com o Plano e o registro.

**Leituras adotadas:**

- Em "O que muda", o risco também vem antes dos dias, como em "Mudar a data": agora são até duas semanas de dias, e ele ficaria no fim.
- Só a data mudou em "Mudar outras respostas": a linha "Data" mostra o antes e o depois, e o resto são as frases de "Mudar a data". Sem mudança, o apoio e a primeira frase dizem o mesmo.
- Mudar a data antes de o plano começar: "Primeiras semanas: {5} dias mudam", porque "esta semana" não tem treino.
- Recusa nova do motor (`semanaDeVolta`): "Semana para voltar aos poucos."
- [P-120](pendencias.md), para UX: com o foco no campo, o apoio de "Corri e não marquei" sai da tela.

**Falta no iPhone:** a folha rolando até o que muda depois de escolher a data, e o teclado abrindo sozinho em "Corri e não marquei". Na web, o calendário é um campo comum e não há teclado.

## O que foi construído

O app funciona de ponta a ponta, sem rede: setup, plano, treino de hoje, marcação, replanejamento, registro e perfil, com tudo guardado no aparelho.

| Tela | Arquivo em `apps/mobile/src/telas` |
|---|---|
| Abertura, falha ao ler e escolha entre setup e abas | `Raiz.tsx`, `TelaFalha.tsx` |
| Setup S1 a S5, resumo e "Editar" | `setup/` |
| Hoje, em todos os estados da tabela de UX | `hoje/` |
| Folha "Mudar treino" e as que saem dela | `folhas/` |
| Detalhe, Plano, Mudar o plano, Mudanças no plano, Perfil | `detalhe/`, `plano/`, `mudarPlano/`, `mudancas/`, `perfil/` |
| Diálogos, avisos, marcação e voltar do Android | `comum/` |

As rotas em `apps/mobile/app/` só apontam para as telas. Nenhuma tela tem regra nem texto próprio: as contas vêm de `src/estado`, e as frases, de `src/textos`. Os passos do setup são os mesmos em "Editar" e em "Mudar o plano", e o antes e depois é um componente só.

## Rastreio

Regras de geração, validação e risco (RN-03 a RN-33) e do dia a dia no motor: 4a. Textos e montagem de cada tela: 4c1. Pela interface, em `tests/unit/mobile/telas/`, com o app inteiro, o motor de verdade e relógio e repositório injetados:

| Critério | Teste | Regra |
|---|---|---|
| CA-01 a CA-05, CA-09, CA-13 | `setup.test.tsx` | RN-01, 02, 08 a 14, 33 |
| CA-10, CA-14, CA-16 a CA-20 | `hoje.test.tsx` | RN-22, 34 a 40 |
| CA-21 | `hoje.test.tsx`, `setup.test.tsx` | RN-41 |
| CA-15, CA-22 a CA-29 | `replanejar.test.tsx` | RN-42 a 47 |
| CA-30 | sem aba Piu (P-01); `replanejar.test.tsx` confere que nada fala dele | RN-48 |
| CA-31, CA-32 | `replanejar.test.tsx` | RN-49 a 52 |
| CA-06 a CA-08, CA-11, CA-12 | motor (4a), textos do pace em `mobile/textos` | RN-23 a 31 |
| CA-33 | nada no app usa rede; conferir em modo avião no iPhone | RN-52 |
| UX-02 a UX-07, UX-10 | os três arquivos acima | |
| UX-01, UX-08 | no navegador, abaixo | |

## Resultado

| Comando | Resultado |
|---|---|
| `npm run lint`, `format:check`, `typecheck` | sem erro |
| `npm run test:unit` | 901 testes em 38 arquivos. Linhas e branches: 97% e 93% no total; motor 99,7% e 96,9% |
| Pacotes de iOS, Android e web | compilam |

**No navegador**, em 390 × 844 e 375 × 667, claro e escuro, com o relógio adiantado:

- Os 4 níveis com os 3 objetivos, fechando e reabrindo em cada passo: os 12 chegam ao Hoje.
- Marcar, mover, encaixar, semana mais leve, data nova, plano novo, desfazer, pendentes, longões perdidos, 30 dias parado, objetivo, fim do plano, plano novo, apagar tudo, falha ao ler e ao salvar, e meia-noite com a folha aberta.
- UX-01: "Marcar como feito" termina em 550, e a barra começa em 609. UX-08: com a letra em 200%, nada corta nem sai da tela. Nenhum alvo abaixo de 44, nenhum aviso no console.
- Plano de 51 semanas na 46ª: o Plano e a lista de dias abrem em menos de 0,4 s no computador.

**Corrigido no caminho:** vírgula do número grande sobre a linha; blocos que sumiam antes de a linha encher; "é a maior que você marcou" para uma corrida que veio do setup; plano curto chamado de "só corrida e caminhada"; P-42.

## Dependências

Nenhuma nova nesta parte. As da etapa estão em 4b: Barlow, `expo-haptics` e `@react-native-community/datetimepicker`, todas do SDK 58 e no Expo Go.

## Desvios da especificação

- Leituras adotadas onde UX não definia: P-43 a P-45 e P-60 a P-63. As de Produto, no motor: P-07 a P-16.
- No detalhe do treino feito, a situação aparece só no campo de cor, e não também em cima.
- A confirmação com "Desfazer" aparece também no Plano, quando a mudança parte dele (UX-10).
- O voltar por gesto do iPhone não anda entre os passos do setup, que são uma rota só: vale o "Voltar" de cima.

## Como rodar no iPhone

1. No computador: `fnm use`, `npm install` (há pacotes novos) e `npm run start -w @app-corrida/mobile`.
2. No iPhone, na mesma rede: abrir a câmera, ler o QR code e tocar em abrir no Expo Go, que precisa ser o do SDK 58.
3. Os dados ficam dentro do Expo Go. Apagar o Expo Go apaga o plano.

**Só em rede de confiança, e nunca com `--tunnel` (P-94).** Com o túnel, quem souber o endereço executa código no app aberto e lê o plano. Na rede local isso não acontece, mas o app vai do computador ao iPhone sem cifra: em casa, e não em rede pública.

**Sempre no mesmo computador (P-95).** O plano fica preso ao computador que roda o servidor, por um código guardado em `~/.expo/state.json`. Em outro computador, ou se essa pasta for apagada, o app abre vazio. O plano antigo continua no iPhone, sem aparecer, e "Apagar tudo" não o alcança: para tirá-lo, só apagando o Expo Go. Entrar em uma conta Expo também pode mudar esse código. Nada disso vale no app instalado.

## O que não deu para verificar aqui

- **iPhone:** calendário do sistema, teclado sobre "Continuar", arrastar a folha, abrir uma tela com a folha descendo, gesto de voltar em "Mudar o plano" com o diálogo de descarte, vibração, VoiceOver e corte da letra grande.
- **Android:** só o pacote compila; P-42 pede um app instalado.
- **Uma falha no navegador, na rodada 1, provavelmente a P-79:** em 1 de 38 execuções do roteiro de mudanças, um toque não achou o botão em 5 s. Não guardei em qual passo, e não se repetiu, nem com dez navegadores ao mesmo tempo. Suspeito do relógio simulado do roteiro, mas não provei. Vale o QA insistir em toques rápidos nas folhas.
- Uso em treinos de verdade, que é o que esta entrega existe para testar.

VEREDITO: aprovado
