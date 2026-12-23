# 2. UX: Blocos, .workout e cores

- **Rodada:** 1
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Base:** [`2-ux.md` da 001](../001-meu-plano-no-celular/2-ux.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md).

**Como ler:** texto entre aspas é o texto exato da interface. `{chaves}` são valores. Cor, fonte, espaço, ícone e a forma da faixa de 7 dias são do Design e da escolha do usuário.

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
- "Completar" com tempo recente: "Ritmo de {6:10 a 6:40/km}" / "Moderado, frases curtas, zona 3". Sem pace: só o esforço.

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
| Objetivo | com meta, "Ritmo da meta"; sem meta, "Ritmo" | "Forte, só palavras soltas, zona 4" |

Treino feito ou passado de antes da atualização (RN-69) mostra o que está salvo, sem zona e sem a explicação dela.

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
| Falhou antes de abrir a folha | embaixo do botão: "Não consegui preparar o treino. Tente de novo." O leitor de tela anuncia. Some no próximo toque ou ao sair |

- O app não guarda que o treino foi compartilhado. Por isso o aviso de mudança diz "se você compartilhou". Treino que só mudou de dia usa o texto normal: a cópia antiga ainda serve.
- **Perfil, só no iPhone** (P-203): "O app não envia os seus dados. Eles ficam neste celular e podem entrar na cópia de segurança dele. Um treino só sai do app quando você compartilha. Se você desinstalar o app ou trocar de celular, pode perder o plano."
- **"Apagar tudo?", só no iPhone**, última frase: "Uma cópia de segurança já feita pelo celular e os treinos que você compartilhou não são apagados."

## Tempo recente

### No setup (S2), em "Completar" e "Sem objetivo"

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

**Prévia, "O que muda"**, se só tempo, meta ou data mudaram:

| Elemento | Texto |
|---|---|
| Apoio | "O plano continua de onde está, e as corridas que faltam {ganham pace / mudam de pace / ficam sem pace, com o esforço e a zona}." Se nenhum dia muda, soma: "Os dias e as distâncias não mudam." Corrida e caminhada: "O plano continua de onde está." e a nota acima |
| Linhas, só as que mudam, nesta ordem | "Tempo recente", "Pace do leve" ("Sem pace" quando não há), "Meta" ("Sem meta", ao tirar o tempo) e "Maior longão" |
| Nota em "Maior longão" | "O longão tem um limite de horas, e agora ele usa o seu ritmo." Ao tirar o tempo: "…e agora ele usa o ritmo do seu nível." |
| Risco novo e dias que mudam de distância | como em "Mudar a data" na 001. Dia que só trocou de pace não aparece |
| Já havia pace, só no iPhone | no fim: "Treino que você já compartilhou com o Apple Watch fica com o pace antigo." |
| Botão | "Usar este tempo", "Tirar o tempo" ou "Usar esta meta"; mais de uma mudança, "Confirmar as mudanças". E "Cancelar" |

- **Frases** (confirmação e registro): "O tempo recente agora é {5 km em 28:00}." / "O tempo recente saiu do plano." / "A meta agora é {55:40}." Duas mudanças: as duas frases. A meta sugerida que muda junto aparece só nas linhas.
- **Saída:** quem veio do detalhe volta ao mesmo treino, já com o pace, com a confirmação e "Desfazer" no topo. Os outros vão ao Hoje, como na 001.

## Faixa de 7 dias: o que ela precisa dizer

| Dado | Em texto | Sem depender da cor |
|---|---|---|
| Dia | dia da semana curto e número; em hoje, "Hoje" no lugar do dia da semana | "Hoje" é a palavra |
| O que há | sem texto: o nome não cabe em cerca de 50 pt, e abreviação já foi descartada (ADR 0240) | formas diferentes para corrida, corrida puxada, outra atividade, objetivo e nada |
| Situação | sem texto | marcas de formas diferentes para feito, não feito e sem resposta. Previsto é a falta de marca |

**Leitor de tela:** data, o que há, se é puxada, situação. A medida sai, como saiu da tela (RN-77).

- "Hoje, terça, 22 de dezembro. Leve. Previsto." / "Segunda, 21 de dezembro. Limiar, treino puxado. Sem resposta." / "Domingo, 20 de dezembro. Superiores. Feito." / "Quarta, 23 de dezembro. Descanso." / "Domingo, 14 de março. Dia do objetivo. Previsto."
- Dois treinos: "Leve, feito. Superiores, não feito." Antes do início: "O plano ainda não começou."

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
| UX-24 | O "Como fazer" não usa palavra de esforço que os blocos daquele treino desmintam. Longão sem bloco moderado não manda apertar |
| UX-25 | O texto do Apple Watch vem antes do botão, na tela e no leitor de tela, e o alerta que ele cita é o que está na cópia |
| UX-26 | Compartilhar e cancelar deixam a tela idêntica. Nenhum texto diz que o treino foi enviado, importado ou está no relógio. A falha aparece embaixo do botão, e o toque seguinte tenta de novo |
| UX-27 | Treino que ficou mais curto mostra "Este treino mudou no plano…"; treino que só mudou de dia, não |
| UX-28 | "Completar" sem tempo recente continua em 10 toques e dois números (UX-02). No S2, a oferta aberta e vazia não impede de continuar; pela metade, mostra o erro e a saída |
| UX-29 | Do detalhe sem pace ao mesmo treino com pace: o link, uma distância, o tempo, "Ver o que muda" e "Usar este tempo" |
| UX-30 | "Os dias e as distâncias não mudam." só aparece quando nenhum muda |
| UX-31 | Em "Completar" e "Sem objetivo", nenhuma tela usa a palavra "meta" |
| UX-32 | Com leitor de tela, a faixa diz data, o que há, se é puxada e a situação, sem distância |
| UX-33 | A 200%, blocos, texto e botão do Apple Watch e a oferta do S2 não cortam nem sobrepõem |

## Para as próximas etapas

- **Design:** folga no card do progressivo; hierarquia da linha do bloco (nome, valor, zona) nas duas telas; a seção "Apple Watch" sem competir com o rodapé; as formas da faixa.
- **Desenvolvedor:** as linhas do Hoje e do detalhe saem do mesmo bloco, em dois formatos, no módulo de textos. A confirmação do tempo recente volta à origem quando ela é o detalhe.
- **Pendências:** a P-204 está respondida aqui. Abri a P-210, a P-211 e a P-212 em [`pendencias.md`](pendencias.md). Nenhuma impede o Design. O texto do Apple Watch depende do teste da P-200.

VEREDITO: aprovado
