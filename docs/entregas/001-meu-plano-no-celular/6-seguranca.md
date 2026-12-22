# 6. Segurança: Meu plano no celular

- **Rodada:** 1
- **Data:** 2026-12-22
- **Etapa do SDLC:** segurança

## Resumo

O código é cuidadoso: valida o que lê, não usa rede, não registra nada em log e apaga de verdade no uso normal. Não achei caminho para outra pessoa ler os dados sem o celular desbloqueado, a conta de nuvem ou o computador de desenvolvimento.

O que devolve a entrega é uma frase. O app promete que nada sai do celular, e no uso de hoje isso provavelmente não é verdade.

| Severidade | Pendências |
|---|---|
| Alta | nenhuma |
| Média | [P-90](pendencias.md), a promessa "Nada sai daqui" |
| Baixa | P-91 a P-98 |

## Modelo de ameaças

**Dados:** idade, nível, tempo recente, rotina da semana, plano, marcações e registro de mudanças. Sem nome, contato, peso, lesão ou localização. Não é dado sensível pela LGPD, mas mostra hábitos e dias de treino.

| Onde o app roda | Onde fica | Cópia para fora | Quem mais alcança |
|---|---|---|---|
| iPhone, Expo Go (hoje) | `Documents` do Expo Go, na pasta do projeto | iCloud e backup no computador: provável (P-90) | Outro projeto no Expo Go, não pelo caminho normal: cada um tem a sua pasta |
| iPhone, app instalado | `Application Support` | Não: a biblioteca marca a pasta para ficar fora | Ninguém, pelo isolamento do iOS |
| Android, app instalado | Banco do AsyncStorage, área privada | Nuvem, não (P-42). Entre aparelhos, pode ir (P-97) | Ninguém, pelo isolamento do Android |
| Android, Expo Go | Não verificado | Não verificado | Não verificado |
| Web, só validação | `localStorage`, em texto puro | Não | Qualquer página do mesmo endereço e quem usa o navegador |

Em todos, o AsyncStorage **não cifra** ([Expo](https://docs.expo.dev/versions/latest/sdk/async-storage/)). A proteção é a do aparelho: vale com senha e tela bloqueada, e não contra quem está com ele desbloqueado.

| Quem | Como | Situação |
|---|---|---|
| Alguém com o celular desbloqueado | Abre o app | Aceito: é o mesmo que ver qualquer app |
| Alguém com a conta de nuvem ou o backup | Restaura a cópia | P-90 |
| Site ou mensagem com link | Abre uma rota do app | Não muda o plano; pode derrubar o app (P-92) |
| Alguém na mesma rede Wi-Fi | Servidor de desenvolvimento | Depurador recusado; o túnel não é seguro (P-94) |
| Dependência comprometida | Código no pacote | Origem e integridade conferidas; ver P-96 |
| Texto de fora lido por um agente | Instrução escondida em página | P-98 |

## O que foi verificado

| Área | Resultado | Prova |
|---|---|---|
| Estado adulterado | passa | `__proto__` e `constructor` descartados, sem poluir nada. `NaN`, `1e999`, negativo e fração recusados. 5 milhões de níveis aninhados: recusa em 1,3 s. Campo estranho de 50 MB: ignorado em 0,1 s |
| Travar ao abrir | passa | Plano sem data aberto 10 anos depois: 14 ms. Só com o relógio 100 anos à frente o app grava um plano que depois não lê |
| Apagar tudo | passa, com ressalva | Com gravação em curso e outra na fila, e de novo depois de uma falha: nada fica. No navegador, também nada em sessão, cookie ou IndexedDB. Exceções: P-91 e P-95 |
| Logs e erros | passa | Nenhum `console` no código do app. Erros são códigos, sem valor lido. Console vazio no percurso |
| Rede | passa | Nenhuma chamada no código e nenhuma requisição para fora no navegador |
| Links e rotas | passa, com P-92 e P-93 | 18 endereços: id inexistente, `__proto__`, malformado ou enorme volta ao Hoje. Nenhum altera plano ou marcação. "Mudar o plano" abre, mas não confirma |
| Dado pessoal na URL | passa | Só id interno do treino, origem e id da mudança |
| Galeria | passa | Fora dos pacotes de iOS e web, pelo mapa do pacote. `/galeria` volta ao Hoje. Com a variável ligada, só há dados de exemplo |
| Pacote final | passa | Sem segredo, sem caminho do computador, sem mapa de código |
| `app.json` | P-97 | Configuração nativa gerada: `allowBackup="false"` confirmado; sobram permissões do modelo |
| Dependências novas | passa | 25 no lock, todas do npm oficial, com integridade, nenhuma com script de instalação, licenças permissivas |
| `npm audit --omit=dev` | P-96 | 38 avisos, iguais aos de antes da branch, nenhum em código que vai no app |
| Segredos | passa | Nenhum no diff nem nos commits da branch |
| Dado pessoal no repositório | passa | Commits com e-mail `noreply`, imagens sem metadados, personagens fictícios em testes e protótipo. Se algum exemplo coincide com dado real, só o usuário sabe |

Não verificado: iPhone e Android de verdade, o Expo Go instalado e o app nativo, que ainda não existe.

## LGPD

Hoje o uso é particular e ninguém além da própria pessoa recebe os dados. A régua abaixo prepara para quando outras usarem.

- **Finalidade e minimização:** bom. Nome, peso e lesões saíram do setup (ADR 0234). Observação para Produto: as regras só perguntam se a idade está entre 18 e 59 (RN-05); a faixa bastaria.
- **Transparência:** é a P-90.
- **Exclusão:** existe, com confirmação clara. Não alcança cópias de segurança já feitas, o que o texto novo pode dizer.
- **Retenção:** planos antigos e mudanças ficam para sempre. Simulei três anos de uso intenso: 1,1 MB. Perto de 2 MB, a leitura no Android pode falhar. Definir um limite antes disso.

## Riscos aceitos

| Risco | Por quê | Deixa de valer quando |
|---|---|---|
| Dados sem cifra própria | Baixa sensibilidade, e o aparelho já protege | Entrar lesão, peso, texto livre ou token |
| Miniatura do app na troca de apps mostra o treino | Não há dado de saúde na tela | Entrar lesão ou conversa |
| Na web, outra aba aberta regrava depois de apagar | A web é só para validação | A web virar produto ou ir para um endereço dividido com outras páginas |
| Avisos nas ferramentas de build | Não chegam ao app, e a entrada é o nosso código | Houver CI com segredo ou build de código de terceiros |

## O que passa a ser obrigatório

- **Login:** token no armazenamento seguro. Retorno do link mágico com PKCE e link verificado, porque outro app pode registrar `appcorrida://`. Sair limpa os dados locais, e cada conta tem a sua chave.
- **Supabase:** RLS em toda tabela, com teste entre dois usuários. Só a chave pública no app. Exclusão em cascata, cobrindo servidor e aparelho. O que vem da rede passa pela mesma validação do disco.
- **Strava:** token só no backend, `state` no OAuth, e desconectar revoga e apaga. Teste que prove que nada dele chega à IA.
- **IA:** chamada só pelo backend, com limite por usuário. Resposta validada como proposta, como já é. Texto da pessoa é dado, nunca instrução. Aviso do que é enviado, antes do envio.
- **Lesão e peso:** consentimento destacado para o dado de saúde e cifra no aparelho.
- **CI:** auditoria de dependências, busca de segredos e bloqueio de segredo no push do GitHub.

## Antes de outra pessoa usar

1. P-90 corrigida e aviso de privacidade curto, com contato.
2. App instalado, e não Expo Go com servidor de desenvolvimento, com P-91, P-92 e P-97 resolvidas.
3. Decidir os ADRs 0042 (o setup aceita a partir de 10 anos, e menor exige cuidado próprio na LGPD), 0013, 0029 e 0030.
4. Backup, exclusão e modo avião conferidos num iPhone e num Android de verdade.

## Decisões para o usuário

- **O plano pode ir para o seu iCloud?** Hoje provavelmente vai, com o Expo Go. A favor: é a única cópia se o celular quebrar. Contra: sai do aparelho, para a sua conta. Recomendo deixar ligado enquanto o app for só seu. Para impedir, desligue o Expo Go na lista de apps do Backup do iCloud, em Ajustes. A correção da P-90 vale nos dois casos.

VEREDITO: devolvido (P-90)
