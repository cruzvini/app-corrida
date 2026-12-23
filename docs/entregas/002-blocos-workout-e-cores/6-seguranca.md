# 6. Segurança: Blocos, .workout e cores

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** segurança

## Rodada 2

**Tudo o que pedi foi feito, e nenhuma pendência nova.** Analisei só o código de `4289bcd..fc26eca`. O que está abaixo desta seção é da rodada 1.

| Pendência | Prova | Resultado |
|---|---|---|
| P-244, condição 1: no cache | Mesma pasta, só do app | passa |
| Condição 2: o prazo só apaga a cópia dele | Toda cópia nova cancela o prazo anterior antes de gravar | passa |
| Condição 3: apagar na hora | "Apagar tudo" e falha antes da folha cancelam o prazo. Apagar durante a gravação impede a folha de abrir, e nada fica | passa |
| Condição 4: um treino só, falha muda | Cópia que não sai impede a nova. Nada em log | passa |
| P-250 | 39 mil adulterações dos quatro planos da 001, com 3.557 aceitas: nenhuma derruba a abertura nem a exportação. Eram 20 na rodada 1. Outro erro leva à tela de falha, que deixa apagar e não regrava o arquivo | passa |
| P-251 | O plano sai mesmo com a cópia presa, e a tela diz o que ficou | passa |
| P-203 | Fecha com as de cima | passa |

- **Efeito novo, aceito:** se a cópia anterior não sai do disco, compartilhar falha com "Não consegui preparar o treino. Tente de novo." Prefiro assim: perde-se o compartilhamento, e não o controle do que ficou guardado. Cada toque e cada abertura tentam apagar de novo.
- **A conta para em segundo plano.** Com o app esquecido no fundo, a cópia dura mais que um minuto. Aceito pelo mesmo motivo da rodada 1: ela tem menos do que o plano, na mesma área privada.
- **Dependências, permissões, rede, log, segredo e dado pessoal:** nada novo no diff nem nos 16 commits. O lock não mudou, então não repeti o `npm audit` (P-96 da 001).

Continua com o usuário a decisão sobre os paces, no fim deste parecer. Não verificado: iPhone, Expo Go e Apple Watch de verdade.

## Rodada 1

**Nenhuma vulnerabilidade.** O arquivo leva só o treino, e nada sai sem a pessoa escolher para onde. Analisei só o que mudou desde a 001. Achei dois defeitos de robustez, os dois baixos: [P-250 e P-251](pendencias.md). A P-244, do QA, continua valendo como devolução.

**Decisão sobre a P-244: aceito** apagar cerca de 1 min depois do fechamento, antes de novo compartilhamento, ao abrir e em "Apagar tudo". A cópia tem menos do que o plano que já está sem cifra na mesma área privada. As quatro condições estão na pendência; a que mais importa é o contador apagar só a cópia dele.

## Modelo de ameaças do que é novo

| Dado | Onde fica | Quem alcança |
|---|---|---|
| Cópia do treino | cache do app, fora do backup do iPhone | só o app, e o destino que a pessoa escolher na folha |
| Treino já compartilhado | no destino: relógio, conversa, Arquivos | quem estiver lá. O app não alcança mais, e "Apagar tudo?" avisa |
| Tempo recente de antes e de depois, no registro de mudanças | junto do plano | o mesmo que já alcançava o plano (6-seguranca da 001) |

O que o arquivo pode contar a quem o recebe: o tipo do treino, a medida e os paces. No dia do objetivo, o pace da meta. Não dá para tirar dele quem é a pessoa, onde ou quando corre.

## O que foi verificado

| Área | Resultado | Prova |
|---|---|---|
| Conteúdo do `.workout` | passa | Só identificador, nome, passos e alertas no código que o escreve; o leitor dos testes recusa campo desconhecido. Sem data, idade, tempo recente ou identificação do app |
| Nome do arquivo | passa | Só tipo e medida. Em cerca de 10 mil estados adulterados e aceitos, nenhum fugiu de letras, números e hífen |
| Identificador | passa | UUID aleatório do iOS, novo a cada toque, sem ligação com o aparelho nem com o treino. Dois envios do mesmo treino não se ligam por ele |
| Cópia temporária | passa, com P-244 | Pasta própria no cache. Sem tipo declarado, a biblioteca não cria uma segunda cópia |
| Aviso à pessoa | passa | Antes do botão, o texto diz se a cópia leva alerta de zona, de pace ou dos dois. Só há pace no arquivo quando há esse alerta. Perfil e "Apagar tudo?" falam do que foi compartilhado |
| Migração e leitura da versão 2 | passa, com P-250 | 112 mil adulterações em quatro planos, nas duas versões: a leitura nunca lança. Campo estranho e `__proto__` são descartados; 2 milhões de níveis, recusados em 0,3 s; versão futura, recusada |
| `tempoInformadoEm` | passa | Necessário: conta o prazo da meta (RN-68). Só data válida entra, e data distante não trava. Fica dentro do plano e sai com ele |
| "Apagar tudo" | passa, com P-251 | Uma chave só no disco, mais a pasta da cópia |
| Log, rede e URL | passa | Nada no diff. A rota nova leva só a origem. A falha ao compartilhar descarta o motivo, que poderia trazer o nome do arquivo |
| `expo-sharing` e `expo-file-system` | passa | npm oficial, com integridade no lock, MIT, sem script de instalação. O segundo já vinha com o `expo`. As assinaturas do npm não foram conferidas: a rede daqui bloqueia o serviço |
| `npm audit --omit=dev` | P-96 da 001 | 39 avisos; na 001, 38. O novo é o `expo-sharing`, pelas ferramentas de build que já estavam na conta. Nenhuma falha nova |
| `app.json` e permissões | passa | Só cores. Nenhuma permissão pedida, e receber arquivos de outros apps continua desligado |
| Repositório público | passa | Diff e 25 commits da branch sem segredo, e-mail, nome ou caminho pessoal. Os dois `.workout` têm UUID aleatório e treino genérico; os planos de teste são declarados fictícios; os ícones não têm metadados |

## Observações

- **Primeiro app instalado (P-97 da 001):** no Android, o `expo-sharing` acrescenta um provedor de arquivos que o app não usa. Não é exportado, mas dá para deixar fora do Android.
- **"Tirar" o tempo recente** não o tira do registro de mudanças, que serve para desfazer e para a pessoa entender o plano. Só "Apagar tudo" o apaga. Aceito enquanto o dado for só do aparelho; rever com login.
- **Teste no relógio (P-200 e P-211):** anotar aqui só modelo e versões. Captura de tela pode mostrar nome do aparelho e saúde.

## Não verificado

iPhone, Expo Go e Apple Watch de verdade: que a cópia fica mesmo no cache do Expo Go e some, e o que o app Exercício guarda ou sincroniza depois de importar.

## Decisões para o usuário

- **Os seus paces podem ir dentro do arquivo?** É o primeiro dado que sai do app, e a escolha seguiu a recomendação sem você ter sido perguntado. A favor: sem eles, o relógio não avisa o ritmo do treino forte. Contra: quem receber o arquivo vê o seu ritmo e, no dia do objetivo, a sua meta. Recomendo manter: nada sai sem o seu toque, e a tela avisa antes.

VEREDITO: aprovado
