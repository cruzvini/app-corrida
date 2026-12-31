// O que as telas perguntam ao estado (RN-34, RN-37, RN-38, RN-41 e RN-53). Nenhuma muda nada.
import { diasDe, diasEntre, domingoDe, segundaDe } from './datas';
import { pausaDeHoje, planoConcluido } from './estado';
import { somarKm } from './numeros';
import { DIA_A_DIA } from './parametros';
import { riscosDeReplanejar } from './conflitos';
import { ehCorrida, ehQualidade } from './semana';
import { ativo, ehDeCorrida, indiceDaSemana, podeMudar, todosOsTreinos } from './treinos';
import type {
  DataISO,
  Descricao,
  Estado,
  Fase,
  MotivoDoAjuste,
  Mudanca,
  Plano,
  Risco,
  Semana,
  Situacao,
  TipoDeSemana,
  Treino,
} from './tipos';

/** RN-35: pendente é o previsto cujo dia passou. */
export function situacaoDoTreino({ situacao, data }: Treino, hoje: DataISO): Situacao {
  return situacao === 'previsto' && data < hoje ? 'pendente' : situacao;
}

/**
 * RN-89: o dia passou com o app fechado, e o plano não chegou a ter treinos para ele. Não é descanso. Num
 * estado salvo antes de a semana guardar `detalhadaEm`, não dá para saber, e a resposta é não.
 */
export function passouComOAppFechado(
  { treinos, detalhadaEm }: Semana,
  data: DataISO,
  hoje: DataISO,
): boolean {
  return treinos === null ? data < hoje : detalhadaEm !== undefined && data < detalhadaEm;
}

/** Do plano atual e dos anteriores, a corrida primeiro. */
export function treinosDoDia(estado: Estado, data: DataISO): Treino[] {
  return todosOsTreinos(estado).filter((treino) => treino.data === data);
}

export interface Dia {
  readonly data: DataISO;
  readonly treinos: readonly Treino[];
}

/** Os dias de `de` a `ate`, inclusive os sem treino: a faixa do Hoje e a semana do Plano. */
export function diasComTreinos(estado: Estado, de: DataISO, ate: DataISO): Dia[] {
  const treinos = todosOsTreinos(estado);
  return diasDe(de, ate).map((data) => ({
    data,
    treinos: treinos.filter((treino) => treino.data === data),
  }));
}

/** RN-37: pendentes dos últimos 7 dias, do mais recente ao mais antigo. */
export function pendentesRecentes(estado: Estado, hoje: DataISO): Treino[] {
  return todosOsTreinos(estado)
    .filter(
      (treino) =>
        situacaoDoTreino(treino, hoje) === 'pendente' &&
        diasEntre(treino.data, hoje) <= DIA_A_DIA.pendenteRecente,
    )
    .sort((a, b) => b.data.localeCompare(a.data));
}

/** A próxima corrida prevista depois de hoje, ou a próxima atividade com `qualquer`. */
export function proximoTreino(
  estado: Estado,
  hoje: DataISO,
  { qualquer = false }: { qualquer?: boolean } = {},
): Treino | null {
  return (
    todosOsTreinos(estado).find(
      (treino) =>
        treino.data > hoje && treino.situacao === 'previsto' && (qualquer || ehDeCorrida(treino)),
    ) ?? null
  );
}

export function semanaDoDia(plano: Plano, data: DataISO): Semana | null {
  return plano.semanas[indiceDaSemana(plano, data)] ?? null;
}

export interface VolumeDaSemana {
  /** Km previstos. O pendente refeito em outro dia conta só no dia novo. */
  readonly previstoKm: number;
  /** RN-38: soma da distância prevista das corridas marcadas como feitas. */
  readonly feitoKm: number;
  readonly corridas: number;
  readonly corridasFeitas: number;
}

function volumeDe(corridas: readonly Treino[]): VolumeDaSemana {
  const feitas = corridas.filter(({ situacao }) => situacao === 'feito');
  return {
    previstoKm: somarKm(corridas.map(({ distanciaKm }) => distanciaKm)),
    feitoKm: somarKm(feitas.map(({ distanciaKm }) => distanciaKm)),
    corridas: corridas.length,
    corridasFeitas: feitas.length,
  };
}

const contaNoVolume = (treino: Treino) => ehDeCorrida(treino) && treino.passouPara === null;

/** Volume de uma semana do plano. Sem detalhe, vale o previsto pela estrutura, com 0 feito. */
export function volumeDaSemana({ treinos, volumeKm, corridas }: Semana): VolumeDaSemana {
  return treinos
    ? volumeDe(treinos.filter(contaNoVolume))
    : { previstoKm: volumeKm, feitoKm: 0, corridas, corridasFeitas: 0 };
}

/**
 * RN-116: o longão que está na semana, para escrever ao lado do volume. Sem os dias, o previsto. Com
 * eles, o maior dos que ela ainda tem, feito ou não; nulo se saiu dela ou ficou "não feito". Com 1
 * corrida por semana, é ela.
 */
export function longaoDaSemana(
  { respostas }: Pick<Plano, 'respostas'>,
  { treinos, longaoKm }: Pick<Semana, 'treinos' | 'longaoKm'>,
): number | null {
  if (!treinos) return longaoKm;
  const unica = respostas.corridasPorSemana === 1 && longaoKm !== null;
  const longoes = treinos.filter(
    (treino) => ativo(treino) && (treino.tipo === 'longao' || (unica && treino.tipo === 'leve')),
  );
  return longoes.length > 0 ? Math.max(...longoes.map(({ distanciaKm }) => distanciaKm!)) : null;
}

/**
 * Volume da semana do calendário, juntando o trecho do plano anterior quando a pessoa mudou de
 * plano no meio dela.
 */
export function volumeDaSemanaDoDia(estado: Estado, data: DataISO): VolumeDaSemana {
  const [de, ate] = [segundaDe(data), domingoDe(data)];
  return volumeDe(
    todosOsTreinos(estado).filter(
      (treino) => contaNoVolume(treino) && treino.data >= de && treino.data <= ate,
    ),
  );
}

export interface RotuloDaSemana {
  readonly numero: number;
  /** Nulo sem objetivo definido. */
  readonly total: number | null;
  readonly fase: Fase | null;
  readonly tipo: TipoDeSemana;
}

export function rotuloDaSemana(plano: Plano, data: DataISO): RotuloDaSemana | null {
  const semana = semanaDoDia(plano, data);
  if (!semana) return null;
  const { numero, fase, tipo } = semana;
  const total = plano.respostas.dataDoObjetivo === null ? null : plano.semanas.length;
  return { numero, total, fase, tipo };
}

export interface TrechoDeFase {
  readonly fase: Fase;
  readonly de: number;
  readonly ate: number;
}

/** As fases em ordem, cada uma com a primeira e a última semana. Vazio sem objetivo definido. */
export function fasesDoPlano({ semanas }: Plano): TrechoDeFase[] {
  const trechos: { fase: Fase; de: number; ate: number }[] = [];
  for (const { fase, numero } of semanas) {
    if (fase === null) continue;
    const ultimo = trechos.at(-1);
    if (ultimo?.fase === fase) ultimo.ate = numero;
    else trechos.push({ fase, de: numero, ate: numero });
  }
  return trechos;
}

export interface SemanasDeUmPlano {
  /** De qual plano são: o objetivo dele está em `plano.respostas`. */
  readonly plano: Plano;
  /** É o plano em andamento, ou o último concluído. */
  readonly atual: boolean;
  /** Primeiro e último dia que passaram neste plano. */
  readonly inicio: DataISO;
  readonly fim: DataISO;
  /** Da mais nova à mais antiga. Sem treinos: o app passou a semana fechado. */
  readonly semanas: readonly Semana[];
}

/**
 * RN-53: todas as semanas que passaram, separadas por plano, do mais novo ao mais antigo. A semana
 * em que o plano foi trocado aparece em cada plano só com os dias dele, e só depois que ela acaba:
 * até lá, os dias dos dois estão juntos na semana de hoje. Sem semana de hoje no plano (concluído
 * ou por começar), ela já aparece.
 */
export function semanasAnteriores(
  { plano, anteriores }: Estado,
  hoje: DataISO,
): SemanasDeUmPlano[] {
  const temSemanaDeHoje =
    plano !== null &&
    hoje >= plano.respostas.inicio &&
    !planoConcluido(plano, hoje) &&
    semanaDoDia(plano, hoje) !== null;
  const passou = ({ fim }: Semana, deUm: Plano) => {
    if (temSemanaDeHoje) return domingoDe(fim) < hoje;
    return deUm === plano ? fim < hoje : fim <= hoje;
  };
  return [...(plano ? [plano] : []), ...[...anteriores].reverse()].flatMap((deUm) => {
    const semanas = deUm.semanas.filter((semana) => passou(semana, deUm)).reverse();
    if (semanas.length === 0) return [];
    const [inicio, fim] = [semanas.at(-1)!.inicio, semanas[0]!.fim];
    return [{ plano: deUm, atual: deUm === plano, inicio, fim, semanas }];
  });
}

/**
 * RN-40, "Corri e não marquei": alguma semana dos últimos 28 dias passou com o app fechado e não
 * tem treinos para marcar. O caminho, então, é informar a corrida mais longa.
 */
export function temSemanaSemTreinos(estado: Estado, hoje: DataISO): boolean {
  return semanasAnteriores(estado, hoje).some(({ semanas }) =>
    semanas.some(
      ({ treinos, fim }) =>
        treinos === null && diasEntre(fim, hoje) <= DIA_A_DIA.janelaDaMaiorCorrida,
    ),
  );
}

export type MomentoDoPlano = 'semPlano' | 'antesDoInicio' | 'emAndamento' | 'concluido';

export function momentoDoPlano({ plano }: Estado, hoje: DataISO): MomentoDoPlano {
  if (!plano) return 'semPlano';
  if (hoje < plano.respostas.inicio) return 'antesDoInicio';
  return planoConcluido(plano, hoje) ? 'concluido' : 'emAndamento';
}

export interface BalancoDoPlano {
  readonly semanas: number;
  /** Corridas e outras atividades. */
  readonly treinos: number;
  readonly treinosFeitos: number;
  readonly km: number;
}

/** O resumo do plano concluído (RN-41). */
export function balancoDoPlano({ semanas }: Plano): BalancoDoPlano {
  const treinos = semanas
    .flatMap((semana) => semana.treinos ?? [])
    .filter(({ passouPara }) => passouPara === null);
  const feitos = treinos.filter(({ situacao }) => situacao === 'feito');
  return {
    semanas: semanas.length,
    treinos: treinos.length,
    treinosFeitos: feitos.length,
    km: somarKm(feitos.map(({ distanciaKm }) => distanciaKm)),
  };
}

/**
 * O que o Plano mostra como "Você seguiu com": riscos aceitos e o que sobrou de replanejar. Passe
 * `estado.anteriores`: o longão de ontem pode ser do plano que acabou de sair (RN-42.3).
 */
export function riscosEmVigor(
  plano: Plano,
  hoje: DataISO,
  anteriores: readonly Plano[] = [],
): Risco[] {
  return [...plano.riscos, ...riscosDeReplanejar(plano, hoje, anteriores)];
}

/** O longão que o aviso cita ainda está naquele dia e com aquela distância? */
function longaoEstaLa(plano: Plano, data: DataISO, distanciaKm: number): boolean {
  const unica = plano.respostas.corridasPorSemana === 1;
  return (semanaDoDia(plano, data)?.treinos ?? []).some(
    (treino) =>
      treino.data === data &&
      ativo(treino) &&
      (treino.tipo === 'longao' || (unica && treino.tipo === 'leve')) &&
      treino.distanciaKm === distanciaKm,
  );
}

/** A semana continua como o motivo diz (RN-39)? */
function motivoVale(motivo: MotivoDoAjuste, mudanca: Mudanca, estado: Estado, hoje: DataISO) {
  const plano = estado.plano!;
  const semana = semanaDoDia(plano, hoje)!;
  switch (motivo.tipo) {
    case 'longaoMenor':
      return longaoEstaLa(plano, motivo.data, motivo.paraKm);
    case 'etapaRepetida':
      return !semana.maisLeve;
    case 'voltaAosPoucos': {
      const voltouAForte = semana.treinos!.some(
        (treino) => podeMudar(treino, hoje) && ehQualidade(treino.tipo),
      );
      const longoes = mudanca.dias.filter(({ depois }) =>
        depois.some(({ distanciaKm, tipo }) => distanciaKm === motivo.longaoKm && ehCorrida(tipo)),
      );
      const longaoMudou =
        motivo.longaoKm !== null &&
        !longoes.some(({ data }) => longaoEstaLa(plano, data, motivo.longaoKm!));
      return !voltouAForte && !longaoMudou && pausaDeHoje(estado, hoje).dias >= motivo.dias;
    }
    case 'paradaLonga':
      return pausaDeHoje(estado, hoje).dias >= motivo.dias;
    case 'prazoCurto':
      return true;
  }
}

/**
 * O ajuste automático desta semana, para o aviso do Hoje. Nulo se não houve, foi desfeito ou o
 * plano não está mais como ele diz: o aviso some inteiro, e o registro fica (RN-39). Data nova e
 * plano novo o tiram. A parada longa fica depois da data nova, sem a frase do prazo, porque os
 * treinos continuam em 3 km.
 */
export function ajusteDaSemana(estado: Estado, hoje: DataISO): Mudanca | null {
  const { mudancas, plano } = estado;
  const indice = mudancas.findIndex(
    ({ automatica, data, desfeitaEm }) =>
      automatica && desfeitaEm === null && segundaDe(data) === segundaDe(hoje),
  );
  const mudanca = mudancas[indice];
  if (!plano || !mudanca || mudanca.descricao.tipo !== 'ajusteDaSemana') return null;
  // Um plano que veio depois do concluído não fica entre as mudanças.
  if (mudanca.data < plano.respostas.inicio || semanaDoDia(plano, hoje) === null) return null;

  const depois = mudancas.slice(0, indice).filter(({ desfeitaEm }) => desfeitaEm === null);
  const veio = (tipo: Descricao['tipo']) => depois.some(({ descricao }) => descricao.tipo === tipo);
  const { motivos } = mudanca.descricao;
  const dataNova =
    veio('mudarData') ||
    depois.some(({ descricao }) => descricao.tipo === 'mudarRitmo' && descricao.data !== null);
  const parada = motivos.some(({ tipo }) => tipo === 'paradaLonga');
  if (veio('planoNovo') || (dataNova && !parada)) return null;
  if (!motivos.every((motivo) => motivoVale(motivo, mudanca, estado, hoje))) return null;
  if (!dataNova) return mudanca;
  const semPrazo = motivos.filter(({ tipo }) => tipo !== 'prazoCurto');
  return { ...mudanca, descricao: { tipo: 'ajusteDaSemana', motivos: semPrazo } };
}
