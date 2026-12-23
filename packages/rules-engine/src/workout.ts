// O treino no formato do app Exercício do Apple Watch (RN-70 a RN-76, ADR 0249). A Apple não documenta
// o `.workout`: os números dos campos vêm do mapa levantado por terceiros (pedido.md da entrega 002) e
// foram conferidos com os dois arquivos que o usuário abriu no iPhone em 23/12/2026.
import { arredondar } from './numeros';
import { FOLGA_DO_PACE_DA_META_S, ZONA_DO_ESFORCO } from './parametros';
import { double, inteiro, mensagem, texto, type Bytes } from './protobuf';
import { acabaModerado } from './blocos';
import { acharTreino, ehDeCorrida } from './treinos';
import type {
  AlertaDoPasso,
  ArquivoWorkout,
  Bloco,
  Contexto,
  Estado,
  ExportarTreino,
  Intensidade,
  MotivoDeNaoExportar,
  PassoDoRelogio,
  PrepararParaORelogio,
  Resultado,
  TipoDeCorrida,
  Treino,
  TreinoParaORelogio,
} from './tipos';

// --- Passos (RN-71 e RN-72) ----------------------------------------------------------------------

/** Passos que se repetem juntos: "2 × (trabalho e recuperação)". */
interface Serie {
  readonly vezes: number;
  readonly passos: readonly PassoDoRelogio[];
}

/** Como o formato guarda o treino: as pontas têm lugar próprio. */
interface Partes {
  readonly aquecimento: PassoDoRelogio | null;
  readonly series: readonly Serie[];
  readonly desaquecimento: PassoDoRelogio | null;
}

const COM_ALERTA_DE_ZONA: ReadonlySet<Intensidade> = new Set(['leve', 'moderado', 'forte']);
const COM_ALERTA_DE_PACE: ReadonlySet<Intensidade> = new Set(['forte', 'muitoForte']);

/** RN-72: um alerta por passo, pelo esforço. No leve, o que protege é a zona; no forte, o pace. */
function alertaDe({ papel, intensidade, pace }: Bloco, tipo: Treino['tipo']): AlertaDoPasso | null {
  if (tipo === 'corridaECaminhada') return null;
  const daProva = tipo === 'objetivo' || (tipo === 'ritmoDoObjetivo' && papel === 'repeticoes');
  if (pace && (daProva || COM_ALERTA_DE_PACE.has(intensidade))) {
    // Só o pace da meta é um número só: sem folga, o relógio tocaria o tempo todo. Faixa vai como está.
    const daMeta = daProva && pace.rapido === pace.lento;
    const folga = daMeta ? FOLGA_DO_PACE_DA_META_S : 0;
    return { tipo: 'pace', rapido: pace.rapido - folga, lento: pace.lento + folga };
  }
  if (daProva || !COM_ALERTA_DE_ZONA.has(intensidade)) return null;
  return { tipo: 'zona', zona: ZONA_DO_ESFORCO[intensidade].de };
}

function passo(
  papel: PassoDoRelogio['papel'],
  { distanciaKm, duracaoMin }: Pick<PassoDoRelogio, 'distanciaKm' | 'duracaoMin'>,
  alerta: AlertaDoPasso | null = null,
): PassoDoRelogio {
  return { papel, distanciaKm, duracaoMin, alerta };
}

/**
 * O trote é um a menos que as repetições: `n − 1` vezes com ele e mais uma sem. Repetir `n` vezes
 * aumentaria a distância do treino (RN-71).
 */
function seriesDe(bloco: Bloco, tipo: Treino['tipo']): Serie[] {
  const trabalho = passo('trabalho', bloco, alertaDe(bloco, tipo));
  const { vezes, recuperacao } = bloco;
  const comPausa = recuperacao?.vezes ?? 0;
  return [
    ...(recuperacao
      ? [{ vezes: comPausa, passos: [trabalho, passo('recuperacao', recuperacao)] }]
      : []),
    ...(vezes > comPausa ? [{ vezes: vezes - comPausa, passos: [trabalho] }] : []),
  ];
}

function partesDe({ tipo, blocos }: Treino): Partes {
  // Na corrida e caminhada, as pontas são os 5 min de caminhada.
  const ultimo = blocos.length - 1;
  const primeiro = blocos.findIndex(
    ({ papel }, i) => papel === 'aquecimento' || (papel === 'caminhada' && i === 0),
  );
  const final = blocos.findIndex(
    ({ papel }, i) => papel === 'desaquecimento' || (papel === 'caminhada' && i === ultimo),
  );
  return {
    aquecimento: blocos[primeiro] ? passo('aquecimento', blocos[primeiro]) : null,
    series: blocos
      .filter((_, i) => i !== primeiro && i !== final)
      .flatMap((bloco) => seriesDe(bloco, tipo)),
    desaquecimento: blocos[final] ? passo('desaquecimento', blocos[final]) : null,
  };
}

function emSequencia({ aquecimento, series, desaquecimento }: Partes): PassoDoRelogio[] {
  const doMeio = series.flatMap(({ vezes, passos }) =>
    Array.from({ length: vezes }, () => passos).flat(),
  );
  return [aquecimento, ...doMeio, desaquecimento].filter((atual) => atual !== null);
}

// --- Nomes (RN-73) -------------------------------------------------------------------------------

/** O nome vai dentro do arquivo, e por isso é o único texto que o motor escreve. */
const NOME: Readonly<Record<TipoDeCorrida, string>> = {
  leve: 'Leve',
  longao: 'Longão',
  progressivo: 'Progressivo',
  limiar: 'Limiar',
  intervalado: 'Intervalado',
  ritmoDoObjetivo: 'Ritmo do objetivo',
  corridaECaminhada: 'Corrida e caminhada',
  objetivo: 'Objetivo',
};

const numero = (valor: number) => String(valor).replace('.', ',');

function medida({ distanciaKm, duracaoMin }: Pick<Bloco, 'distanciaKm' | 'duracaoMin'>): string {
  if (distanciaKm === null) return `${numero(duracaoMin ?? 0)} min`;
  return distanciaKm < 1 ? `${arredondar(distanciaKm * 1000)} m` : `${numero(distanciaKm)} km`;
}

/** "Limiar 7,5 km, 3 × 1 km", "Longão 11 km, final moderado", "Corrida e caminhada, 8 × 1 min". */
function nomeDe(treino: Treino): string {
  const nome = NOME[treino.tipo as TipoDeCorrida];
  const repetido = treino.blocos.find(({ papel }) => papel === 'repeticoes');
  const repeticoes = repetido && `${repetido.vezes} × ${medida(repetido)}`;
  if (treino.tipo === 'corridaECaminhada') {
    // As etapas 1 e 3 duram os mesmos 34 min: o que as distingue são as repetições.
    const seguida = treino.blocos.find(({ papel }) => papel === 'corrida');
    return `${nome}, ${repeticoes ?? (seguida ? medida(seguida) : '')}`;
  }
  const detalhe = repeticoes ?? (acabaModerado(treino) ? 'final moderado' : null);
  return `${nome} ${numero(treino.distanciaKm ?? 0)} km${detalhe ? `, ${detalhe}` : ''}`;
}

/** Minúsculas, sem acento e com hífen. */
function arquivoDe(nome: string): string {
  const limpo = nome
    .toLowerCase()
    .replaceAll('ã', 'a')
    .replaceAll(' × ', 'x')
    .replaceAll(/[^a-z0-9]+/g, '-');
  return `live-run-${limpo}.workout`;
}

// --- Bytes (RN-76) -------------------------------------------------------------------------------

const CORRIDA = 37;
const AO_AR_LIVRE = 3;
const EM_SEGUNDOS = 1;
const EM_METROS = 1;
const EM_KM = 2;

const quantidade = (campo: number, unidade: number, valor: number) =>
  mensagem(campo, inteiro(1, unidade), double(2, valor));

function meta({ distanciaKm, duracaoMin }: PassoDoRelogio): Bytes {
  return distanciaKm === null
    ? mensagem(1, inteiro(1, 1), quantidade(2, EM_SEGUNDOS, (duracaoMin ?? 0) * 60))
    : mensagem(1, inteiro(1, 3), quantidade(4, EM_KM, distanciaKm));
}

/** Metros por segundo, escrito como distância em 1 s. */
const velocidade = (campo: number, segKm: number) =>
  mensagem(campo, quantidade(1, EM_METROS, 1000 / segKm), quantidade(2, EM_SEGUNDOS, 1));

function alertaEmBytes(alerta: AlertaDoPasso): Bytes {
  if (alerta.tipo === 'zona') {
    const [frequenciaCardiaca, porZona] = [5, 3];
    return mensagem(
      2,
      inteiro(1, frequenciaCardiaca),
      inteiro(2, porZona),
      mensagem(7, mensagem(1, inteiro(1, alerta.zona))),
    );
  }
  const [paceAtual, porFaixa] = [2, 2];
  // A faixa vai da velocidade menor, que é o pace mais lento, à maior.
  const faixa = mensagem(2, velocidade(1, alerta.lento), velocidade(2, alerta.rapido));
  return mensagem(2, inteiro(1, paceAtual), inteiro(2, porFaixa), mensagem(4, faixa));
}

function passoEmBytes(campo: number, atual: PassoDoRelogio): Bytes {
  return mensagem(campo, meta(atual), atual.alerta ? alertaEmBytes(atual.alerta) : []);
}

function serieEmBytes({ vezes, passos }: Serie): Bytes {
  const intervalos = passos.map((atual) =>
    mensagem(1, inteiro(1, atual.papel === 'recuperacao' ? 2 : 1), passoEmBytes(2, atual)),
  );
  return mensagem(5, ...intervalos, inteiro(2, vezes));
}

/** O arquivo tem só o identificador, o nome, os passos e os alertas. */
function emBytes(
  nome: string,
  { aquecimento, series, desaquecimento }: Partes,
  uuid: string,
): Uint8Array {
  return Uint8Array.from(
    [
      texto(9, uuid.toUpperCase()),
      mensagem(
        11,
        inteiro(1, CORRIDA),
        inteiro(2, AO_AR_LIVRE),
        texto(3, nome),
        aquecimento ? passoEmBytes(4, aquecimento) : [],
        ...series.map(serieEmBytes),
        desaquecimento ? passoEmBytes(6, desaquecimento) : [],
      ),
      // Sempre iguais nos arquivos que o app Exercício aceita.
      inteiro(1000, 1),
      inteiro(1002, 5),
    ].flat(),
  );
}

// --- Entradas públicas ---------------------------------------------------------------------------

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** RN-70: corrida prevista, de hoje em diante. Só semana detalhada tem treino para achar. */
function treinoQueVai(
  estado: Estado,
  treinoId: string,
  { hoje }: Contexto,
): Resultado<Treino, MotivoDeNaoExportar> {
  const treino = acharTreino(estado, treinoId);
  if (!treino) return { ok: false, erro: 'treinoNaoExiste' };
  if (!ehDeCorrida(treino)) return { ok: false, erro: 'naoEhCorrida' };
  if (treino.situacao !== 'previsto') return { ok: false, erro: 'naoEhPrevisto' };
  return treino.data < hoje ? { ok: false, erro: 'diaPassou' } : { ok: true, valor: treino };
}

function paraORelogio(treino: Treino, partes: Partes): TreinoParaORelogio {
  const nome = nomeDe(treino);
  const passos = emSequencia(partes);
  const tem = (tipo: AlertaDoPasso['tipo']) => passos.some(({ alerta }) => alerta?.tipo === tipo);
  return {
    nome,
    nomeDoArquivo: arquivoDe(nome),
    passos,
    alertas: { zona: tem('zona'), pace: tem('pace') },
  };
}

export const prepararParaORelogio: PrepararParaORelogio = (estado, treinoId, contexto) => {
  const treino = treinoQueVai(estado, treinoId, contexto);
  return treino.ok
    ? { ok: true, valor: paraORelogio(treino.valor, partesDe(treino.valor)) }
    : treino;
};

export const exportarTreino: ExportarTreino = (estado, treinoId, contexto, uuid) => {
  const treino = treinoQueVai(estado, treinoId, contexto);
  if (!treino.ok) return treino;
  if (!UUID.test(uuid)) return { ok: false, erro: 'uuidInvalido' };
  const partes = partesDe(treino.valor);
  const pronto = paraORelogio(treino.valor, partes);
  const arquivo: ArquivoWorkout = { ...pronto, bytes: emBytes(pronto.nome, partes, uuid) };
  return { ok: true, valor: arquivo };
};
