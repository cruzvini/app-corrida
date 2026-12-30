// Tempo recente e meta (RN-68), com a data junto se a pessoa trocou as duas.
import { dataValida } from './datas';
import { inicioDoPlanoNovo } from './edicao';
import { mudarData, refazerSemanas } from './mudarData';
import { riscosDoPlano } from './riscos';
import { comPacesNovos, metaEscolhida, mudaOPico, respostasComRitmo } from './ritmo';
import { nao, type Resposta, sim, type Simulacao } from './simulacao';
import { iguais } from './treinos';
import type { DataISO, Descricao, Estado, PedidoDeRitmo, Plano } from './tipos';

export function mudarRitmo(
  estado: Estado,
  plano: Plano,
  pedido: PedidoDeRitmo,
  hoje: DataISO,
): Resposta<Simulacao> {
  const { respostas: antes } = plano;
  if (pedido.data !== undefined && !dataValida(pedido.data)) return nao('dataInvalida');
  const respostas = respostasComRitmo(antes, pedido, inicioDoPlanoNovo(estado, hoje));
  if (!respostas) return nao('tempoInvalido');

  const { tempoRecente, metaSegundos } = respostas;
  const mudouOTempo = !iguais(antes.tempoRecente, tempoRecente);
  // A pessoa trocou a meta, digitando ou voltando à sugestão. A sugerida que mudou só porque o tempo é
  // outro não entra: a frase do tempo já diz o que houve.
  const pediuOutra =
    typeof pedido.meta === 'number' || (pedido.meta === 'sugerida' && metaEscolhida(antes));
  // Sem tempo recente não há meta, nem a escolhida à mão.
  const trocouAMeta = pediuOutra && metaSegundos !== null && metaSegundos !== antes.metaSegundos;
  const dataNova = pedido.data === antes.dataDoObjetivo ? undefined : pedido.data;
  if (!dataNova && iguais(antes, respostas)) return nao('nadaMudou');

  const descricao: Descricao = {
    tipo: 'mudarRitmo',
    tempo: mudouOTempo ? { de: antes.tempoRecente, para: tempoRecente } : null,
    meta: trocouAMeta ? { de: antes.metaSegundos, para: metaSegundos } : null,
    data: dataNova ? { de: antes.dataDoObjetivo!, para: dataNova } : null,
  };
  const comPaces = comPacesNovos(plano, respostas, hoje);
  const agora = { ...estado, plano: comPaces };
  if (dataNova) {
    const outra = mudarData(agora, comPaces, dataNova, hoje);
    return outra.ok ? sim({ ...outra.valor, descricao }) : outra;
  }
  // Sem longão por vir, não há pico para mudar.
  const temLongoes = plano.semanas.some(
    ({ tipo, etapa, inicio }) => tipo === 'carga' && etapa === null && inicio > hoje,
  );
  const prazo = plano.riscos.find(({ codigo }) => codigo === 'RK-1') ?? null;
  return sim({
    plano:
      temLongoes && mudaOPico(antes, respostas)
        ? refazerSemanas(agora, comPaces, respostas, hoje)
        : { ...comPaces, riscos: riscosDoPlano(respostas, prazo) },
    descricao,
    ajustes: [],
    naoFeito: null,
  });
}
