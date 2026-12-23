# 4b. Desenvolvimento, parte visual: cores, faixa e raias

- **Rodada:** 1
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento (interface)
- **Base:** [`3-design.md`](3-design.md) e [`prototipo.html`](prototipo.html). A parte C (telas) usa o que está aqui e escreve o parecer final, `4-desenvolvimento.md`.

Nenhuma dependência nova. A galeria mostra tudo (`/galeria`, com `EXPO_PUBLIC_CONFERENCIA=1`): peças `hoje*`, `detalhe*`, `raias`, `linhas`, `situacoes`, `faixas`, `superficies` e as demais telas.

## O que as telas usam

| Componente | Como usar |
|---|---|
| `Tela comTopo respiroNoFim` | `comTopo` pinta a área segura e o `topo` fixo, deixa a barra de status clara só com a tela em foco e mostra o topo ao puxar. `respiroNoFim={10}` encosta a faixa na barra de abas |
| `Topo respiro` | Bloco escuro de borda a borda. Dentro dele, `texto`, `textoSecundario`, `traco`, `risco` e `linha` já saem na cor certa: **não passar `sobreTopo` à mão** |
| `DataESemana data semana` | Na mesma linha; a semana desce se não couber |
| `TreinoNoTopo` (era `LinhaComFeito`) | `cabeca` (no topo), `trechos`, `situacao`, `raias` (só no detalhe), `aoTocar`, `feito` (no chão, depois que a linha enche) e `children` (no chão, antes). O campo "Feito" é dele |
| `Raias`, `LinhaDoTreino` | `TreinoNoTopo` escolhe: com `raias` e zona, raias; treino sem zona, linha solta de 98; sem trechos, o chão |
| `FaixaDeSeteDias` | Cada dia: `dia` ("Hoje" em hoje), `medida: { numero, unidade }`, `nomes` e `marca`. A unidade some sozinha em "12,5" |
| `LinhaDeBloco` | Hoje: `nome`, `valor`, `tipoDoValor` (`pace`, `palavra`, `apagado`), `zona` ("zona 2", sem vírgula) e `apoio` (segunda linha) |
| `BlocoNoDetalhe` | `nome`, `pace`, `apoio` ("Dá para conversar, zona 2") |
| `LinhaDeLista` | `medida` ou `atividade` à direita, no lugar de `figura` e `escala` |
| `Botao icone="relogio"` | "Compartilhar com o Apple Watch"; `ocupado` enquanto prepara |
| `CampoDeFeito texto` | Só no plano concluído, dentro do `Topo`, embaixo da `SilhuetaDoPlano` |

**Textos novos**, em `textos/nomesCurtos.ts`: `NOME_NA_FAIXA` (por tipo de treino, mais `descanso`) e `ROTULOS_DAS_RAIAS`. O arquivo não está no índice dos textos.

**`Trecho` ganhou dois campos opcionais, que `estado/telas/desenho.ts` precisa preencher:**

- `zona`: a do bloco. Nula no trote e em treino antigo.
- `papel`: `repeticao` em cada repetição e, na corrida e caminhada, também no caminhar entre elas; `trote` no trote. Sem ele, o traço não afina e o trote não vira traço fino.
- `esforco` tem seis alturas: `caminhada`, `bemLeve`, `leve`, `moderado`, `forte` e `muitoForte`.

`galeria/exemplos.ts` tem os treinos da tabela de Produto nesse formato.

## Conferido no navegador

Web exportada, 375 e 390, claro e escuro, letra em 100, 130 e 200%, comparada com o protótipo.

**P-222, nos componentes montados na galeria, em 375 × 667:**

| Medida | App | Protótipo |
|---|---|---|
| Progressivo com vírgula, sem pace: fim de "Marcar como feito"; folga | 532; **76** (pede 40) | 536; 73 |
| Progressivo com pace; limiar; intervalado; leve | 527; 521; 531; 431 | 531; 524; 533; 432 |
| Fim das raias, no caso mais alto; começo do rodapé | 456,5; 590 | 457; 590 |
| Faixa com um e com dois treinos | 132; 149 | 132; 149 |
| Conteúdo mais largo da faixa, em coluna de 50,1 | 47,6 ("Natação") | |
| Menor vão entre vizinhos: nomes; medidas | 3,3; 4,5 | |

Falta repetir nas telas de verdade, com os textos do motor, e em aparelho.

**Testes:** contraste de todos os pares; caminhos das raias iguais aos do protótipo nos dez treinos e nos extremos; faixa; topo, barra de status e foco; marcar nas raias e na linha solta.

## Desvios

- **Traço no Hoje:** só repetição e trote afinam, como nas raias. Pela regra da 001, o desaquecimento de 0,5 km deixaria o longão de 32 km com metade do traço, que é o defeito que o Design corrigiu nas raias.
- **Outra atividade nas listas mantém o ícone**, como diz o texto do Design. O protótipo não o desenha.
- **Linha da marca no S1:** mesmo desenho da 001, em vermelho. O protótipo mostra uma versão simplificada.
- **Risco dentro do topo** fica branco, com o ícone: o Design só define o aviso comum ali.
- **Ícone do botão compacto ("+ Natação")** continua em `traco`, por ser ação. No botão de largura toda, tem a cor do texto.

## O que falta, para a parte C

- `estado`: preencher `zona` e `papel`, mandar `medida` e `nomes` da faixa e a `medida` das linhas do Plano, e parar de mandar `figura` de corrida e `corrida` no antes e depois. Hoje o detalhe do app mostra a linha solta, porque os trechos chegam sem zona.
- `telas/hoje/textosDoDia.ts` é uma ponte, para a faixa funcionar antes disso. Pode ir para o `estado`.
- Nas telas, mexi só no que as APIs novas pediam: Hoje, detalhe e S1 já têm o topo. **Plano ainda não tem**, e a faixa ainda não encosta embaixo.
- O texto do próximo treino, o "Era", a seção "Apple Watch", a explicação da zona e o tempo recente são da parte C.
- **Só no aparelho:** barra de status clara ao trocar de aba, o topo ao puxar, ícone, abertura e o vermelho no sol.

VEREDITO: aprovado
