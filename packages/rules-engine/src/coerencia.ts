// RN-31: o que nunca pode ser salvo nem mostrado. Vale para a proposta de qualquer provedor e para
// o resultado de cada mudança (item 7).
import { ehDePerna } from './alocacao';
import { somaDosBlocos } from './blocos';
import { diasDe, domingoDe, segundaDe, somarDias } from './datas';
import { ehDeEntrada, pertoDoObjetivo } from './dias';
import { passoMaximo } from './estrutura';
import { metros } from './numeros';
import { paceAceito } from './pace';
import { ATIVIDADES, LEVE, SEMANA } from './parametros';
import { pontoDePartida, tetoDaPartida } from './partida';
import { ehPuxado, ehQualidade } from './semana';
import { agrupar, ativo, ehDeCorrida, iguais } from './treinos';
import type {
  Bloco,
  DataISO,
  FaixaDePace,
  Incoerencia,
  Plano,
  Respostas,
  Semana,
  Treino,
} from './tipos';

type Falha = Omit<Incoerencia, 'semana'>;

const naSemana = (item: Incoerencia['item'], data: DataISO | null = null): Falha => ({
  item,
  data,
});

/** Entrada, objetivo, dias perto dele e semanas replanejadas fogem da contagem do item 1. */
function contagemVale(semana: Semana, { dataDoObjetivo }: Respostas): boolean {
  return (
    !semana.replanejada &&
    !ehDeEntrada(semana.inicio) &&
    semana.tipo !== 'objetivo' &&
    !diasDe(semana.inicio, semana.fim).some((dia) => pertoDoObjetivo(dia, dataDoObjetivo))
  );
}

function quantidades(semana: Semana, treinos: readonly Treino[], respostas: Respostas): Falha[] {
  if (!contagemVale(semana, respostas)) return [];
  const corridas = treinos.filter(ehDeCorrida).length;
  const certas =
    corridas === respostas.corridasPorSemana &&
    ATIVIDADES.every(
      (atividade) =>
        treinos.filter(({ tipo }) => tipo === atividade).length ===
        (respostas.atividades[atividade] ?? 0),
    );
  return certas ? [] : [naSemana(1)];
}

function dias(semana: Semana, treinos: readonly Treino[], respostas: Respostas): Falha[] {
  const { inicio, dataDoObjetivo } = respostas;
  const falhas: Falha[] = [];
  if (!semana.replanejada && !treinos.some(ehDeCorrida)) falhas.push(naSemana(2));
  if (dataDoObjetivo !== null && dataDoObjetivo >= semana.inicio && dataDoObjetivo <= semana.fim) {
    const tem = treinos.some(({ tipo, data }) => tipo === 'objetivo' && data === dataDoObjetivo);
    if (!tem) falhas.push(naSemana(2, dataDoObjetivo));
  }
  for (const { data, tipo } of treinos) {
    const fora =
      data < inicio ||
      (dataDoObjetivo !== null && data > dataDoObjetivo) ||
      (tipo === 'objetivo' && data !== dataDoObjetivo) ||
      segundaDe(data) !== segundaDe(semana.inicio);
    if (fora) falhas.push(naSemana(2, data));
  }
  return falhas;
}

/** Item 3, dia a dia. */
export function diaCheioDemais(treinos: readonly Treino[]): DataISO | null {
  const porDia = agrupar(treinos.filter(ativo), ({ data }) => data);
  for (const [data, noDia] of porDia) {
    if (
      noDia.length > SEMANA.atividadesPorDia ||
      noDia.filter(ehDeCorrida).length > 1 ||
      new Set(noDia.map(({ tipo }) => tipo)).size < noDia.length
    ) {
      return data;
    }
  }
  return null;
}

function descanso(semana: Semana, plano: Plano, todos: readonly Treino[]): Falha[] {
  if (semana.replanejada) return [];
  const comRK6 = plano.riscos.some(({ codigo }) => codigo === 'RK-6');
  const replanejadas = plano.semanas.filter(({ replanejada }) => replanejada);
  return todos
    .filter(({ data, tipo }) => data >= semana.inicio && data <= semana.fim && ehPuxado(tipo))
    .flatMap(({ data }) => {
      const vespera = somarDias(data, -1);
      if (replanejadas.some(({ inicio, fim }) => vespera >= inicio && vespera <= fim)) return [];
      const antes = todos.filter((treino) => treino.data === vespera);
      const seguidos = antes.some(({ tipo }) => ehPuxado(tipo));
      const perna = !comRK6 && antes.some(({ tipo }) => ehDePerna(tipo));
      return seguidos || perna ? [naSemana(4, data)] : [];
    });
}

function distancias(semana: Semana, treinos: readonly Treino[]): Falha[] {
  const { longaoKm } = semana;
  if (longaoKm === null) return [];
  return treinos
    .filter(
      ({ tipo, antes, distanciaKm }) =>
        ehDeCorrida({ tipo }) &&
        tipo !== 'objetivo' &&
        antes === null &&
        (distanciaKm ?? 0) > longaoKm,
    )
    .map(({ data }) => naSemana(5, data));
}

function paceErrado(pace: FaixaDePace | null): boolean {
  return (
    pace !== null &&
    !(paceAceito(pace.rapido) && paceAceito(pace.lento) && pace.rapido <= pace.lento)
  );
}

function medidaErrada(distanciaKm: number | null, duracaoMin: number | null): boolean {
  // Uma das duas, e só uma.
  return (distanciaKm === null) === (duracaoMin === null) || (distanciaKm ?? duracaoMin)! <= 0;
}

function blocoErrado({ vezes, distanciaKm, duracaoMin, pace, recuperacao }: Bloco): boolean {
  return (
    vezes < 1 ||
    medidaErrada(distanciaKm, duracaoMin) ||
    paceErrado(pace) ||
    (recuperacao !== null &&
      (recuperacao.vezes < 1 ||
        medidaErrada(recuperacao.distanciaKm, recuperacao.duracaoMin) ||
        paceErrado(recuperacao.pace)))
  );
}

/** Item 6. */
export function conteudoErrado(treino: Treino): boolean {
  const { blocos, distanciaKm, duracaoMin, tipo } = treino;
  if (!ehDeCorrida(treino)) return blocos.length > 0 || distanciaKm !== null;
  if (blocos.length === 0 || blocos.some(blocoErrado)) return true;
  // Bloco único, só no objetivo (RN-62) e no treino de antes da entrega 002, que não tem zona.
  if (blocos.length === 1 && tipo !== 'objetivo' && blocos[0]!.zona !== null) return true;
  const { m, min } = somaDosBlocos(blocos);
  return tipo === 'corridaECaminhada'
    ? min !== duracaoMin || m !== 0
    : m !== metros(distanciaKm ?? 0) || min !== 0;
}

/** Semanas em sequência, do início ao objetivo. */
function calendario({ semanas, respostas }: Plano): Incoerencia[] {
  const { inicio, dataDoObjetivo } = respostas;
  const falhas: Incoerencia[] = [];
  let esperado = inicio;
  semanas.forEach((semana, i) => {
    const fim =
      dataDoObjetivo !== null && dataDoObjetivo < domingoDe(esperado)
        ? dataDoObjetivo
        : domingoDe(esperado);
    if (semana.numero !== i + 1 || semana.inicio !== esperado || semana.fim !== fim) {
      falhas.push({ item: 2, semana: semana.numero, data: semana.inicio });
    }
    if (semana.corridas < 1) falhas.push({ item: 2, semana: semana.numero, data: null });
    esperado = somarDias(domingoDe(esperado), 1);
  });
  const ultima = semanas.at(-1);
  if (!ultima || (dataDoObjetivo !== null && ultima.fim !== dataDoObjetivo)) {
    falhas.push({ item: 2, semana: ultima?.numero ?? 0, data: dataDoObjetivo });
  }
  return falhas;
}

/** Com `desde`, a semana que já acabou não muda: um tempo recente novo não a deixa errada. */
type JaAcabou = (semana: Pick<Semana, 'fim'>) => boolean;

/** Item 5: cada longão a no máximo um passo do maior até ali. */
function progressao({ semanas, respostas }: Plano, jaAcabou: JaAcabou): Incoerencia[] {
  let maior = pontoDePartida(respostas).longaoKm;
  return semanas.flatMap(({ numero, inicio, fim, longaoKm }): Incoerencia[] => {
    if (longaoKm === null) return [];
    const passou = !jaAcabou({ fim }) && longaoKm > Math.max(maior, passoMaximo(maior));
    maior = Math.max(maior, longaoKm);
    return passou ? [{ item: 5, semana: numero, data: inicio }] : [];
  });
}

/** Item 8: o primeiro longão respeita o teto da RN-15, e a recuperação só tem leves (RN-41). */
function partidaErrada({ semanas, respostas }: Plano, jaAcabou: JaAcabou): Incoerencia[] {
  const primeira = semanas.find(({ longaoKm }) => longaoKm !== null);
  const falhas: Incoerencia[] =
    primeira && !jaAcabou(primeira) && primeira.longaoKm! > tetoDaPartida(respostas)
      ? [{ item: 8, semana: primeira.numero, data: primeira.inicio }]
      : [];
  for (const { tipo, longaoKm, numero, inicio, treinos } of semanas) {
    if (tipo !== 'recuperacao') continue;
    const puxado = treinos?.some((treino) => treino.tipo === 'longao' || ehQualidade(treino.tipo));
    if (longaoKm !== null || puxado) falhas.push({ item: 8, semana: numero, data: inicio });
  }
  return falhas;
}

/**
 * RN-124: a leve sem o teto da volta limita o longão, então a de uma proposta não pode ser menor que a
 * leve da semana nem maior que a do nível. Plano salvo não passa por aqui, e abre como está (RN-115).
 */
export function leveSemTetoErrada(
  semanas: readonly Semana[],
  { nivel }: Pick<Respostas, 'nivel'>,
): boolean {
  return semanas.some(
    ({ leveKm, leveSemTetoKm }) =>
      leveSemTetoKm !== undefined &&
      (leveSemTetoKm < leveKm || leveSemTetoKm > LEVE.maximoKm[nivel]),
  );
}

/**
 * Itens 1 a 6 e 8 da RN-31. Com `desde`, só confere as semanas que não acabaram, e nelas a distância
 * só dos treinos que faltam: a semana pode ter mudado depois dos outros.
 */
export function incoerencias(plano: Plano, desde?: DataISO): Incoerencia[] {
  const todos = plano.semanas.flatMap(({ treinos }) => treinos ?? []);
  const ativos = todos.filter(ativo);
  // Semana que já acabou não muda: é o item 7 que garante.
  const jaAcabou: JaAcabou = ({ fim }) => desde !== undefined && fim < desde;
  const falhas = [
    ...calendario(plano),
    ...progressao(plano, jaAcabou),
    ...partidaErrada(plano, jaAcabou),
  ];
  for (const semana of plano.semanas) {
    if (semana.treinos === null || jaAcabou(semana)) continue;
    const { treinos } = semana;
    const daqui = treinos.filter(
      (treino) =>
        ativo(treino) &&
        (desde === undefined || (treino.data >= desde && treino.situacao === 'previsto')),
    );
    const cheio = diaCheioDemais(treinos);
    const daSemana = [
      ...quantidades(semana, treinos, plano.respostas),
      ...dias(semana, treinos, plano.respostas),
      ...(cheio ? [naSemana(3, cheio)] : []),
      ...descanso(semana, plano, ativos),
      ...distancias(semana, daqui),
      ...treinos.filter(conteudoErrado).map(({ data }) => naSemana(6, data)),
    ];
    falhas.push(...daSemana.map((falha) => ({ ...falha, semana: semana.numero })));
  }
  return falhas;
}

/**
 * O que a mudança estragou. Uma falha que o plano já tinha não é dela: plano guardado por uma
 * versão com outras regras continua abrindo e mudando.
 */
export function novasIncoerencias(antes: Plano, depois: Plano, desde: DataISO): Incoerencia[] {
  const falhas = incoerencias(depois, desde);
  if (falhas.length === 0) return falhas;
  const jaHavia = incoerencias(antes, desde);
  return falhas.filter((falha) => !jaHavia.some((outra) => iguais(outra, falha)));
}

/**
 * Item 7: dia passado e treino feito não mudam. `naoFeito` é o único que pode mudar de situação:
 * o pendente que a pessoa disse que não fez.
 */
export function mexeNoPassado(
  antes: readonly Treino[],
  depois: readonly Treino[],
  naoFeito: string | null,
  hoje: DataISO,
): boolean {
  const novos = new Map(depois.map((treino) => [treino.id, treino]));
  const protegido = ({ data, situacao }: Treino) => data < hoje || situacao === 'feito';
  const mudou = antes.filter(protegido).some((treino) => {
    if (treino.id === naoFeito) return false;
    return !iguais(treino, novos.get(treino.id));
  });
  const velhos = new Set(antes.map(({ id }) => id));
  return mudou || depois.some((treino) => treino.data < hoje && !velhos.has(treino.id));
}
