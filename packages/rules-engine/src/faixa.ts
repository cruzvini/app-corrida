// A faixa do Hoje (RN-87, RN-89 e RN-95): os treinos de cada dia, na ordem dela e com a situação, e as
// semanas para os dois lados, do primeiro plano guardado ao objetivo. Só lê o estado; quem anda é a tela.
import { passouComOAppFechado, situacaoDoTreino } from './consultas';
import { diasDe, domingoDe, maiorData, menorData, segundaDe, somarDias } from './datas';
import { horizonteSemData } from './estrutura';
import { agrupar, ativo, ehDeCorrida, todosOsTreinos } from './treinos';
import type {
  DataISO,
  DiaDaFaixa,
  Estado,
  FaixaDoHoje,
  Plano,
  Semana,
  SemanaDaFaixa,
  TipoDeDiaDaFaixa,
  Treino,
} from './tipos';

/** Ao abrir, hoje fica no meio destes dias de cada lado. */
const DIAS_DE_CADA_LADO = 3;

interface Lugar {
  readonly plano: Plano;
  readonly semana: Semana;
}

type OQueHa = (data: DataISO) => { readonly dia: DiaDaFaixa; readonly lugar: Lugar | null };

/**
 * Quem aparece na faixa, e em que lugar (RN-95 e RN-96). É uma ordem só dela: a folha do dia e o Plano
 * seguem a do plano, que é também a que vale no empate.
 *
 * - O principal: corrida antes de outra atividade, mesmo não feita; entre dois do mesmo tipo, o que não
 *   está "não feito".
 * - Depois dele, o que não está "não feito". A faixa mostra os dois primeiros.
 */
function emOrdemDaFaixa(treinos: readonly Treino[]): Treino[] {
  const deCorrida = treinos.filter(ehDeCorrida);
  const candidatos = deCorrida.length > 0 ? deCorrida : treinos;
  const principal = candidatos.find(ativo) ?? candidatos[0];
  if (!principal) return [];
  const outros = treinos.filter((treino) => treino !== principal);
  return [principal, ...outros.filter(ativo), ...outros.filter((treino) => !ativo(treino))];
}

/** Cada dia com o plano e a semana dele. Dois planos nunca dividem um dia. */
function lerDias(estado: Estado, hoje: DataISO): OQueHa {
  const { plano, anteriores } = estado;
  const lugares = new Map<DataISO, Lugar>();
  for (const deUm of [...anteriores, ...(plano ? [plano] : [])]) {
    for (const semana of deUm.semanas) {
      for (const data of diasDe(semana.inicio, semana.fim))
        lugares.set(data, { plano: deUm, semana });
    }
  }
  const porDia = agrupar(todosOsTreinos(estado), ({ data }) => data);
  const tipoDe = (data: DataISO, treinos: readonly Treino[], lugar: Lugar | null) => {
    if (treinos.length > 0) return 'treino';
    if (!lugar) return 'semPlano';
    if (passouComOAppFechado(lugar.semana, data, hoje)) return 'appFechado';
    return lugar.semana.treinos === null ? 'semDetalhe' : 'descanso';
  };
  return (data) => {
    const treinos = emOrdemDaFaixa(porDia.get(data) ?? []);
    const lugar = lugares.get(data) ?? null;
    return {
      dia: {
        data,
        tipo: tipoDe(data, treinos, lugar),
        treinos: treinos.map((treino) => ({ treino, situacao: situacaoDoTreino(treino, hoje) })),
      },
      lugar,
    };
  };
}

/** O que a semana inteira diz no lugar dos dias, ou nulo se algum deles tem o que mostrar. */
function semDias(dias: readonly DiaDaFaixa[]): SemanaDaFaixa['semDias'] {
  const tipos = new Set<TipoDeDiaDaFaixa>(dias.map(({ tipo }) => tipo));
  const [unico, ...outros] = [...tipos].filter((tipo) => tipo !== 'semPlano');
  if (unico === undefined) return 'semPlano';
  const vale = outros.length === 0 && (unico === 'semDetalhe' || unico === 'appFechado');
  return vale ? unico : null;
}

function montarSemana(estado: Estado, segunda: DataISO, ler: OQueHa): SemanaDaFaixa {
  const domingo = somarDias(segunda, 6);
  const lidos = diasDe(segunda, domingo).map(ler);
  const dias = lidos.map(({ dia }) => dia);
  const lugares = lidos.flatMap(({ lugar }) => lugar ?? []);
  const [primeiro] = lugares;
  const misto = lugares.some(({ plano }) => plano !== primeiro?.plano);
  const respostas = estado.plano?.respostas;
  const data = respostas?.dataDoObjetivo ?? null;
  return {
    segunda,
    domingo,
    plano: !primeiro
      ? 'nenhum'
      : misto
        ? 'misto'
        : primeiro.plano === estado.plano
          ? 'atual'
          : 'anterior',
    semana: primeiro && !misto ? primeiro.semana : null,
    semDias: semDias(dias),
    objetivo:
      data !== null && data >= segunda && data <= domingo
        ? { data, distanciaKm: respostas!.distanciaKm! }
        : null,
    dias,
  };
}

/** O último dia que se vê: o do objetivo ou, sem ele, o fim das próximas 4 semanas (RN-29). */
function ultimoDia({ plano }: Estado, hoje: DataISO): DataISO | null {
  if (!plano) return null;
  const { dataDoObjetivo, inicio } = plano.respostas;
  if (dataDoObjetivo !== null) return dataDoObjetivo;
  return menorData(plano.semanas.at(-1)!.fim, horizonteSemData(maiorData(hoje, inicio)));
}

/**
 * Tudo o que a faixa mostra num dia. Vale até o estado ou o dia mudar: a tela guarda o resultado e só
 * escolhe a semana.
 */
export function faixaDoHoje(estado: Estado, hoje: DataISO): FaixaDoHoje {
  const { plano, anteriores } = estado;
  const ler = lerDias(estado, hoje);
  const [de, ate] = [somarDias(hoje, -DIAS_DE_CADA_LADO), somarDias(hoje, DIAS_DE_CADA_LADO)];
  const primeiro = (anteriores[0] ?? plano)?.respostas.inicio ?? hoje;
  const ultimo = ultimoDia(estado, hoje) ?? hoje;
  const primeiraSegunda = segundaDe(menorData(primeiro, hoje));
  const segundas = diasDe(primeiraSegunda, domingoDe(maiorData(ultimo, hoje))).filter(
    (_, i) => i % 7 === 0,
  );
  const posicao = (data: DataISO) => segundas.indexOf(segundaDe(data));
  return {
    aoAbrir: diasDe(de, ate).map((data) => ler(data).dia),
    semanas: segundas.map((segunda) => montarSemana(estado, segunda, ler)),
    paraTras: primeiro < de ? posicao(somarDias(de, -1)) : null,
    paraFrente: ultimo > ate ? posicao(somarDias(ate, 1)) : null,
  };
}
