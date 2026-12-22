# 4. Desenvolvimento: Meu plano no celular

- **Rodada:** 1
- **Data:** 2026-12-22
- **Etapa do SDLC:** desenvolvimento

Parecer da etapa inteira. O detalhe de cada parte está em [`4a-motor.md`](4a-motor.md) (regras), [`4b-visual.md`](4b-visual.md) (componentes) e [`4c1-estado.md`](4c1-estado.md) (textos, dados e estado). Aqui entram as telas e o conjunto.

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

## O que não deu para verificar aqui

- **iPhone:** calendário do sistema, teclado sobre "Continuar", arrastar a folha, abrir uma tela com a folha descendo, gesto de voltar em "Mudar o plano" com o diálogo de descarte, vibração, VoiceOver e corte da letra grande.
- **Android:** só o pacote compila; P-42 pede um app instalado.
- **Uma falha sem explicação no navegador:** em 1 de 38 execuções do roteiro de mudanças, um toque não achou o botão em 5 s. Não guardei em qual passo, e não se repetiu, nem com dez navegadores ao mesmo tempo. Suspeito do relógio simulado do roteiro, mas não provei. Vale o QA insistir em toques rápidos nas folhas.
- Uso em treinos de verdade, que é o que esta entrega existe para testar.

VEREDITO: aprovado
