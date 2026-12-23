// Tempo recente e meta com o plano em andamento (RN-68): as respostas novas e os paces das corridas que
// faltam. O que muda na estrutura está em replanejar.ts.
import { comBlocosDeAgora } from './atualizacao';
import { paceAceito } from './pace';
import { picoDoPlano } from './pico';
import { metaPossivel, validarPace, validarTempo } from './setup';
import { iguais } from './treinos';
import type { DataISO, PedidoDeRitmo, Plano, Respostas } from './tipos';

type Meta = Pick<Respostas, 'metaSegundos' | 'metaSugerida'>;

const SEM_META: Meta = { metaSegundos: null, metaSugerida: false };

/**
 * Nula quando a meta pedida está fora da RN-10. `desde` é o dia em que o tempo passa a valer.
 *
 * Vale o resultado, e não o toque (P-240): com o mesmo tempo, a sugerida não é refeita, e pedir a meta
 * que já vale, digitando ou voltando à sugestão, não é mudança.
 */
function metaNova(
  respostas: Respostas,
  { tempoRecente, meta, data }: PedidoDeRitmo,
  desde: DataISO,
): Meta | null {
  const { objetivo, distanciaKm, dataDoObjetivo, nivel, metaSegundos, metaSugerida } = respostas;
  if (objetivo !== 'melhorarTempo' || tempoRecente === null) return SEM_META;
  const atual: Meta = { metaSegundos, metaSugerida };
  const tempoMudou = !iguais(tempoRecente, respostas.tempoRecente);
  if (typeof meta === 'number') {
    if (validarPace(meta, distanciaKm!)) return null;
    return !tempoMudou && meta === metaSegundos
      ? atual
      : { metaSegundos: meta, metaSugerida: false };
  }
  // Escolhida à mão, fica até a pessoa pedir a sugestão.
  if (metaEscolhida(respostas) ? meta === undefined : !tempoMudou) return atual;
  const { metaS } = metaPossivel({
    nivel,
    distanciaKm: distanciaKm!,
    inicio: desde,
    dataDoObjetivo: data ?? dataDoObjetivo!,
    tempoRecente,
  });
  const aceita = paceAceito(metaS / distanciaKm!);
  if (!tempoMudou && (!aceita || metaS === metaSegundos)) return atual;
  return aceita ? { metaSegundos: metaS, metaSugerida: true } : SEM_META;
}

/** Há meta, e foi a pessoa que a pôs, e não o app. */
export function metaEscolhida({ metaSegundos, metaSugerida }: Meta): boolean {
  return metaSegundos !== null && !metaSugerida;
}

/** As respostas do plano com outro tempo e outra meta, ainda com a data de antes. */
export function respostasComRitmo(
  respostas: Respostas,
  pedido: PedidoDeRitmo,
  desde: DataISO,
): Respostas | null {
  const { tempoRecente } = pedido;
  if (tempoRecente !== null && validarTempo({ tempoRecente })) return null;
  const meta = metaNova(respostas, pedido, desde);
  if (meta === null) return null;
  const { tempoInformadoEm, ...outras } = respostas;
  const mesmoTempo = iguais(tempoRecente, respostas.tempoRecente);
  const de = mesmoTempo ? tempoInformadoEm : tempoRecente && desde > respostas.inicio && desde;
  return { ...outras, tempoRecente, ...meta, ...(de ? { tempoInformadoEm: de } : {}) };
}

/** O teto do longão em horas usa o ritmo da pessoa (RN-18): com outro tempo, o pico pode mudar. */
export function mudaOPico(antes: Respostas, depois: Respostas): boolean {
  return antes.distanciaKm !== null && picoDoPlano(antes) !== picoDoPlano(depois);
}

/** O plano com `respostas`, e as corridas de hoje em diante com os paces delas. */
export function comPacesNovos(plano: Plano, respostas: Respostas, hoje: DataISO): Plano {
  return {
    ...plano,
    respostas,
    semanas: plano.semanas.map((semana) => ({
      ...semana,
      treinos:
        semana.treinos?.map((treino) =>
          treino.data >= hoje && treino.situacao !== 'feito'
            ? comBlocosDeAgora(treino, respostas)
            : treino,
        ) ?? null,
    })),
  };
}
