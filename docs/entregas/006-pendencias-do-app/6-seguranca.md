# 6. Segurança: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** segurança
- **Código analisado:** rodada 2, `84a902a..2b9a21d`, 11 commits; rodada 1, `34290b1..33a700c`, 15 commits

## Rodada 2

**Nenhuma vulnerabilidade, e nada nos commits impede o push.** Não achei segredo nem dado pessoal real. A P-610 está corrigida. Abri a P-615, baixa: outros números da proposta continuam sem conferência, e ela também não é explorável hoje.

### O que vai para o repositório público

| Item | Resultado | Prova |
|---|---|---|
| Segredo | passa | Gitleaks 8.30.1, com o hash da CI: nada nos 11 commits, nem de `origin/main` até `2b9a21d`. Busca por padrão no texto de cada um dos 11 também |
| `textos-da-rodada-2.png` | passa | Uma versão só. Vista inteira: telas do app com o cenário de teste (Avançado, 34 anos, 12 de julho), sem nome, e-mail ou comentário. O arquivo só tem a imagem, sem texto, EXIF nem data |
| Docs e testes | passa | Todas as datas completas acrescentadas são de 2027. Sem e-mail, endereço de rede ou caminho de computador |
| Autor e mensagens | passa | Só endereço `noreply` |

### Dados novos

| Campo | Onde fica | Para que serve |
|---|---|---|
| `distanciaSemTetoKm` | treino do plano salvo | limite do longão (RN-122) |
| `maiorSemTetoKm` | histórico das respostas e medida da semana | o mesmo limite, na virada e em "Mudar o plano" |
| `partidaSemTetoKm` | histórico das respostas | não dizer que a pessoa correu o que não correu |
| `pelaLeveSemTeto` | motivo do ajuste | escolher a frase do aviso |

Todos têm uso e são calculados pelo motor: a pessoa não informa nada a mais. Ficam dentro do estado que o app já salvava, então o modelo de ameaças da rodada 1 e a exclusão não mudam.

### O que foi verificado no app

| Área | Resultado | Prova |
|---|---|---|
| P-610 (RN-124) | corrigida | O teste da CA-170 passa: 0, 4,5, 11,5 e 1.000 km recusados numa leve de 5. Nos quatro níveis, -1, texto, nulo, NaN e 1 bilhão também são recusados |
| `distanciaSemTetoKm` vinda do provedor | passa | É descartada na leitura e recalculada pela semana. Com 1.000 em todos os treinos, o plano sai igual ao normal |
| Leitura do que está salvo | passa | Estraguei 3.000 cópias de cinco estados, só nos campos novos e em `leveSemTetoKm`. 1.485 recusadas e 1.515 abertas, nenhuma com valor fora do formato. As abertas aguentaram 11 dias de uso, data nova e semana mais leve, sem travar, e nenhum treino passou de 21 km |
| Valor absurdo, mas no formato | passa | Em 10 das 1.515, o plano novo foi recusado porque a corrida mais longa saiu da faixa aceita. É a validação funcionando |
| Log, erro, URL, rede, permissões e CI | passa | Nada novo no diff |
| Dependências | passa | `package.json` e lock não mudaram. `npm audit --omit=dev`: os mesmos 27 avisos (1 crítico, 3 altos), na [P-96 da 001](../001-meu-plano-no-celular/pendencias.md) |

### P-615 (baixa): a leve e o volume da proposta não são conferidos

A RN-124 confere só a leve sem o teto. Nas semanas ainda sem treinos, a proposta pode trazer `leveKm: 1000`: o motor aceita, e, quando a semana chega, o app monta **leves de 1.000 km**. Medido no Iniciante, no Intermediário e no Avançado. Já era assim antes desta entrega.

**Não é explorável hoje**, pelo mesmo motivo da P-610: o único provedor é o local, sem rede. O risco é aceito até existir um provedor de IA ou de rede. Caminho e correção em [`pendencias.md`](pendencias.md).

P-611 a P-614 não têm efeito em segurança.

### Não verificado

- iPhone, Android e Expo Go de verdade.
- Os commits feitos depois de `2b9a21d`: este parecer e os do Tech Lead. A CI só os confere depois do push; antes dele, vale repetir a busca de segredo.

## Resultado da rodada 1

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
