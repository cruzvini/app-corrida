# 6. Segurança: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Etapa do SDLC:** segurança
- **Código analisado:** `origin/main..3a55251`

**Nenhuma vulnerabilidade e nenhuma pendência nova.** A entrega muda só o que a faixa mostra. Os 32 avisos do `npm install` já existiam, e nenhum código com falha entra no app.

## Modelo de ameaças

| Dado | Onde fica | Quem alcança | O que muda |
|---|---|---|---|
| Situação de cada treino e nome curto | na tela | quem vê o celular desbloqueado | aparece menos: saem a distância do que passou e o segundo nome |
| Data, treinos, distâncias e situações, por extenso | no leitor de tela | quem ouve o aparelho | o conteúdo é o mesmo; só a ordem pode mudar |
| Plano, marcações e comentários | área privada do app, sem cifra | os mesmos da [003](../003-ajustes-da-validacao/6-seguranca.md) | nada |

Guardar sem cifra continua aceito enquanto tudo for local. Deixa de ser com login, envio a servidor ou leitura pelo Piu.

## Os 32 avisos do `npm install`

**Já existiam.** O `package-lock.json` é idêntico ao da `main`, e a Segurança da 003 já contava 27 com `--omit=dev`.

**Nenhum alcança o app.** Exportei iOS, Android e web e procurei nos mapas dos pacotes as bibliotecas que têm a falha: nenhuma está lá.

| Grupo | Quantos | O que é |
|---|---|---|
| Só de desenvolvimento | 5, todos altos | `parse5` e quem depende dele, nos testes (`jest-expo`) |
| O npm conta como produção | 27: 1 crítico, 2 altos, 23 moderados e 1 baixo | ferramentas do Expo e do Jest, e o leitor de CSS do `react-native-svg`, que o app não importa |

`expo` e `react-native-svg` estão no app, mas são citados só pelo que puxam (`@expo/fingerprint` e `css-select`), que fica de fora.

**O crítico é o `cross-spawn` 7.0.6, que só vale no Windows**, onde o projeto agora é desenvolvido. Para explorar, é preciso que texto de fora chegue como argumento a um `.bat` ou `.cmd`. O caso mais exposto é o servidor do Expo, que abre o depurador a pedido da rede: ele chama um `.exe`, e a falha não se aplica. Os outros usos são do Expo, do ESLint e do Jest, na própria máquina. Não li cada um.

**Recomendação:** fazer agora a [P-96 da 001](../001-meu-plano-no-celular/pendencias.md), num `chore` separado: `npm update cross-spawn node-forge terser`. Simulei numa cópia do lock: tira o crítico e o baixo, e sobram 28 (24 com `--omit=dev`). Não rodei os testes com as versões novas. Não usar `npm audit fix --force`, que volta o Expo para o SDK 52.

## O que foi verificado

| Área | Resultado | Prova |
|---|---|---|
| Dado coletado ou salvo | passa | Nenhum campo novo. Leitura, gravação e migração não estão no diff |
| Estado salvo adulterado | passa | 12.000 adulterações em dois planos: 648 aceitas, e nenhuma derruba a virada do dia nem a faixa, em todas as semanas (7.392). A recusa não leva o valor lido |
| Log, erro, URL, rede e permissões | passa | Nada novo no diff do app e do motor |
| Terceiros no app | passa | Nenhum serviço de estatística ou de erro nos três pacotes |
| Dependências | passa | Nenhuma nova. O ícone de corrida vem do Phosphor, que já é do app |
| Segredo | passa | Nenhum no diff nem nos 14 commits |
| Dado pessoal nos arquivos | passa | Exemplos, testes e protótipo com dados inventados. Nenhuma imagem, e o protótipo não carrega nada de fora |
| LGPD | passa | Finalidade, aviso e "Apagar tudo" não mudam |

## Observações

- **E-mail pessoal nos commits.** Os 14 commits da branch têm como autor o e-mail pessoal do usuário, e não o `noreply` do GitHub. Não é exposição nova: ele está em commits públicos da `main` desde outubro. Os pareceres da 001 e da 003 diziam o contrário, e isto os corrige. Se o usuário quiser parar de publicá-lo, basta trocar o `user.email` do git pelo endereço `noreply` da conta. Vale para os próximos commits; os antigos só mudam reescrevendo o histórico, o que não recomendo.
- **P-431 e P-441** não têm efeito em segurança.

## Não verificado

iPhone, Android e Expo Go de verdade.

VEREDITO: aprovado
