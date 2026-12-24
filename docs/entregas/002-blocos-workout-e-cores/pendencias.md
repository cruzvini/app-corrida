# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-200 | 1 | produto | desenvolvedor e usuário | média | O `.workout` nunca foi aberto num Apple Watch de verdade (RN-71 a 74) | **fechada** pelo usuário em 2026-12-24: o arquivo abre no Apple Watch, com os passos e os alertas do treino. O que o teste não cobriu passou para a P-211 |
| P-201 | 1 | produto | desenvolvedor | média | O código supõe que longão com mais de um bloco tem final moderado, e que objetivo com pace tem meta (RN-60 e RN-66) | **fechada** no QA (rodada 2). Corrigida (rodada 1). Produto confirma (rodada 2): vale o esforço dos blocos e a existência da meta, nunca a contagem (RN-60 e RN-66). A parte da P-241 foi corrigida (rodada 2) |
| P-202 | 1 | produto | desenvolvedor | média | O plano salvo precisa ganhar os blocos sem virar mudança (RN-69) | **fechada** no QA (rodada 2). Corrigida (rodada 1). Produto confirma (rodada 2): blocos novos não contam como mudança, e as repetições são as salvas (RN-69). A parte da P-250 foi corrigida (rodada 2) |
| P-203 | 1 | produto | seguranca | média | Primeiro dado que sai do app: conteúdo do arquivo, resto no aparelho e textos da RN-52 (RN-76) | **fechada** em Segurança (rodada 2). Conteúdo, nome, identificador e textos passaram na rodada 1; o momento de apagar, na 2, com a P-244. No aparelho, conferir junto da P-200 |
| P-204 | 1 | produto | ux | baixa | Onde oferecer o tempo recente a quem já tem plano, e como explicar zona sem alongar o treino (RN-64, 67 e 68) | **fechada** no QA (rodada 2). Corrigida (rodada 1) |
| P-210 | 1 | ux | produto | baixa | A RN-64 pede esforço, zona e pace de todo bloco no Hoje, e ali o aquecimento, o trote, o desaquecimento e a caminhada vão sem zona e sem pace | **fechada** no QA (rodada 2). Decidida (rodada 2): vale o `2-ux.md`; no Hoje, zona e pace só onde há ritmo a manter, e no detalhe, em todos (RN-64 e CA-52). Nada a mudar no app |
| P-211 | 1 | ux | desenvolvedor e usuário | média | O texto do Apple Watch supõe o que o iPhone mostra ao compartilhar. Conferir junto com a P-200 | aberta: o app compartilha só pela extensão, sem UTI, e apaga a cópia 1 min depois de fechar a folha (P-244). Conferir os dois no aparelho, junto da P-200 (Tech Lead, rodada 2) |
| P-212 | 1 | ux | produto | baixa | A RN-10 não diz que o tempo recente precisa ser de esforço máximo, e a ajuda do campo passou a dizer | **fechada** no QA (rodada 2). Decidida (rodada 2): o tempo é de esforço máximo, a ajuda fica, e o app não confere (RN-66). Nada a mudar no app |
| P-220 | 1 | design | ux e produto | baixa | A faixa voltou a ter texto: nomes curtos novos, medida no leitor de tela; a RN-77, o UX-32 e a tabela da faixa ficaram para trás | **fechada** no QA (rodada 2). Decidida em Produto (rodada 2): distância e nome curto em cada dia, e o nome completo no leitor de tela (RN-77 e CA-64). UX confirma os nomes do `3-design.md` e atualizou o UX-32 (rodada 2). Nada a mudar no app. Design confirma (rodada 2) |
| P-221 | 1 | design | ux | baixa | Textos novos que vieram da prancha escolhida: a legenda e os nomes nas raias | **fechada** no QA (rodada 2). Decidida em UX (rodada 2): legenda e nomes confirmados (`2-ux.md`, Detalhe do treino). Nada a mudar no app. Design confirma (rodada 2) |
| P-222 | 1 | design | desenvolvedor | média | As folgas em 375 × 667 e as larguras da faixa foram medidas no protótipo, não no app | medida nas telas do app (rodada 1, `4-desenvolvimento.md`); falta o aparelho. Design conferiu as capturas (rodada 2). Conferir na validação do iPhone (Tech Lead, rodada 2) |
| P-230 | 1 | desenvolvedor | produto | baixa | A RN-68 diz que a meta sugerida conta as semanas que faltam, e trocar só a data mantém a meta de antes (P-40 da 001) | **fechada** no QA (rodada 2); o que a tela mostra antes de confirmar está na P-270. Decidida (rodada 2): vale a leitura do desenvolvedor; mudar só a data mantém a meta (RN-68 e CA-69). Nada a mudar no app |
| P-231 | 1 | desenvolvedor | ux | baixa | Casos que o `2-ux.md` não previa no tempo recente: prévia só com a meta, aviso de meta puxada, saída em "Mudar o plano" | **fechada** no QA (rodada 2). Decidida em UX (rodada 2): as sete leituras do `4-desenvolvimento.md` valem e estão no `2-ux.md`. Nada a mudar no app |
| P-240 | 1 | qa | desenvolvedor | média | "Voltar à sugestão", ou redigitar o mesmo tempo, muda a meta e confirma com "Pronto." e mais nada; no registro, a mudança fica sem frase (RN-68 e RN-49) | **fechada** no QA (rodada 2). Corrigida (rodada 2): voltar à sugestão diz a meta nova, e tempo igual, ou sugestão igual à meta, é "nada mudou" (RN-68, CA-67 e CA-68). Frases em `2-ux.md` (UX-36) |
| P-241 | 1 | qa | desenvolvedor | baixa | Pace cortado em 15:00 ou 2:30 vira um número só, e o app o trata como meta: "Ritmo da meta" em "Completar", e alerta fora da faixa no arquivo (UX-31, RN-66 e RN-72) | **fechada** no QA (rodada 2). Corrigida (rodada 2): faixa que vira um número só fica em palavras e zona, a folga de 10 s é só da meta, e o app diz quando nem o leve tem pace, no setup e na prévia (RN-66, RN-72 e CA-70; texto em `2-ux.md`, "Tempo recente", UX-31 e UX-34). Lugar e estilo no `3-design.md`, seção 5 (DS-20 a DS-22) |
| P-242 | 1 | qa | desenvolvedor | baixa | Data e tempo mudados juntos: a nota diz que o longão cresceu por causa do ritmo, e foi por causa da data | **fechada** no QA (rodada 2). Corrigida (rodada 2): a nota só sai se, com a data nova e o tempo antigo, o maior longão seria outro (RN-68 e CA-71). O texto da nota não muda (UX-37) |
| P-243 | 1 | qa | ux e desenvolvedor | baixa | Treino feito antes da atualização: o "Como fazer" novo fala de zona 5 e de desaquecimento que os blocos dele não têm (UX-24 e RN-69) | **fechada** no QA (rodada 2). Corrigida (rodada 2): corrida com os blocos antigos não mostra "Como fazer" (RN-69 e CA-72). A seção some inteira, com o título, e nada entra no lugar (UX-24). Design: os blocos fecham a tela (DS-24) |
| P-244 | 1 | qa | desenvolvedor | média | A cópia do treino é apagada no instante em que a folha fecha, e o app Exercício pode ainda não ter lido (RN-76). Risco, sem prova no aparelho | **fechada** no QA e em Segurança (rodada 2) no código; no aparelho, conferir junto da P-200 se 1 min basta. Corrigida (rodada 2): a cópia sai cerca de 1 min depois de fechar, antes de cada nova cópia, ao abrir e em "Apagar tudo", com as quatro condições de Segurança (Detalhes; RN-76, CA-73 e ADR 0254) |
| P-250 | 1 | seguranca | desenvolvedor | baixa | Plano da 001 com um treino de corrida e caminhada sem etapa passa na leitura e derruba a atualização dos blocos: o app fica na tela de abertura, sem plano e sem "Apagar tudo" (RN-69). Só com arquivo estragado | **fechada** no QA e em Segurança (rodada 2). Corrigida (rodada 2): o treino que não se atualiza fica como estava, e qualquer outro erro leva à tela de falha, que deixa apagar (RN-69 e CA-74) |
| P-251 | 1 | seguranca | desenvolvedor | baixa | "Apagar tudo" desiste de apagar o plano se a cópia do treino não sair do cache (RN-51) | **fechada** no QA e em Segurança (rodada 2). Corrigida (rodada 2): tenta sempre os dois; se só a cópia ficar, o plano sai, a tela diz o que ficou, e a próxima abertura tenta de novo (RN-76, CA-75 e ADR 0254; texto em `2-ux.md`, "Compartilhar com o Apple Watch", UX-35). Lugar e estilo no `3-design.md`, seção 6 (DS-23) |
| P-260 | 2 | design | ux | baixa | Ao marcar a corrida de hoje com outra atividade ainda por fazer, a faixa não muda em nada (`2-ux.md` da 001, marcas) | **fechada** no QA (rodada 2). Corrigida (rodada 2): um feito e outro ainda previsto usa o círculo meio cheio; não feito com previsto continua sem marca (`2-ux.md`, Faixa de 7 dias) |
| P-270 | 2 | qa | desenvolvedor | baixa | "Mudar o plano" só com a data nova mostra outra meta em "Objetivo" (56:50 para 57:00), e a meta não muda (RN-68 e CA-69) | **fechada** na [003](../003-ajustes-da-validacao/pendencias.md) (P-303 e P-340). Tinha ficado para a próxima entrega (Tech Lead, rodada 2): reproduzida, só o texto antes de confirmar erra, e o plano grava a meta certa |

## Detalhes

### P-200: o formato nunca foi provado no aparelho

- Só um iPhone com Apple Watch prova: se o app Exercício aceita o arquivo e com qual nome; se os passos, as medidas e os alertas são os da tabela de exemplos; se o alerta de pace pode usar o pace atual; e o que acontece ao importar o mesmo treino duas vezes.
- Arquivos para testar: limiar de 7,5 km (repetições, zona e pace) e corrida e caminhada, etapa 1 (tempo e 18 passos).
- Se o relógio recusar, a exportação sai da entrega. Os blocos não dependem dela.
- Conferir também a versão mínima do iOS e do watchOS.
- **2026-12-24, validação do usuário:** o `.workout` abre corretamente no Apple Watch. Ele conferiu também os passos e os alertas, que são os do treino. **Fechada.** Importar o mesmo treino duas vezes e a versão mínima do iOS e do watchOS não foram relatados: ficam na P-211.

### P-201: mais de um bloco não quer dizer final moderado

- `packages/rules-engine/src/virada.ts:208` (`acabaForte`): com a RN-60, todo longão tem mais de um bloco, e o reduzido na virada ganharia um final moderado que não tinha.
- `apps/mobile/src/textos/treinos.ts:189` (`comoFazer`): todo longão diria "aperte um pouco" no fim.
- `apps/mobile/src/textos/treinos.ts:246` (`blocoUnico`): em "Completar" com tempo recente, o objetivo apareceria como "Ritmo da meta", e não há meta.
- Esperado: olhar o esforço dos blocos e a existência da meta, e não a quantidade de blocos nem a de pace.
- Correção (rodada 1): `acabaModerado`, no motor, olha o esforço dos blocos. No app, "Ritmo da meta" só aparece com pace único, que é o da meta.

### P-202: plano salvo com blocos novos

- `leitura.ts` só aceita três intensidades e recusa o resto. Se o formato mudar, o ADR 0245 pede versão nova e migração.
- `mudarTreino` compara `antes.duracaoMin`: a duração estimada muda de 1 a 2 min com o aquecimento, e a nota "Era" ficaria presa num treino que voltou ao dia original.
- `retorno` guarda uma cópia do plano com os blocos antigos, e `refazer` copia os do pendente.
- Refazer a dose de limiar e intervalado pelo volume da semana mudaria as repetições de um treino movido: manter as que estão salvas.
- Correção (rodada 1): estado na versão 2, com migração. As repetições são as salvas, a cópia de desfazer também é atualizada, e a duração estimada saiu da conta da nota. Testes em `migracao.test.ts`, com estados gravados pela 001.

### P-203: o arquivo sai do app

- Conferir se "o app não envia os dados" continua verdadeiro com o compartilhamento, se o arquivo temporário some depois de compartilhar, cancelar, falhar e "Apagar tudo", e se o arquivo não leva nada além do que a RN-76 lista.

### P-204: tempo recente e zona

- Quem já tem plano em "Completar" ou "Sem objetivo" precisa achar a oferta sem refazer o setup.
- A explicação da zona e o "a palavra manda" valem uma vez, e não em cada bloco.
- Resposta de UX: link no detalhe e linha no Perfil, com tela própria e prévia; zona explicada em duas frases, só embaixo dos blocos do detalhe (`2-ux.md`, "Detalhe do treino" e "Tempo recente").

### P-210: zona e pace de todo bloco no Hoje

- A RN-64 e o CA-52, lidos ao pé da letra, valem para o Hoje. Com os três dados em cada bloco, o progressivo passa de 375 × 667.
- Leitura que adotei: no Hoje, zona e pace só onde há ritmo a manter, os mesmos blocos em que o relógio pode ter alerta. No detalhe, todos (menos a zona do trote, que a RN-63 já tira).
- Esperado: Produto confirma, e o CA-52 passa a dizer que "cada um" vale no detalhe.

### P-211: o que o iPhone mostra ao compartilhar

- O texto manda "escolha o app Exercício". Conferir no teste da P-200: com que nome e ícone ele aparece na folha de compartilhar, em português; se aparece direto ou só depois de salvar em Arquivos; e quantos toques faltam até o treino estar pronto para usar.
- Anotar o modelo do relógio e as versões do iOS e do watchOS: há relato de modelo antigo sem suporte (`2-ux.md`, Pesquisa).
- Vieram da P-200, fechada em 2026-12-24: o que acontece ao importar o mesmo treino duas vezes, e a versão mínima do iOS e do watchOS.
- Se o caminho for outro, muda só a segunda frase do texto. Se a pessoa não tiver como chegar ao app por ali, a exportação volta a Produto.

### P-212: tempo recente de esforço máximo

- A previsão da RN-10 e a `P60` da RN-27 supõem uma corrida no limite. Com um tempo de treino leve, os paces saem lentos demais.
- A ajuda do campo passou a dizer: "Dos últimos 3 meses, de prova ou de treino em que você correu o mais rápido que conseguia." Não muda conta nem limite.
- Esperado: Produto confirma e completa a RN-10.

### P-220: nomes e leitura da faixa

- O usuário escolheu a faixa com distância e nome (23/12), depois do `2-ux.md`, que a pedia sem texto e sem a medida no leitor de tela.
- Nomes que não são os de UX: "Acelera" (progressivo), "Tiros" (intervalado), "Ritmo" (ritmo do objetivo), "Corrida" (corrida e caminhada), "Força" (superiores e inferiores), "Bike", "Bola" e "Ioga" (ioga ou pilates). "Tiros" e "Força" estavam na prancha; os outros são meus, pela largura de 50 pt.
- No Plano, como na prancha, a medida sai do nome ("Leve") e vai para a direita ("5 km"). O leitor de tela continua lendo os dois.
- "Força" não diz qual das duas, e "Ioga" não serve bem a quem faz pilates.
- Esperado: UX confirma ou troca as palavras (até 48 pt em letra 13) e atualiza o UX-32; Produto atualiza a RN-77.

### P-221: textos das raias

- "Zona cardíaca de cada trecho" e os cinco nomes de esforço ao lado das raias não estão no `2-ux.md`. Os nomes são os da tabela dele.
- Esperado: UX confirma.

### P-222: conferir as medidas no app

- Protótipo: progressivo com vírgula termina em 536 de 609, e as raias, em 457 de 590 (`3-design.md`, seções 3 e 4).
- Esperado: DS-07, DS-14 e DS-15 medidos no app em 375 × 667.

### P-230: meta sugerida quando só a data muda

- Hoje: com meta sugerida de 56:50, adiar o objetivo de 14/03 para 11/04 mantém 56:50. Informar um tempo novo refaz a meta com as semanas que faltam.
- Leitura adotada: a da P-40, porque a RN-68 remete a data à RN-46, e o CA-55 só fala do tempo.
- Esperado: Produto confirma, ou pede para a data também refazer a sugerida.

### P-231: textos do tempo recente que faltavam

- As leituras estão na tabela "Leituras que adotei" do `4-desenvolvimento.md`.
- Esperado: UX confirma ou troca. O caso mais visível é a prévia em que só a meta muda.

### P-240: mudança de meta sem frase

- Passos, A: plano com meta de 55:00 posta à mão, na semana 7. Perfil, "Editar" no tempo recente, "Voltar à sugestão", "Ver o que muda", "Usar esta meta".
- Passos, B: plano com meta sugerida de 56:50, na semana 7. Perfil, "Editar", apagar um algarismo do tempo e escrever 28:00 de novo, "Ver o que muda", "Usar esta meta".
- Obtido: a meta vai de 55:00 (A) ou de 56:50 (B) para 57:40. A confirmação diz "Pronto. " e "Desfazer". Em "Mudanças no plano", a linha não tem título. No B, a pessoa não mudou nada, e a meta piorou.
- Esperado: A: "A meta agora é 57:40.", na confirmação e no registro (`2-ux.md`, Frases). B: "Você ainda não mudou nada.", como já acontece quando ninguém toca no campo (RN-68: sem outro tempo, a sugerida não muda).
- Causa: em `replanejar.ts`, `mudarRitmo` só preenche `descricao.meta` se o pedido traz um número, e não com `'sugerida'`. No B, `mudarRespostas` larga a meta quando o tempo fica pela metade, e `metaNova` a refaz mesmo com o tempo igual.
- Evidência: `{"tipo":"mudarRitmo","tempo":null,"meta":null,"data":null}` gravado no estado, nos dois casos. Vale também por "Mudar o plano", que usa o mesmo pedido.

### P-241: pace no limite

- Passos: "Completar 10 km", Iniciante, 5 km em 1:11:30 (14:18/km, que o app aceita). Abrir o dia do objetivo.
- Obtido: "Ritmo da meta 15:00/km" no detalhe, e "Ritmo de 15:00/km" no Hoje. O plano não tem meta.
- O mesmo engano no arquivo: intervalado com a faixa cortada em 2:30 ou em 15:00 leva alerta de 2:20 a 2:40 ou de 14:50 a 15:10, que a tela não mostra e que passa do limite do app.
- Junto: com tempo aceito e mais lento que cerca de 13:10/km em 5 km, nem o leve tem pace. A prévia diz só "O plano continua de onde está.", e a pessoa não sabe por que o pace não veio.
- Esperado: olhar se há meta, como já pedia a P-201, e não se o pace é um só. No arquivo, a folga de 10 s só no pace da meta.
- Evidência: `workout.ts` (`alertaDe`) e `textos/treinos.ts` (`daMeta`). Em 6.400 planos sorteados, foi a única diferença entre tela, desenho e arquivo. O teste `mesmoTreino.test.ts` pula esses casos em `cortadoNoLimite`: tirar ao corrigir.

### P-242: causa errada na nota do longão

- Passos: Plano B na semana 4. "Mudar o plano": data de 14 para 28 mar e tempo de 28:00 para 27:59. "Ver o que muda".
- Obtido: "Maior longão: 12 km, 13 km. O longão tem um limite de horas, e agora ele usa o seu ritmo."
- Esperado: sem a nota. Só a data, sem o tempo, já leva a 13 km, e o ritmo já era usado antes.
- Caminho: `estado/telas/mudancas.ts`, `montarPrevia`: a nota sai sempre que há tempo novo.

### P-243: "Como fazer" novo em treino antigo

- Passos: abrir o estado `estado-v1-plano-b.txt` em 24/02/2027 e tocar no intervalado feito.
- Obtido: blocos salvos dizem "Forte, só palavras soltas" e nenhuma zona. O "Como fazer" diz "Corra muito forte… A zona 5 demora a aparecer". No progressivo antigo, fala de um desaquecimento que não existia; no limiar antigo, manda "forte" onde o bloco diz "Moderado".
- Esperado (UX-24): nenhuma palavra que os blocos daquele treino desmintam. Só afeta treino já feito ou passado.

### P-244: a cópia pode sumir antes de ser lida

- Caminho: `compartilhamento.ios.ts` espera `shareAsync` e apaga a pasta no `finally`.
- O que o código nativo mostra (`expo-sharing/ios/SharingModule.swift`): a folha recebe o **endereço** do arquivo, sem cópia, e a promessa termina em `completionWithItemsHandler`, que só diz que a folha fechou. Nada ali espera o outro app ler. A própria biblioteca, com as cópias que ela cria, **não apaga no fechamento**: guarda a pasta e só a remove no compartilhamento seguinte ou na próxima abertura.
- Avaliação: provável o bastante para corrigir antes, e não provado. Um app que recebe o conteúdo durante a folha já leu; um app que abre o arquivo depois dela, que é o caso provável do Exercício, pode achar o endereço vazio.
- Por que importa: a falha seria muda. O app não sabe o que houve e volta ao detalhe sem mensagem. E no teste da P-200 não daria para saber se o relógio recusou o formato ou se o arquivo já não existia.
- Esperado: não apagar no fechamento. Sugestão: apagar cerca de 1 min depois de fechar (o contador para com o app em segundo plano e termina na volta), antes de cada novo compartilhamento, ao abrir o app e em "Apagar tudo". A cópia continua fora do backup, e o pior caso é um arquivo no cache até a próxima abertura. Produto confirma se cabe no "não fica guardado" da RN-76. Quando a folha falha antes de abrir, apagar na hora, como hoje.

**Segurança (rodada 1): a sugestão é aceitável, com quatro condições.**

- Por que aceitar: a cópia tem um treino só, sem data nem nome, e fica na mesma área privada em que o plano inteiro já está sem cifra. Quem alcança uma alcança o outro. O pior caso, o app encerrado antes do minuto e nunca mais aberto, não mostra nada novo a ninguém.
- 1. Fica no cache, e nunca em `Documents`: a [Apple deixa o cache fora do backup](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html).
- 2. O contador apaga só a cópia dele, numa pasta por compartilhamento, ou é cancelado pelo seguinte. Senão, o minuto do primeiro apaga a cópia do segundo com a folha aberta, e o defeito volta.
- 3. "Apagar tudo" cancela o contador e apaga na hora. Falha antes de a folha abrir também apaga na hora.
- 4. Nunca há mais de um treino guardado, e a falha do contador é muda, sem log: a próxima abertura tenta de novo.
- Produto ajusta o "não fica guardado" da RN-76, e o ADR 0254 muda junto. Os textos da tela continuam verdadeiros.

### P-250: arquivo estragado prende o app na abertura

- Passos: em `estado-v1-caminhada.txt`, trocar `etapa` por nulo nos treinos e abrir pela loja em 06/01/2027.
- Obtido: `lerEstado` aceita, `abrirODia` lança `TypeError` e `carga` fica em `abrindo`. A `Raiz` só sai da abertura com outro valor, então nem a tela de falha aparece, e a pessoa não consegue apagar os dados pelo app.
- Caminho: `atualizacao.ts` (`comBlocosDeAgora`) chama `refazerBlocos`, que sem etapa trata a caminhada como corrida. Vale também para a cópia de desfazer.
- Alcance: 20 das 112 mil adulterações que tentei, todas esta. Não achei uso normal que grave isso, e ninguém de fora escreve nesse arquivo. É robustez, não invasão.
- Esperado (RN-69): "Se a atualização falhar, o plano abre como estava".
- Correção proposta: se `refazerBlocos` lançar, `comBlocosDeAgora` devolve o treino como estava. E `abrir()`, na loja, leva qualquer exceção do motor para `falhou`, que oferece apagar.

### P-251: a cópia segura o "Apagar tudo"

- Caminho: `loja.ts`, `apagarTudo`: com `limpar()` falso, `repositorio.apagar()` nem é chamado. Foi escolha do ADR 0254.
- Problema: um treino solto no cache impede de apagar idade, plano e histórico. Se a falha persistir, a pessoa nunca consegue. Com a P-244, haverá cópia no disco mais vezes.
- Esperado: tentar os dois sempre. Se só a cópia ficar, o plano sai, a próxima abertura tenta a cópia de novo, e a tela não diz que tudo foi apagado.

### P-260: a corrida feita não aparece na faixa

- Passos: dia com leve e inferiores. Marcar o leve como feito e olhar a coluna de hoje.
- Obtido: o topo diz "Feito", e a coluna continua sem marca até a outra atividade ser marcada.
- Por que agora: na 001, isso foi aceito porque "a silhueta cheia já mostra a corrida feita" (P-45). A silhueta saiu com o ADR 0252, e nada ficou no lugar.
- Proposta: com um treino feito e outro ainda previsto, usar o círculo meio cheio que já existe para o dia misto; com os dois feitos, o visto. Sem resposta continua ganhando. O leitor de tela não muda, porque já diz a situação de cada um.
- Caminho: `marcaDoDia`, em `apps/mobile/src/estado/telas/desenho.ts`. O código segue a regra da 001, então não é erro do Desenvolvedor.

### P-270: meta que a tela promete e o plano não muda

- Passos: Plano B na semana 7, com a meta sugerida de 56:50. "Mudar o plano", "Data", "Editar", 11/04, "Salvar".
- Obtido: em "Objetivo", 56:50 riscado e "10 km em 57:00" na maior letra da tela. "Ver o que muda" não tem linha de meta, e o plano confirmado continua em 56:50.
- Esperado (CA-69): a meta continua 56:50, também nessa tela.
- Causa: `mudarRespostas` larga a meta sugerida quando a data muda, e o resumo a recalcula. `metaQueFica`, desta rodada, já responde certo para a data, mas só o passo do tempo a usa: falta usá-la em `montarRespostasDoPlano`.
- Alcance: só o texto antes de confirmar. O treino e a meta gravada estão certos. "Mudar a data do objetivo", na folha do Plano, não passa por essa tela.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
