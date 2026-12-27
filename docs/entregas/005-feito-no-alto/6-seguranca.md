# 6. Segurança: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Etapa do SDLC:** segurança
- **Código analisado:** `origin/main..5d0b54f`, 8 commits (hashes de depois da correção da P-504). A branch ainda não está no GitHub.

**Não fazer o push antes de corrigir a P-504.** O código não tem vulnerabilidade. O problema está nos docs: o pedido e as imagens mostram o treino que o usuário marcou no próprio iPhone, e o repositório é público.

## P-504 (baixa): treino real nos docs e nas imagens

O `pedido.md` transcreve a tela do usuário, com data, treino e resposta. A `2-ux.md` e as duas imagens repetem a data e o treino. Comparei com a captura que ele anexou à conversa, e coincidem. Caminho e correção estão em [`pendencias.md`](pendencias.md).

A severidade é baixa porque é um treino só, sem nome, local ou dado de saúde. Por isso não abre rodada. Mas publicar não tem volta, então a correção vem antes do push e **entra nos commits que já existem**: um commit por cima deixaria a versão antiga no histórico.

## Modelo de ameaças

| Dado | Onde fica | Quem alcança | O que muda |
|---|---|---|---|
| Situação do treino | na tela, agora no alto | quem vê o celular desbloqueado | só o lugar |
| Nome e situação, no detalhe | no leitor de tela | quem ouve o aparelho | lidos juntos; os dois já eram lidos |
| Plano, marcações e comentários | área privada do app, sem cifra | os mesmos da [004](../004-faixa-mais-limpa/6-seguranca.md) | nada |
| Um treino do usuário | docs e imagens desta entrega | qualquer pessoa, depois do push | **novo: P-504** |

Guardar sem cifra continua aceito enquanto tudo for local. Deixa de ser com login, envio a servidor ou leitura pelo Piu.

## O que foi verificado

| Área | Resultado | Prova |
|---|---|---|
| Dado coletado ou salvo | passa | Nenhum campo novo. O motor, a leitura e a gravação não estão no diff |
| Entrada de dados | passa | Nenhuma nova. As larguras medidas na tela só escolhem o lugar do "Feito" |
| Log, erro, URL, rede e permissões | passa | Nada novo no diff do app. `app.json` e a CI não mudaram |
| Dependências | passa | `package.json` e lock iguais aos da `main`. `npm audit --omit=dev` dá os mesmos 27 avisos da 004, que seguem na [P-96 da 001](../001-meu-plano-no-celular/pendencias.md) |
| Segredo | passa | Gitleaks 8.30.1, o mesmo da CI, nos 8 commits: nada. Busca por padrão também |
| Autor dos commits | passa | Só endereço `noreply` |
| Metadados das imagens | passa | Os dois PNG não têm texto, EXIF nem data |
| Dado pessoal em docs e imagens | **não passa** | P-504 |
| Dado pessoal nos testes e na galeria | passa | Só o diff: planos inventados, e as datas dos testes são de 2027 |
| LGPD | passa no app | Finalidade, aviso e "Apagar tudo" não mudam |

## Observações

- **Para as próximas entregas:** descrever a captura do usuário sem data nem valores, e gerar imagem com plano em data inventada.
- **P-500 a P-503** não têm efeito em segurança.

## Não verificado

- iPhone, Android e Expo Go de verdade.
- O card do Trello. Se a captura ou a data estiver lá, vale conferir quem vê o board.

VEREDITO: aprovado
