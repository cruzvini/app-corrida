# 6. Segurança: pendências do app

- **Rodada:** 1
- **Data:** 2026-12-30
- **Etapa do SDLC:** segurança
- **Código analisado:** `34290b1..33a700c`, 15 commits, nenhum enviado ao GitHub

## Resultado

**Nenhuma vulnerabilidade, e nada nos 15 commits impede o push.** Não achei segredo nem dado pessoal real, nem no estado final nem nas versões do meio. Abri uma pendência baixa, a P-610, que só passa a importar quando um provedor de fora propuser planos.

A entrega continua devolvida pela P-607, do QA. Os commits da rodada 2 precisam da mesma conferência antes do push.

## Modelo de ameaças

| Dado | Onde fica | Quem alcança | O que muda |
|---|---|---|---|
| Data e distância do objetivo longo (`historico.objetivoLongo`) | no plano salvo, na área privada do app | os mesmos da [004](../004-faixa-mais-limpa/6-seguranca.md) | campo novo. Repete o que o plano anterior já guarda |
| Leve sem o teto (`leveSemTetoKm`) | idem | idem | campo novo, só de treino |
| Resposta do treino e posição na tela | na memória, até a tela rolar | ninguém de fora | nada é salvo nem enviado |
| Plano, marcações e comentários | área privada do app, sem cifra | os mesmos da 004 | nada |

Guardar sem cifra continua aceito enquanto tudo for local. Deixa de ser com login, envio a servidor ou leitura pelo Piu.

## O que vai para o repositório público

| Item | Resultado | Prova |
|---|---|---|
| Segredo | passa | Gitleaks 8.30.1, o mesmo da CI e com o hash conferido, nos 15 commits: nada. Busca por padrão no texto de cada commit também |
| `antes-e-depois.png` | passa | Uma versão só, sem texto, EXIF nem data nos metadados. Mostra treinos "feitos" em janeiro de 2027, que ainda não chegou: não podem ser reais |
| Fixtures `estado-v3-*.txt` | passa | Datas só de março a dezembro de 2027, nenhum comentário, e a idade 34 que os testes já usavam (40 depois da troca do teste) |
| Docs e testes | passa | As datas de treino que encontrei são de 2027. Sem e-mail, caminho de computador ou captura do usuário |
| Autor e mensagens dos commits | passa | Só endereço `noreply` |

## O que foi verificado no app

| Área | Resultado | Prova |
|---|---|---|
| Minimização | passa | Os dois campos novos são usados pelas RN-113 e RN-114. A pessoa não informa nada a mais |
| Leitura do que está salvo | passa | Estraguei 3.000 cópias das fixtures, nos campos novos e nos treinos de que o objetivo é recuperado: 2.429 recusadas, 571 abertas e usáveis, nenhuma derrubou o motor |
| Proposta do provedor | **P-610** | `leveSemTetoKm` entra sem ser comparada com a leve da semana |
| Log, erro, URL, rede e permissões | passa | Nada novo no diff. `app.json` e a CI não mudaram |
| Dependências | passa | `package.json` e lock iguais aos da base. `npm audit --omit=dev`: 27 avisos (1 crítico, 3 altos), o mesmo total da 005, na [P-96 da 001](../001-meu-plano-no-celular/pendencias.md) |
| LGPD | passa | Finalidade igual. Os campos ficam dentro do plano, sem lugar novo de armazenamento, e a exclusão não está no diff |

## P-610 (baixa): a leve sem o teto não é conferida na proposta

O motor aceita a proposta com `leveSemTetoKm: 0` numa semana de leve de 11 km. O plano abre certo, mas, ao mudar a data do objetivo, as leves seguintes caem para 0,5, 1 e 1,5 km. Valor alto demais não faz mal: com 1.000, as leves continuam em 11.

**Não é explorável hoje:** o único provedor é o local, sem rede. O risco é aceito até existir um provedor de IA ou de rede. Caminho e correção em [`pendencias.md`](pendencias.md).

## Observações

- **P-600 a P-609** não têm efeito em segurança.
- **P-96:** continua valendo fazer logo a atualização compatível, porque o crítico (`cross-spawn`) só atinge o Windows, onde a 004 registra que o projeto é desenvolvido.

## Não verificado

- iPhone, Android e Expo Go de verdade.
- Quem consegue ver o board do Trello, que o `pedido.md` cita por link.
- Se as bibliotecas com aviso entram no pacote do app: vale a conferência da P-96, e as dependências não mudaram nesta entrega.

VEREDITO: aprovado
