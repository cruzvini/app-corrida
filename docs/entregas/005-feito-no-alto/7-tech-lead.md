# 7. Tech Lead: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Etapa do SDLC:** gestão da entrega
- **Código conferido:** `210a5ee`

**Liberada para você validar no iPhone.** As seis etapas aprovaram, e não há defeito médio ou maior conhecido. Ficam quatro pendências baixas abertas.

## O que foi entregue

- **A barra de "Feito" saiu.** A linha cheia fecha o topo, no Hoje e no detalhe.
- **No Hoje, "Feito" fica no alto, à direita, na linha do nome do treino**, logo abaixo da semana. Na linha da semana não cabia, e "Feito" ao lado de "Semana 1" parecia "semana feita".
- **No detalhe, a situação fica à direita do voltar** e continua visível com a tela rolada.
- **"Não feito" usa o mesmo lugar**, sem verde.
- **Outras melhorias:** "Próximo treino" deixou de ser apagado, e sumiu a faixa fina embaixo do desenho da outra atividade.

Nada do que é salvo mudou.

## Como validar

Com esta branch no seu computador: `fnm use`, `npm run start -w @app-corrida/mobile` e o QR code no iPhone.

1. **Abra o Hoje com o treino feito.** "Feito" parece ser do treino, ou da semana logo acima? É a pergunta principal.
2. **Desmarque, espere um segundo e marque de novo.** A linha enche, depois o "Feito" entra, e nada no topo muda de lugar.
3. **Toque no "Feito".** Abre o detalhe, e o treino continua feito.
4. **No detalhe, role até o fim, desmarque e marque.** A situação troca no alto.
5. **Num dia só com musculação,** marque e veja se "Feito" fica bem ao lado do nome grande.
6. **Toque em "Mudar treino" e "Não vou fazer".** "Não feito" aparece no mesmo lugar. "Voltar para o plano" desfaz.
7. **Se você usa letra maior no iPhone,** veja se algo encosta ou corta.

## O que foi conferido

| Item | Resultado |
|---|---|
| Ordem e vereditos | seis etapas em ordem, cada uma com parecer, commit e "aprovado" |
| `lint`, `format:check`, `typecheck` | sem erro |
| `test:unit` | 1.744 testes passam, 97,9% das linhas |
| Testes de integração | não rodei: pedem Docker. Rodam na CI do PR |
| App no navegador, exportado de novo | marcar, abrir o detalhe, desmarcar, marcar lá e voltar, em quatro dias: corrida e caminhada, corrida com musculação, só musculação e objetivo. Em 375 e 390, um deles no escuro. "Não vou fazer" e "Voltar para o plano" na corrida e caminhada. O topo não se moveu ao marcar, e o console ficou sem erro |
| ADR 0274 | antes do código e no índice. 0242, 0244, 0264 e 0265 marcados como revisados, no arquivo e no índice |
| Dependência nova, motor, CI e `app.json` | sem mudança |

### P-504, dado real nos docs

Conferi depois da correção, porque ela veio depois do parecer de Segurança.

- Comparei os commits novos com os antigos, que ainda estão nesta máquina. A data por extenso e a duração do treino não aparecem em nenhum texto ou mensagem de `origin/main..HEAD`.
- Abri as duas imagens: mostram um plano de fevereiro de 2027. Os PNG antigos não estão no histórico novo, e os atuais não têm metadados.
- O GitHub ainda não tem nenhum commit desta entrega.
- **O que ainda se deduz:** o `pedido.md` diz, com a data da entrega, que você viu um treino feito no iPhone e cita "Semana 1". Pela P-504 e pelas imagens, dá para supor o tipo do treino. A duração, não. Aceito como está.
- **No push:** enviar só esta branch. Os commits antigos continuam locais, em `refs/original`, e um `git push --mirror` os publicaria.

### Rastreio por amostra

| Regra | No código | No teste | No app |
|---|---|---|---|
| RN-107, marcar não mexe no topo | `soOEspacoDoApoio`, em `Medida.tsx` | `ComSituacao.test.tsx`, só que o espaço continua | "10,5 km", com a duração embaixo: a linha fica em 239 antes, durante, depois e ao reabrir |
| RN-108, a sequência | `useSituacaoMostrada.ts` | `useSituacaoMostrada.test.tsx` | a 250 ms, nada escrito. Depois da linha, "Feito" |
| RN-111, leitor de tela | `rotuloDoTitulo`, em `estado/telas/detalhe.ts` | `hoje.test.tsx` e `replanejar.test.tsx` | o título do detalhe diz "Leve, feito" |

Os pareceres batem com o código. A posição na tela só se prova no navegador, porque o Jest não tem layout: ela fica sem teste automático até o E2E (card #20).

### Código

- A escolha do lugar é uma função pura (`vagas.ts`), separada da medição. A fronteira com o motor não foi tocada.
- A mesma peça serve ao Hoje e ao detalhe, e o que saiu da tela saiu do código.
- `ComSituacao` é a parte mais complexa: mede as linhas para achar onde "Feito" cabe. Ela se justifica pelos nomes largos e pela letra grande.

## O que ficou para depois

- **P-503** (baixa), **a primeira a corrigir**: no Hoje, quem rola para achar "Marcar como feito" pode não ver o "Feito" entrar. Na letra padrão, só em tela de 375 com o aviso de volta depois de pausa.
- **P-500, P-501 e P-502** (baixas): com nome largo ou letra maior, "Feito" ou "Não feito" desce uma linha. Em alguns casos, o desenho desce junto.
- **ADR 0274:** diz que a linha própria é só da outra atividade. No código, ela é também o último recurso da corrida (P-502). Acertar a frase quando a P-502 for decidida.
- **Sugestões para você escolher:** tocar em "Próximo treino" para abri-lo, "Desmarcar" com menos peso, um destaque quando a semana fecha e o X forte também nas listas.

VEREDITO: liberada
