# 2. UX: Blocos, .workout e cores

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Base:** [`2-ux.md` da 001](../001-meu-plano-no-celular/2-ux.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md).

**Como ler:** texto entre aspas é o texto exato da interface. `{chaves}` são valores. Cor, fonte, espaço, ícone e a forma da faixa de 7 dias são do Design e da escolha do usuário.

## Rodada 2

Os textos foram corrigidos no lugar. Sem pesquisa nova e sem escopo novo.

| Pendência | Decisão | Onde |
|---|---|---|
| P-241 | uma frase embaixo do campo e a mesma na prévia. Pace que o corte reduz a um número só segue o texto "sem pace" | Tempo recente; Hoje e Detalhe, dia do objetivo; UX-31, 34 |
| P-251 | mensagem no alto do primeiro passo do setup, sem botão | "Apagar tudo" com a cópia que ficou; UX-35 |
| P-240 | "A meta agora é {57:40}." também ao voltar à sugestão. Resultado igual: "Você ainda não mudou nada." | Com o plano em andamento; UX-36 |
| P-242 | a nota do longão só sai quando o ritmo é a causa. O texto não muda | Prévia; UX-37 |
| P-243 | corrida com blocos antigos não tem a seção "Como fazer", nem o título, nem outro texto no lugar | "Como fazer"; UX-24 |
| P-220 | os nomes curtos do Design ficam. A medida volta ao leitor de tela | Faixa de 7 dias; UX-32 |
| P-221 | legenda e nomes nas raias confirmados | Detalhe |
| P-231 | as sete leituras do Desenvolvedor confirmadas, sem mudança no app | Tempo recente; Compartilhar |

**O que o Desenvolvedor muda:** P-240 a P-243 e P-251. P-220, P-221 e P-231 não pedem código.

## Pesquisa e o que ela mudou

| Achado | Fonte | O que mudou aqui |
|---|---|---|
| O corredor que vê pace, coração e sensação discordarem recebe da Runna o conselho de confiar no esforço. Para não sair da zona 2, ela aceita até trechos de caminhada | [Runna, corridas leves](https://support.runna.com/en/articles/15820108-how-to-make-the-most-of-your-easy-runs) | A explicação da zona termina num exemplo de sensação. O "Como fazer" do leve diz que caminhar um pouco também vale. Apoia a zona como alerta do leve (decisão 2 de Produto) |
| Um relógio que apita sem parar, mesmo com o ritmo na faixa, levou este corredor a pedir um jeito de desligar o alerta do treino | [Fórum da Garmin](https://forums.garmin.com/outdoor-recreation/outdoor-recreation/f/epix-2/424683/daily-suggested-workout-on-epix-2-inaccurate-pace-alerts-no-way-to-edit-disable-notifications) | A pessoa lê que tipo de alerta vai na cópia **antes** de compartilhar. Aquecimento, trote e desaquecimento seguem sem alerta (RN-72) e, no Hoje, sem zona nem pace |
| O iOS 26 cortou o caminho da Runna até o app da Apple para os relógios mais antigos (Series 4 e o primeiro SE) | [the5krunner](https://the5krunner.com/2026/11/12/runna-apple-watch/) | Ter um Apple Watch pareado não garante. Nenhum texto promete que vai abrir, e o modelo entra no teste (P-211) |

**Limites:** o caso da Garmin é um relato só, sem respostas. A busca trouxe outros tópicos com o mesmo pedido no título ([Garmin](https://forums.garmin.com/sports-fitness/running-multisport/f/forerunner-955-series/300245/disable-hr-zone-alerts-during-workouts), [Apple](https://discussions-jp-prz.apple.com/thread/255061188)), que não abri. Não achei quem descreva o que o iPhone mostra ao receber um `.workout`: a [página sobre compartilhar treinos do Apple Watch](https://www.myhealthyapple.com/how-to-share-your-custom-apple-watch-workouts-with-friends-family-and-clients) para no envio. Só o teste da P-200 responde. Não li Reddit nem avaliações de loja.

## O que muda no design existente

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Hoje e detalhe com as mesmas linhas de bloco | Hoje resumido, detalhe completo | Com até cinco blocos e três dados em cada, viraria tabela, e "Marcar como feito" sairia da tela | 0250 |
| Trote em linha própria no Hoje | na segunda linha das repetições | É uma coisa só: "3 × 1 km com trote" | 0250 |
| Toda ação do detalhe no rodapé | compartilhar fica no corpo | Não é de todo dia nem de toda pessoa. O rodapé é de marcar e mudar | 0250 |
| Tempo recente só dentro de "Mudar o plano" | também direto do detalhe e do Perfil | Muda sem recomeçar o plano, então não precisa passar pelas outras respostas | 0250 |
| "Tempo de hoje" no resumo e "Tempo recente" no Perfil | "Tempo recente" nos dois | Um nome só | texto |

## Nomes e formatos

| Esforço (RN-63) | Nome | O que se sente | Zona |
|---|---|---|---|
| Bem leve | "Bem leve" | "dá para cantar" | "zona 1 ou 2" |
| Leve | "Leve" | "dá para conversar" | "zona 2" |
| Moderado | "Moderado" | "frases curtas" | "zona 3" |
| Forte | "Forte" | "só palavras soltas" | "zona 4" |
| Muito forte | "Muito forte" | "sem conversa" | "zona 5" |

- "Zona" sempre por extenso, nunca "Z2". Distância de bloco em km ("0,5 km"); repetição e trote abaixo de 1 km, em metros.
- A interface não diz "exportar", "arquivo", ".workout", "bpm" nem "frequência máxima". A palavra é "compartilhar", a mesma do iPhone.

## Hoje: o card do treino

**Uma linha por bloco**, na ordem em que se corre: à esquerda, o que é e quanto; à direita, o que segurar. A zona vem sempre por último.

| Bloco | À esquerda | À direita, com pace | À direita, sem pace |
|---|---|---|---|
| Aquecimento, desaquecimento | "Aquecimento {1,5 km}" | "Bem leve" | "Bem leve" |
| Leve | "Leve {6,5 km}" | "{6:45 a 7:35/km}, zona 2" | "Dá para conversar, zona 2" |
| Moderado | "Moderado {3 km}" | "{6:10 a 6:40/km}, zona 3" | "Frases curtas, zona 3" |
| Forte, no progressivo | "Forte {1 km}" | "{5:50 a 6:10/km}, zona 4" | "Só palavras soltas, zona 4" |
| Repetições, em duas linhas | "{3} × {1 km}" e, embaixo, "{Forte}, com trote de {250 m} entre elas" | "{5:50 a 6:10/km}, zona 4" | "Só palavras soltas, zona 4" ou "Sem conversa, zona 5" |
| Caminhada | "Caminhada 5 min" | – | nada |
| Corrida e caminhada, em duas linhas | "Corra {1 min}, caminhe {2 min}, {8} vezes" e, embaixo, "Correndo: leve, dá para conversar, zona 2" | – | nada |
| Corrida contínua, etapas 8 e 9 | "Corrida {25} min" | – | "Dá para conversar, zona 2" |

**Por que o aquecimento, o trote e o desaquecimento dizem só "Bem leve":** ninguém confere a zona ali, e o relógio também não avisa nesses trechos. Com a zona, "Desaquecimento 0,5 km" passaria da largura de 375 pt, pela minha conta, e viraria duas linhas. A zona e o pace deles estão no detalhe, assim como a zona da caminhada (P-210). O Hoje também não explica zona, não oferece pace e não fala de relógio.

**Cabe em 375 × 667 (UX-01)**, por conta sobre a medição da 001 (quatro linhas de 36 pt terminam em 570, e a barra começa em 609), ainda não medida no app. "Marcar como feito" termina até 570 no leve e no longão, em cerca de 591 no limiar e no intervalado, e em cerca de 606 no progressivo, que tem cinco linhas. Ali **sobram 3 pt**, e o Design precisa abrir folga.

**Dia do objetivo**, no lugar dos blocos, terminando sempre em "Comece mais devagar do que dá vontade.":

- Com meta: "Meta de {56:50}, ritmo de {5:41}/km" / "Forte, só palavras soltas, zona 4".
- "Completar" com tempo recente: "Ritmo de {6:10 a 6:40/km}" / "Moderado, frases curtas, zona 3". Sem pace, inclusive quando o corte deixa um número só (RN-66): só a segunda linha.

## Detalhe do treino

**Ordem:** como na 001 até os blocos; depois "Blocos", zona, oferta de pace, "Como fazer", "Apple Watch" e nota de mudança. Uma rolada mostra tudo depois dos blocos, então vem antes o que serve a todos.

**Blocos.** Duas linhas em cada: na primeira, o que é e, à direita, o pace, se houver; na segunda, o esforço e a zona.

| Bloco | Linha 1 | Linha 2 |
|---|---|---|
| Aquecimento, desaquecimento | "Aquecimento {1,5 km}" | "Bem leve, dá para cantar, zona 1 ou 2" |
| Leve, moderado, forte | "Leve {6,5 km}" | "Dá para conversar, zona 2": não repete o nome |
| Repetições | "{3} × {1 km}" | "Forte, só palavras soltas, zona 4" |
| Trote, linha própria | "Trote de {250 m} entre elas" | "Bem leve, dá para cantar": sem zona (RN-63) |
| Caminhada | "Caminhada 5 min" | "Zona 1" |
| Corrida e caminhada | "Corra {1 min}, caminhe {2 min}, {8} vezes" | "Correndo: leve, dá para conversar, zona 2. Caminhando: zona 1." |
| Corrida contínua | "Corrida {25} min" | "Leve, dá para conversar, zona 2" |
| Objetivo | com meta, "Ritmo da meta"; sem meta, "Ritmo". Quem decide é a meta, e não o pace ser um número só | "Forte, só palavras soltas, zona 4" |

Treino feito ou passado de antes da atualização (RN-69) mostra o que está salvo, sem zona, sem a explicação dela e sem "Como fazer".

**Raias (P-221):** a legenda é "Zona cardíaca de cada trecho", e os cinco nomes ao lado são os da tabela de esforços. A legenda não explica a zona: isso continua só embaixo dos blocos. Raias, nomes e legenda ficam fora do leitor de tela, porque os blocos dizem tudo.

**Zona, explicada uma vez**, logo abaixo do último bloco, em texto de apoio sempre visível (são duas frases: abrir e fechar custaria mais que ler): "Zona é a faixa da frequência cardíaca, de 1 a 5, que o relógio mostra. Sem relógio ou na dúvida, siga as palavras: se dá para conversar, está leve, mesmo em outra zona ou pace." Sem pace, termina em "…mesmo em outra zona."

**Oferta de pace**, um link abaixo da zona: "Adicionar pace aos treinos". Só em corrida prevista e sem tempo recente informado, menos na corrida e caminhada. Leva à tela do tempo recente.

### "Como fazer"

| Tipo | Texto |
|---|---|
| Leve | "Corra num ritmo em que dá para conversar. Se faltar ar, desacelere. Caminhar um pouco também vale." |
| Longão | "É o treino mais importante da semana. Vá devagar do começo ao fim: aqui vale a distância, não a velocidade." |
| Longão com trecho moderado | "Vá devagar na parte leve. Só no trecho moderado aperte um pouco, sem perder as frases curtas." |
| Progressivo | "Comece leve e acelere um pouco a cada trecho. Guarde fôlego: o mais puxado vem logo antes do desaquecimento." |
| Limiar | "Corra forte e constante nas repetições, num ritmo que você seguraria por cerca de uma hora. Só saem palavras soltas. No trote, recupere o fôlego." |
| Intervalado | "Corra muito forte nas repetições, sem disparar: a última deve sair no ritmo da primeira. A zona 5 demora a aparecer, então siga o esforço. No trote, vá bem devagar." |
| Ritmo do objetivo, corrida e caminhada, objetivo e outra atividade | sem mudança |

O longão usa a segunda frase quando tem bloco moderado, e não quando tem mais de um bloco (P-201).

**Corrida com os blocos antigos (P-243):** a seção não existe, nem o título, e nada entra no lugar. Vale para todos os tipos de corrida, também se a pessoa desmarcar o treino. Ele já passou, e os blocos salvos dizem o que foi. Outra atividade continua com o texto dela.

## Compartilhar com o Apple Watch

Seção no detalhe, com o título "Apple Watch". O texto vem antes do botão, na tela e no leitor de tela. **Existe só** no iPhone e nos treinos da RN-70; fora disso, nem título nem explicação.

| Caso | Texto acima do botão |
|---|---|
| Normal | "Precisa de um Apple Watch pareado com este iPhone. Ao compartilhar, escolha o app Exercício. A cópia leva alerta de {zona} e não muda sozinha: se o treino mudar no plano, compartilhe de novo." |
| `{zona}`, pelos alertas do treino (RN-72) | "zona", "pace" ou "zona e de pace". Nenhum alerta: "A cópia não muda sozinha: se o treino…" |
| O treino mudou de tipo ou distância (nota "Era…") | "Este treino mudou no plano. Se você compartilhou antes disso, compartilhe de novo: aquela cópia não muda. Precisa de um Apple Watch pareado com este iPhone. Ao compartilhar, escolha o app Exercício. A cópia leva alerta de {zona}." |

| Momento | O que acontece |
|---|---|
| Botão | "Compartilhar com o Apple Watch", secundário. Abre a folha de compartilhar do iPhone, sem outra folha antes. Enquanto prepara, não aceita outro toque |
| Compartilhou ou cancelou | **o mesmo nos dois:** volta ao detalhe, no mesmo ponto da rolagem, com o foco no botão. Nenhuma mensagem, marca, registro ou troca de texto, porque o app não sabe o que houve |
| Falhou antes de abrir a folha | embaixo do botão: "Não consegui preparar o treino. Tente de novo." A tela rola até a mensagem, que nasceria atrás do rodapé (P-231). O leitor de tela anuncia. Some no próximo toque ou ao sair |

- O app não guarda que o treino foi compartilhado. Por isso o aviso de mudança diz "se você compartilhou". Treino que só mudou de dia usa o texto normal: a cópia antiga ainda serve.
- **Perfil, só no iPhone** (P-203): "O app não envia os seus dados. Eles ficam neste celular e podem entrar na cópia de segurança dele. Um treino só sai do app quando você compartilha. Se você desinstalar o app ou trocar de celular, pode perder o plano."
- **"Apagar tudo?", só no iPhone**, última frase: "Uma cópia de segurança já feita pelo celular e os treinos que você compartilhou não são apagados."

### "Apagar tudo" com a cópia que ficou (P-251)

| Caso | O que a pessoa vê |
|---|---|
| Saíram o plano e a cópia | o setup vazio, sem mensagem, como na 001 |
| Só a cópia ficou | o setup vazio e, no alto do primeiro passo, antes do título: "O plano, as marcações e as suas respostas foram apagados. Só ficou no app a cópia de um treino que você compartilhou. Na próxima vez que você abrir o app, ele tenta apagar essa cópia." |
| O plano ficou, com ou sem a cópia | a falha de hoje, na mesma tela, que deixa tentar de novo |

- É informação: não tem tom de risco, botão nem outro toque, e "Continuar" funciona. O leitor de tela lê a mensagem ao chegar ao setup, antes do título.
- Some ao sair do primeiro passo ou ao fechar o app, e não volta. Se a próxima abertura também falhar, nada aparece (RN-76).
- Vale igual para quem apagou pelo Perfil e pela tela "Não consegui abrir o seu plano".

## Tempo recente

### Tempo em que nem o leve tem pace (P-241)

"Com esse tempo, o pace do seu leve passa de 15:00/km, e o app mostra pace só até aí. Nos trechos leves, valem o esforço e a zona."

- **Onde:** embaixo da ajuda do campo "Tempo", no S2, no S5 e na tela do tempo recente (também dentro de "Mudar o plano"), e no apoio da prévia. A frase é a mesma.
- **Quando:** o tempo é válido e o leve fica sem pace (RN-66). Aparece com o tempo completo, como a meta, e some se ele mudar. Com erro no campo, só o erro.
- **Como:** texto de apoio, sem ícone nem cor de aviso. Não impede de continuar e não pede outro tempo. O leitor de tela anuncia uma vez, quando ela aparece, sem tirar o foco do campo.
- Diz "trechos leves" porque o leve também está no longão e no progressivo. Os mais rápidos podem ter pace, e "só até aí" não promete nem nega.
- **Corrida e caminhada:** a frase entra no lugar de "O pace aparece quando os treinos passarem a ser só de corrida.", que ali seria falso.
- **No limite rápido (2:30/km)** não há frase: o leve sempre tem pace, e o trecho sem pace já mostra o esforço.

### No setup (S2), em "Completar" e "Sem objetivo"

Só no setup do primeiro plano. Em "Mudar o plano" e no plano novo, a linha "Tempo recente" já é a oferta (P-231).

Dentro do nível escolhido, abaixo de "Sua corrida mais longa", menos em "Começando do zero":

| Estado | Texto e comportamento |
|---|---|
| Fechado, o inicial | link "Tenho um tempo recente" / apoio "Opcional. Com ele, as corridas vêm também com o pace." |
| Aberto, no lugar do link | rótulo "Seu tempo recente", os atalhos de distância e o campo "Tempo" do S5. Ajuda: "Dos últimos 3 meses, de prova ou de treino em que você correu o mais rápido que conseguia." Link "Seguir sem o tempo", que limpa e fecha |
| Aberto e vazio | "Continuar" segue, sem erro |
| Pela metade ou inválido | os erros do S5, com "Seguir sem o tempo" à vista |

- Trocar para "Começando do zero" esconde o tempo e não o usa. Voltar a outro nível traz de volta. Trocar de objetivo mantém o tempo, e a meta só existe em "Melhorar o tempo".
- **S5** ("Melhorar o tempo"): continua onde está. O apoio passa a terminar em "…Sem ele, o treino diz o esforço em palavras e a zona.", e o campo ganha a ajuda acima.
- **Resumo do setup:** linha "Tempo recente" com "{5 km em 28:00}" e "Editar". Sem tempo, a linha só aparece em "Melhorar o tempo" ("Sem tempo recente, treinos por esforço e zona") e no plano novo depois do concluído, que não passa pelo S2.

### Com o plano em andamento

Três entradas (P-204):

- **Detalhe:** o link "Adicionar pace aos treinos", onde a pergunta nasce.
- **Perfil**, linha "Tempo recente", sempre visível: "Não informado" e "Informar", ou "{5 km em 28:00}" e "Editar". Plano concluído: só o valor.
- **Mudar o plano**, linha "Tempo recente", sempre visível: o valor ou "Sem tempo recente, treinos por esforço e zona", com "Editar". Na folha do Plano, o apoio de "Mudar outras respostas" vira "Objetivo, nível, tempo recente, corridas por semana e atividades."

**Tela do tempo recente:** é o S5, sem contagem. O campo da meta só aparece em "Melhorar o tempo".

| Elemento | Texto e comportamento |
|---|---|
| Título | "Qual é o seu tempo hoje?" |
| Apoio, em "Completar" e "Sem objetivo" | "Com um tempo dos últimos 3 meses, as corridas vêm também com o pace, como referência para treinar." |
| Nota, em corrida e caminhada | "O pace aparece quando os treinos passarem a ser só de corrida." |
| Botão | "Ver o que muda", vindo do detalhe ou do Perfil; "Salvar", vindo de Mudar o plano |
| Tirar, se já há tempo | botão secundário "Tirar o tempo", que segue para a prévia (ou para as respostas). Sem tempo informado, não aparece |
| Ao passar para "Melhorar o tempo" em "Mudar o plano" | o secundário é "Não tenho um tempo recente", como no S5: sem ele, não haveria saída (P-231) |
| Aviso "Meta puxada" | só depois que a pessoa muda o tempo ou a meta. Antes, mediria o prazo de hoje com um tempo do começo do plano (P-231) |
| Nada mudou (P-240) | "Você ainda não mudou nada.", na mesma tela. Vale o resultado, e não o toque: o mesmo tempo digitado de novo, ou uma sugestão igual à meta atual. Com o tempo de volta ao que era, o campo da meta volta a mostrar a meta do plano |

**Prévia, "O que muda"**, se só tempo, meta ou data mudaram:

| Elemento | Texto |
|---|---|
| Apoio, com pace no leve | "O plano continua de onde está, e as corridas que faltam {ganham pace / mudam de pace}." |
| Apoio, ao tirar o tempo | "O plano continua de onde está, e as corridas que faltam ficam sem pace, com o esforço e a zona." |
| Apoio, com tempo novo e sem pace no leve (P-241) | "O plano continua de onde está. Com esse tempo, o pace do seu leve passa de 15:00/km, e o app mostra pace só até aí. Nos trechos leves, valem o esforço e a zona." Vale também para quem tinha pace no leve e o perdeu |
| Apoio, se o pace do leve não muda, como na mudança só de meta (P-231) | "O plano continua de onde está." |
| Apoio, em corrida e caminhada | "O plano continua de onde está." e a nota acima ou, com o tempo lento, a frase dele |
| Fim do apoio, menos em corrida e caminhada | se nenhum dia do plano inteiro muda, e não só os das duas semanas com dias: "Os dias e as distâncias não mudam." |
| Linhas, só as que mudam, nesta ordem | "Tempo recente", "Pace do leve" ("Sem pace" quando não há), "Meta" ("Sem meta", ao tirar o tempo) e "Maior longão" |
| Nota em "Maior longão" | "O longão tem um limite de horas, e agora ele usa o seu ritmo." Ao tirar o tempo: "…e agora ele usa o ritmo do seu nível." **Só quando o ritmo é a causa** (P-242): com a data nova e o tempo antigo, o maior longão seria outro. Se a causa é só a data, a linha vem sem nota: a linha da data, logo acima, já explica |
| Risco novo e dias que mudam de distância | como em "Mudar a data" na 001. Dia que só trocou de pace não aparece |
| Já havia pace, só no iPhone | no fim: "Treino que você já compartilhou com o Apple Watch fica com o pace antigo." |
| Botão | "Usar este tempo", "Tirar o tempo" ou "Usar esta meta"; mais de uma mudança, "Confirmar as mudanças". E "Cancelar" |

- **Frases** (confirmação e registro): "O tempo recente agora é {5 km em 28:00}." / "O tempo recente saiu do plano." / "A meta agora é {55:40}." Mais de uma mudança: as frases de cada uma, nesta ordem, com a da data no fim ("O objetivo passou para {28 mar}.").
- **Meta (P-240):** a frase sai sempre que a pessoa trocou a meta, digitando **ou** com "Voltar à sugestão", e diz o valor novo: "A meta agora é {57:40}." O botão da prévia é "Usar esta meta". A sugerida que muda só porque o tempo mudou continua sem frase própria: aparece na linha "Meta", e a do tempo já diz o que houve. Nenhuma confirmação é só "Pronto.", e nenhuma linha de "Mudanças no plano" fica sem título.
- **Saída:** quem veio do detalhe volta ao mesmo treino, já com o pace, com a confirmação e "Desfazer" no topo. Os outros vão ao Hoje, como na 001.

## Faixa de 7 dias: o que ela precisa dizer

| Dado | Em texto | Sem depender da cor |
|---|---|---|
| Dia | dia da semana curto e número; em hoje, "Hoje" no lugar do dia da semana | "Hoje" é a palavra |
| O que há | a distância, ou o tempo na corrida e caminhada, e o nome curto. Outra atividade e descanso: só o nome (RN-77, ADR 0252) | o nome diz o que é e se é puxada |
| Situação | sem texto | marcas de formas diferentes para feito, não feito e sem resposta. Previsto é a falta de marca. **Dois treinos:** sem resposta ganha das outras; um feito e o outro não feito **ou ainda previsto**, círculo meio cheio (P-260, muda a regra da 001); os dois feitos, o visto; um não feito e outro previsto, sem marca, porque nada foi feito e o dia não acabou |

**Nomes curtos (P-220):** confirmo os do [`3-design.md`](3-design.md), seção 2.

| Nome completo | Na faixa | Por que serve |
|---|---|---|
| Leve, Longão, Limiar, Natação, Funcional, Descanso | o mesmo | cabe inteiro |
| Progressivo | "Acelera" | é o que se faz: "acelere um pouco a cada trecho" |
| Intervalado | "Tiros" | é como se fala na corrida, e só aparece para quem já tem treino forte |
| Ritmo do objetivo | "Ritmo" | é o nome completo, encurtado |
| Corrida e caminhada, corrida contínua | "Corrida" | vem com os minutos, e o Hoje diz que há caminhada |
| Dia do objetivo | "Objetivo" | a palavra do app inteiro, e não "prova": pode não ser uma |
| Superiores, inferiores | "Força" | a faixa mostra a semana de relance. Qual das duas está no Hoje, no Plano e no detalhe |
| Ciclismo, esporte com bola, ioga ou pilates | "Bike", "Bola", "Ioga" | uma palavra que a pessoa reconhece, porque foi ela que escolheu a atividade. Quem faz pilates vê "Ioga": aceito, porque os dois nomes não cabem, e o completo está nas outras telas |

**Leitor de tela:** data, nome completo, medida, se é puxada, situação. Nunca o nome curto.

- "Hoje, terça, 22 de dezembro. Leve, 5 quilômetros. Previsto." / "Segunda, 21 de dezembro. Limiar, 7,5 quilômetros, treino puxado. Sem resposta." / "Domingo, 20 de dezembro. Superiores. Feito." / "Quarta, 23 de dezembro. Descanso." / "Domingo, 14 de março. Dia do objetivo, 10 quilômetros. Previsto."
- Dois treinos: "Leve, 5 quilômetros, feito. Superiores, não feito." Antes do início: "O plano ainda não começou." Semana que passou com o app fechado: "Sem plano", como na 001 (P-231).

## Acessibilidade

- **Bloco**, um elemento só, na ordem nome, esforço, zona, pace: "{3} repetições de {1 quilômetro}. Forte, só palavras soltas. Zona 4. De {5 minutos e 50 a 6 minutos e 10} por quilômetro." No Hoje, o rótulo do card lê o que está na tela.
- **Botão:** "Compartilhar com o Apple Watch, {limiar, 7,5 quilômetros}". **Perfil:** "Informar tempo recente" ou "Editar tempo recente".
- **A partir de 130%:** a linha do bloco empilha, com a zona junto do valor. O texto do botão quebra em linhas. O link do S2 e os atalhos têm 44 pt.
- "Seu tempo recente" recebe o foco ao abrir, e "Seguir sem o tempo" o devolve ao link.

## Critérios para o QA

| # | Critério |
|---|---|
| UX-20 | Em 375 × 667, com fonte padrão, progressivo (cinco blocos), limiar e intervalado mostram data, blocos e "Marcar como feito" sem rolar. Substitui o UX-01 |
| UX-21 | No Hoje, em 375 pt, todo bloco cabe em uma linha, com e sem pace; só as repetições e a corrida e caminhada têm duas |
| UX-22 | No detalhe, todo bloco tem esforço, zona e, com tempo recente, pace. O trote não tem zona, e a caminhada só tem a zona |
| UX-23 | A explicação da zona aparece uma vez no detalhe e em nenhuma outra tela. Treino sem zona não a mostra |
| UX-24 | O "Como fazer" não usa palavra de esforço que os blocos daquele treino desmintam. Longão sem bloco moderado não manda apertar. Corrida com os blocos antigos não tem a seção, nem o título |
| UX-25 | O texto do Apple Watch vem antes do botão, na tela e no leitor de tela, e o alerta que ele cita é o que está na cópia |
| UX-26 | Compartilhar e cancelar deixam a tela idêntica. Nenhum texto diz que o treino foi enviado, importado ou está no relógio. A falha aparece embaixo do botão, e o toque seguinte tenta de novo |
| UX-27 | Treino que ficou mais curto mostra "Este treino mudou no plano…"; treino que só mudou de dia, não |
| UX-28 | "Completar" sem tempo recente continua em 10 toques e dois números (UX-02). No S2, a oferta aberta e vazia não impede de continuar; pela metade, mostra o erro e a saída |
| UX-29 | Do detalhe sem pace ao mesmo treino com pace: o link, uma distância, o tempo, "Ver o que muda" e "Usar este tempo" |
| UX-30 | "Os dias e as distâncias não mudam." só aparece quando nenhum muda |
| UX-31 | Em "Completar" e "Sem objetivo", nenhuma tela usa a palavra "meta", nem com o pace cortado em 2:30 ou 15:00/km |
| UX-32 | Com leitor de tela, a faixa diz data, nome completo, medida (nas corridas), se é puxada e a situação, e nunca o nome curto |
| UX-33 | A 200%, blocos, texto e botão do Apple Watch, a oferta do S2 e as frases da P-241 e da P-251 não cortam nem sobrepõem |
| UX-34 | "Completar 10 km", 5 km em 1:11:30: a frase da P-241 aparece embaixo do campo no setup, no Perfil e na prévia, com o mesmo texto, e deixa continuar. Com 28:00, não aparece. Em corrida e caminhada, não aparece junto de "O pace aparece quando…" |
| UX-35 | Com a cópia presa, "Apagar tudo" leva ao setup vazio com a mensagem da P-251, e nenhum texto diz que tudo foi apagado. Sem a cópia presa, não há mensagem |
| UX-36 | Voltar à sugestão mostra "A meta agora é {valor}." na confirmação e no registro. O mesmo tempo digitado de novo mostra "Você ainda não mudou nada." e não abre a prévia |
| UX-37 | Data e tempo mudados juntos: a nota do longão só aparece se o ritmo mudou o maior longão (CA-71) |

## Para as próximas etapas

- **Rodada 2, Design:** o lugar e o estilo das duas mensagens novas: a do tempo lento, em apoio, embaixo da ajuda do campo; e a da cópia que ficou, no alto do S1, sem parecer risco.
- **Rodada 2, Desenvolvedor:** a frase da P-241 é uma constante só, usada no campo e na prévia. As outras mudanças estão na tabela da Rodada 2.
- **Design:** folga no card do progressivo; hierarquia da linha do bloco (nome, valor, zona) nas duas telas; a seção "Apple Watch" sem competir com o rodapé; as formas da faixa.
- **Desenvolvedor:** as linhas do Hoje e do detalhe saem do mesmo bloco, em dois formatos, no módulo de textos. A confirmação do tempo recente volta à origem quando ela é o detalhe.
- **Pendências:** a P-204 está respondida aqui. Abri a P-210, a P-211 e a P-212 em [`pendencias.md`](pendencias.md). Nenhuma impede o Design. O texto do Apple Watch depende do teste da P-200.

VEREDITO: aprovado
