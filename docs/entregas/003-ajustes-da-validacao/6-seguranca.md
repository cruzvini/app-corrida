# 6. Segurança: Ajustes da validação

- **Rodada:** 1
- **Data:** 2026-12-23
- **Etapa do SDLC:** segurança

**Nenhuma vulnerabilidade.** O comentário fica só no aparelho, e apagar apaga. Abri duas pendências baixas, [P-350 e P-351](pendencias.md), que não abrem rodada: entram na que o QA já abriu. Analisei só o código desde `feat/002-blocos-workout-e-cores`.

## Modelo de ameaças do que é novo

| Dado | Onde fica | Quem alcança |
|---|---|---|
| Comentário, que pode falar de lesão ou de como a pessoa está | na mesma chave do plano, sem cifra, na área privada do app | quem usa o celular desbloqueado, ou quem tem a cópia de segurança do iPhone. No Android, o app instalado fica fora dela |
| Grupos musculares | junto do comentário | os mesmos |
| Os dois, na prévia web | no navegador | quem usa aquele navegador. É só para conferir: não escrever ali nada de verdade |

O dado é mais sensível que os outros, mas o alcance é o mesmo do plano. Guardar sem cifra continua aceito enquanto tudo for local. Deixa de ser aceitável com login, envio a servidor ou leitura pelo Piu, que ainda precisa de autorização da pessoa (RN-86).

## O que foi verificado

| Área | Resultado | Prova |
|---|---|---|
| Onde o texto existe | passa | Em 111 estados com comentário, ele só aparece no registro do treino: nem no plano, nem na cópia de desfazer, nem no registro de mudanças, nem em 1.141 prévias |
| `.workout` | passa | 1.853 arquivos gerados, 74 deles de treino com comentário, e nenhum o leva |
| Apagar um comentário | passa | Apagar e depois desfazer a mudança do plano: não voltou em nenhum dos 1.141 casos |
| "Apagar tudo" | passa, com P-350 | No navegador, não sobra nada guardado. Apagar com uma gravação em curso também não o traz de volta (teste da loja) |
| Log, erro, URL e rede | passa | A falha ao salvar descarta o motivo. O endereço leva só o identificador do treino. Nenhum pedido para fora |
| Texto malicioso | passa | HTML, script, controle e inversão de direção aparecem como texto e nada executa, no Hoje, no detalhe e na folha |
| Estado versão 3 adulterado | passa | 28.500 adulterações, 17.130 aceitas: nenhuma derrubou a leitura, a virada do dia nem a faixa. Registro estragado sai sozinho e o plano abre |
| `.workout` na web | passa | O toque mostra a frase e mais nada: sem arquivo, download, aba, pedido de rede ou mudança no que está guardado |
| Aviso à pessoa | passa | Boas-vindas e Perfil dizem que os dados podem entrar na cópia de segurança. Na folha, "Fica neste celular e não muda o plano." basta, porque não promete "só" |
| Minimização | passa | Comentário e grupos são opcionais e têm uso na tela (RN-83 e RN-84). Nada mais passou a ser guardado sobre a pessoa |
| Dependências | passa | Nenhuma nova, e o `package-lock.json` não mudou |
| `npm audit --omit=dev` | P-96 da 001 | 27 avisos, com o mesmo lock: 1 crítico e 2 altos. O crítico só vale no Windows, em ferramenta de build. Nenhum código dos altos está no pacote web |
| Repositório público | passa | Diff e 30 commits sem segredo, e-mail, nome ou caminho pessoal. Os estados de teste são declarados inventados. Nenhuma imagem nova |
| Dados de uso no app | passa | Exportei a web de novo: nenhum serviço de estatística ou de erro no pacote |

## O CLI do Supabase

A chamada a `eu.i.posthog.com` é dele, e não do app. **Vale desligar:** não expõe treino nem segredo, mas conta a terceiros o uso da máquina e não serve ao projeto. O que ele envia e como desligar estão na P-351.

## Observações

- **Texto enorme no arquivo alterado:** com 1 milhão de caracteres, o app abre em cerca de 1 s e a folha "Como foi?", em 7 s. Só acontece se alguém já mexe na área privada do app, então não é vulnerabilidade. Cortar na leitura iria contra "nunca cortado em silêncio" (RN-84).
- **Comentário que não se consegue ler** some na gravação seguinte. É o que a RN-93 pede, para o plano abrir.
- **P-96:** a atualização compatível do `cross-spawn` tira o crítico. Vale fazer logo se o desenvolvimento for no Windows.

## Não verificado

iPhone, Android e Expo Go de verdade: texto malicioso ou enorme no campo nativo, e o que o teclado do aparelho aprende do que a pessoa escreve.

VEREDITO: aprovado
