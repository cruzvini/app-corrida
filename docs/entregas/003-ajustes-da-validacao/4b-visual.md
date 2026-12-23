# 4b. Desenvolvimento, parte visual

- **Rodada:** 1
- **Data:** 2026-12-23
- **Escopo:** tokens, componentes e galeria. Nenhuma tela foi ligada a eles, fora o mínimo para compilar.
- **Dependência nova:** nenhuma.

## API para as telas

Tudo sai de `apps/mobile/src/componentes`. Exemplos montados em `src/galeria/daEntrega003.tsx`.

| Componente | Uso |
|---|---|
| `TreinoNoTopo`, `LinhaDoTreino` | nova prop `atividade`: com `trechos` vazio, desenha a atividade (ADR 0265). "Feito" já sai no grafite |
| `NomeDaAtividade` | `nome`, `seta`, `apoio` ("Hoje não tem corrida."). Já traz os 14 abaixo da data |
| `CampoDoPlano` | o campo vermelho do plano concluído, antes `CampoDeFeito texto=` |
| `FaixaDeSemanas` | `aoAbrir` (`titulo` e 7 dias), `quantas`, `posicaoDeHoje` (7 × semana + dia, com segunda em 0; pode ser calculada da `faixa` do motor), `semanaEm(posicao)`. `ref.voltarAHoje()` serve à aba Hoje |
| `DiaDaFaixa` | `marcas`, uma por treino na ordem dos nomes, nula no previsto; `atividade`, no dia sem corrida. "Sem plano" são dois nomes, "Sem" e "plano" |
| `SemanaDaFaixa` | `titulo`, `rotuloDeAcessibilidade`, `dias` e `semDias` (`volume`, `objetivo`, `nota`) |
| `FolhaComoFoi` | `treino`, `salvo`, `grupos` (nulo fora de musculação feita), `limite`, `contar`, `aoSalvar`, `aoFechar` |
| `Registro` | `grupos` já em frase, `comentario`, `inteiro` no detalhe |
| `LinhaComAcoes` | `resposta` e, nos pendentes, `respostaEmbaixo` |
| `LinhaDeMudanca` | linha tocável de "Mudar o plano" e, sem `aoTocar`, o antes e depois da prévia |
| `LinhaDeAssunto` | data e tempo, com `acao` e `link` |
| `RodapeDoEfeito` | `efeito`, `tipo`. Anuncia só quando o `tipo` muda e some com o teclado |
| `OpcaoDeEscolha compacta`, `ListaComDivisorias fioEmCima` | tela do objetivo e listas depois de um texto |
| `Folha` | `apoioAoLado`, `focoAoAbrir`, `manterAVista`, `porCima` (diálogos) |

- `semanaEm` precisa ser estável (`useCallback`). Só é chamada para as semanas perto da tela.
- `aoSalvar` recebe **só o que mudou**, no formato de `salvarRegistro`. Devolver falso ou falhar mantém a folha aberta. `contar` é `tamanhoDoComentario`, e `limite`, `LIMITES.comentario`.
- Com `quantas={0}`, a faixa é só a abertura, sem cabeçalho. É como o Hoje está agora.

## Desvios e escolhas

- **Tempo da seta:** a faixa usa a rolagem do sistema, para o gesto lateral, o vertical, o impulso e o toque que só para serem os do aparelho. Por isso a duração é a do sistema, perto de 300 ms, e não 260 exatos. De longe, "Voltar a hoje" anda só a última semana.
- **Arrasto curto** a partir da abertura volta a ela. Vindo de outra semana, para sempre numa segunda-feira.
- **Ícone do não feito** usa `contorno`, e não transparência: esmaece e continua acima de 3 de contraste. O protótipo não mostra a diferença; o texto pede.
- **Comentário com teclado em tela baixa:** o campo fica em três linhas e rola por dentro. Com seis, a tarja do limite não caberia em 375 × 667 (DS-41).
- **Teclado antes do diálogo:** ele fecha, porque cobriria metade da pergunta.
- **"Voltar"** quebrava em duas linhas com nome de mais de uma palavra ("Mudar o plano"). Corrigido no `Link`.
- **Letra a partir de 130%:** a seta troca a semana sem animação.

## Conferido

- Na galeria exportada para a web, contra o protótipo: 375 × 667 claro e escuro; 390 × 844 em parte das peças; 200% nas telas de mudar o plano, na folha e nas respostas, só no claro; 130% na folha, no objetivo, em "Mudar o plano" e no Hoje feito, só no escuro; 130 e 200% na faixa, no claro.
- Medido em 375, igual ao Design: "Deixar a semana mais leve" termina em 658; "Sua corrida hoje", em 553; data de 417 a 511; título do tempo de 526 a 547 ou 550; rodapés em 559 e 530; faixa de 190 em toda parada, na letra padrão; grupos de 174 a 422.
- Toque simulado na faixa, na web: arrasto curto, longo, rápido e vertical; três setas seguidas; "Voltar a hoje"; limite; troca de largura.
- No app exportado: setup, Hoje e marcar como feito, sem erro no console.
- **Não conferido:** nada em aparelho. O teclado foi simulado na web, e a subida da folha no iPhone e no Android, o gesto e o leitor de tela dependem do aparelho (P-311 e P-312).

## Falta para as telas

1. Ligar o Hoje: `quantas`, `semanaEm` e `posicaoDeHoje` da faixa do motor, e apagar `marcasDoDia` de `TelaHoje.tsx`, que é provisória. Passar `atividade` ao `TreinoNoTopo` e trocar a cabeça por `NomeDaAtividade`.
2. Com o Hoje ligado, apagar `marcaDoDia` e o tipo `SituacaoComMarca`, que só existe por causa do `misto`. Usar `Marca`.
3. **P-320:** trocar "Força" em `textos/nomesCurtos.ts`. Medi "Superior" em 375: encosta em "Descanso" e na borda da coluna de hoje. Vale a saída que UX deixou pronta, `estreito: true`.
4. "Marcar" da outra atividade vira botão secundário compacto; pendentes ganham `resposta` e "Desmarcar".
5. "Não consegui salvar" (`AvisoDeErro`) ainda é bloco neutro: trocar por `MensagemDeErro`.
6. Um risco solto depois da linha da data precisa de `Divisoria deBorda` depois das opções, como na peça `objetivo`.
