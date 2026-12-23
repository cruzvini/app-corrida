# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-200 | 1 | produto | desenvolvedor e usuário | média | O `.workout` nunca foi aberto num Apple Watch de verdade (RN-71 a 74) | arquivos gerados pelo app prontos para o teste (rodada 1); falta o usuário conferir passos e alertas no relógio |
| P-201 | 1 | produto | desenvolvedor | média | O código supõe que longão com mais de um bloco tem final moderado, e que objetivo com pace tem meta (RN-60 e RN-66) | corrigida no motor e nos textos (rodada 1), falta passar pelas outras etapas |
| P-202 | 1 | produto | desenvolvedor | média | O plano salvo precisa ganhar os blocos sem virar mudança (RN-69) | corrigida (rodada 1), falta passar pelas outras etapas |
| P-203 | 1 | produto | seguranca | média | Primeiro dado que sai do app: conteúdo do arquivo, resto no aparelho e textos da RN-52 (RN-76) | implementada (rodada 1): cópia apagada ao fechar, falhar, abrir o app e em "Apagar tudo"; textos do iPhone. Falta Segurança conferir |
| P-204 | 1 | produto | ux | baixa | Onde oferecer o tempo recente a quem já tem plano, e como explicar zona sem alongar o treino (RN-64, 67 e 68) | corrigida (rodada 1), falta passar pelas outras etapas |
| P-210 | 1 | ux | produto | baixa | A RN-64 pede esforço, zona e pace de todo bloco no Hoje, e ali o aquecimento, o trote, o desaquecimento e a caminhada vão sem zona e sem pace | aberta: o Design seguiu o `2-ux.md` |
| P-211 | 1 | ux | desenvolvedor e usuário | média | O texto do Apple Watch supõe o que o iPhone mostra ao compartilhar. Conferir junto com a P-200 | aberta: o app compartilha só pela extensão, sem UTI, e apaga a cópia ao fechar a folha. Conferir os dois no aparelho |
| P-212 | 1 | ux | produto | baixa | A RN-10 não diz que o tempo recente precisa ser de esforço máximo, e a ajuda do campo passou a dizer | aberta |
| P-220 | 1 | design | ux e produto | baixa | A faixa voltou a ter texto: nomes curtos novos, medida no leitor de tela; a RN-77, o UX-32 e a tabela da faixa ficaram para trás | aberta: vale o `3-design.md` |
| P-221 | 1 | design | ux | baixa | Textos novos que vieram da prancha escolhida: a legenda e os nomes nas raias | aberta: vale o `3-design.md` |
| P-222 | 1 | design | desenvolvedor | média | As folgas em 375 × 667 e as larguras da faixa foram medidas no protótipo, não no app | medida nas telas do app (rodada 1, `4-desenvolvimento.md`); falta o aparelho |
| P-230 | 1 | desenvolvedor | produto | baixa | A RN-68 diz que a meta sugerida conta as semanas que faltam, e trocar só a data mantém a meta de antes (P-40 da 001) | aberta |
| P-231 | 1 | desenvolvedor | ux | baixa | Casos que o `2-ux.md` não previa no tempo recente: prévia só com a meta, aviso de meta puxada, saída em "Mudar o plano" | aberta: leituras adotadas em `4-desenvolvimento.md` |

## Detalhes

### P-200: o formato nunca foi provado no aparelho

- Só um iPhone com Apple Watch prova: se o app Exercício aceita o arquivo e com qual nome; se os passos, as medidas e os alertas são os da tabela de exemplos; se o alerta de pace pode usar o pace atual; e o que acontece ao importar o mesmo treino duas vezes.
- Arquivos para testar: limiar de 7,5 km (repetições, zona e pace) e corrida e caminhada, etapa 1 (tempo e 18 passos).
- Se o relógio recusar, a exportação sai da entrega. Os blocos não dependem dela.
- Conferir também a versão mínima do iOS e do watchOS.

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

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
