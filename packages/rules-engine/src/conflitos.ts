// O que sobra de puxado depois de replanejar (RK-7) e como o plano se reorganiza para evitar
// (RN-42.3): a perna muda de dia, a qualidade vira leve e o longão fica.
import { diasPorPreferencia, ehDePerna } from './alocacao';
import { montarCorrida } from './blocos';
import { diasDe, diasEntre, domingoDe, segundaDe, somarDias } from './datas';
import { passoMaximo } from './estrutura';
import { km, metros } from './numeros';
import { DIA_A_DIA } from './parametros';
import { partidaReal, pontoDePartida } from './partida';
import { cabeDiaLivre, diasParaAlocar, ehPuxado, ehQualidade } from './semana';
import {
  ativo,
  distanciaQueLimita,
  ehDeCorrida,
  iguais,
  mudarTreino,
  podeMudar,
  resumoDe,
  semTeto,
  treinosDoPlano,
} from './treinos';
import type { Ajuste, DataISO, Plano, Risco, TipoDeAtividade, TipoDeTreino, Treino } from './tipos';

type RiscoDeReplanejar = Extract<Risco, { codigo: 'RK-7' }>;

/**
 * Puxados seguidos e perna na véspera, nos pares de dias que ainda não passaram. `treinos` inclui
 * os do plano anterior: o longão de ontem cansa do mesmo jeito (RN-42.3).
 */
export function conflitosDosDias(treinos: readonly Treino[], hoje: DataISO): RiscoDeReplanejar[] {
  const ativos = treinos.filter(ativo);
  const puxados = ativos.filter(({ tipo }) => ehPuxado(tipo));
  return puxados
    .filter(({ data }) => data >= hoje)
    .flatMap((puxado): RiscoDeReplanejar[] => {
      const vespera = somarDias(puxado.data, -1);
      const seguido = puxados.some(({ data }) => data === vespera);
      const pernas = ativos.filter(({ data, tipo }) => data === vespera && ehDePerna(tipo));
      return [
        ...(seguido
          ? ([{ codigo: 'RK-7', motivo: 'puxadosSeguidos', dias: [vespera, puxado.data] }] as const)
          : []),
        ...pernas.map(
          ({ tipo }) =>
            ({
              codigo: 'RK-7',
              motivo: 'pernaNaVespera',
              data: vespera,
              atividade: tipo as TipoDeAtividade,
              puxado: puxado.tipo,
            }) as const,
        ),
      ];
    });
}

/** RK-7: não feita não conta, nem a sem resposta há mais de 7 dias, nem o objetivo (RN-15). */
function servePara(treino: Treino, hoje: DataISO): boolean {
  if (!ehDeCorrida(treino) || treino.tipo === 'objetivo' || !ativo(treino)) return false;
  return treino.situacao === 'feito' || diasEntre(treino.data, hoje) <= DIA_A_DIA.pendenteRecente;
}

/** Longão acima de 10% da maior corrida das 4 semanas antes dele, prevista ou feita. */
function longoesAcimaDoPasso(
  plano: Plano,
  hoje: DataISO,
  vizinhos: readonly Treino[],
): RiscoDeReplanejar[] {
  const { respostas, semanas } = plano;
  const corridas = [...vizinhos, ...treinosDoPlano(plano)].filter((treino) =>
    servePara(treino, hoje),
  );
  const partida = pontoDePartida(respostas);
  const partidaFeitaKm = partidaReal(respostas);
  return semanas.flatMap(({ treinos, replanejada, limiteRecusadoKm }) => {
    if (!replanejada && limiteRecusadoKm === null) return [];
    return (treinos ?? []).flatMap((longao): RiscoDeReplanejar[] => {
      if (longao.tipo !== 'longao' || !podeMudar(longao, hoje)) return [];
      const naJanela = corridas.filter(({ data }) => {
        const dias = diasEntre(data, longao.data);
        return dias > 0 && dias <= DIA_A_DIA.janelaDaMaiorCorrida;
      });
      const doInicio =
        partida.etapa === null &&
        diasEntre(respostas.inicio, longao.data) < DIA_A_DIA.janelaDaMaiorCorrida;
      /** A maior de verdade e a que limita, com a leve da volta contada sem o teto (RN-122). */
      const maiorDe = (corridasAntes: readonly Treino[]) => {
        // Quem vem da caminhada chega ao primeiro longão pela última etapa.
        const base = partida.etapa === null ? 0 : partida.longaoKm;
        const continuas = corridasAntes.filter(({ etapa }) => etapa === null);
        return {
          feitaKm: Math.max(
            base,
            doInicio ? partidaFeitaKm : 0,
            ...continuas.map(({ distanciaKm }) => distanciaKm!),
          ),
          queLimitaKm: Math.max(
            base,
            doInicio ? partida.longaoKm : 0,
            ...continuas.map(distanciaQueLimita),
          ),
        };
      };
      const maior = maiorDe(naJanela);
      const limite = Math.min(passoMaximo(maior.queLimitaKm), limiteRecusadoKm ?? Infinity);
      if (longao.distanciaKm! <= limite) return [];
      // Outro longão que também passa do limite recusado não explica este.
      const semRecusados = maiorDe(
        naJanela.filter(
          ({ tipo, situacao, distanciaKm }) =>
            tipo !== 'longao' || situacao === 'feito' || distanciaKm! <= limite,
        ),
      );
      const pelaLeveSemTeto =
        semRecusados.queLimitaKm > semRecusados.feitaKm &&
        passoMaximo(semRecusados.feitaKm) < limite;
      const recusado = limiteRecusadoKm !== null && limiteRecusadoKm <= limite;
      const referencia = !recusado
        ? maior.feitaKm
        : pelaLeveSemTeto
          ? semRecusados.feitaKm
          : limite;
      return [
        {
          codigo: 'RK-7',
          motivo: 'longaoAcimaDoPasso',
          data: longao.data,
          diferencaKm: km(metros(longao.distanciaKm!) - metros(referencia)),
        },
      ];
    });
  });
}

/** Todo RK-7 do plano agora. Some quando o conflito deixa de existir (RN-33). */
export function riscosDeReplanejar(
  plano: Plano,
  hoje: DataISO,
  anteriores: readonly Plano[] = [],
): RiscoDeReplanejar[] {
  const jaAvisado = plano.riscos.some(({ codigo }) => codigo === 'RK-6');
  const replanejados = new Set(
    plano.semanas.filter(({ replanejada }) => replanejada).map(({ inicio }) => segundaDe(inicio)),
  );
  const vizinhos = anteriores.flatMap(treinosDoPlano);
  const dosDias = conflitosDosDias([...vizinhos, ...treinosDoPlano(plano)], hoje).filter(
    (risco) => {
      if (risco.motivo === 'longaoAcimaDoPasso') return true;
      const dias =
        risco.motivo === 'puxadosSeguidos' ? risco.dias : [risco.data, somarDias(risco.data, 1)];
      if (!dias.some((dia) => replanejados.has(segundaDe(dia)))) return false;
      // O RK-6 já diz que a perna cai na véspera do longão toda semana.
      return !(jaAvisado && risco.motivo === 'pernaNaVespera' && risco.puxado === 'longao');
    },
  );
  return [...dosDias, ...longoesAcimaDoPasso(plano, hoje, vizinhos)];
}

// --- Reorganizar ---------------------------------------------------------------------------------

function virarLeve(treino: Treino, plano: Plano): Treino {
  const leve = montarCorrida(
    { tipo: 'leve', distanciaKm: treino.distanciaKm!, volumeKm: 0 },
    plano.respostas,
  );
  return mudarTreino(treino, {
    ...leve,
    ...semTeto(treino.distanciaSemTetoKm, treino.distanciaKm!),
  });
}

/** Outro dia da mesma semana para a perna, sem conflito e sem gastar o único dia livre. */
function outroDiaParaPerna(
  perna: Treino,
  treinos: readonly Treino[],
  plano: Plano,
  hoje: DataISO,
): DataISO | null {
  const { corridasPorSemana, atividades, dataDoObjetivo, inicio } = plano.respostas;
  const datas = diasDe(segundaDe(perna.data), domingoDe(perna.data));
  const outros = treinos.filter((treino) => ativo(treino) && treino.id !== perna.id);
  const naData = (data: DataISO) => outros.filter((treino) => treino.data === data);
  const corridas = new Map<DataISO, TipoDeTreino>(
    outros.filter(ehDeCorrida).map(({ data, tipo }) => [data, tipo]),
  );
  const alocado = datas.map((data) =>
    naData(data)
      .filter((treino) => !ehDeCorrida(treino))
      .map(({ tipo }) => tipo as TipoDeAtividade),
  );
  const livres = datas.filter((data) => naData(data).length === 0);
  const guardarLivre = cabeDiaLivre(corridasPorSemana, atividades) && livres.length === 1;

  const escolhido = diasPorPreferencia(
    diasParaAlocar(datas, corridas, dataDoObjetivo),
    alocado,
    perna.tipo as TipoDeAtividade,
    {
      diaLivre: guardarLivre ? datas.indexOf(livres[0]!) : null,
      evitarVespera: true,
      parcial: false,
    },
  )
    .map((indice) => datas[indice]!)
    .find((data) => data >= hoje && data >= inicio && data !== perna.data);
  return escolhido ?? null;
}

export interface Reorganizacao {
  readonly treinos: Treino[];
  readonly ajustes: Ajuste[];
}

/**
 * Resolve só os conflitos que a mudança criou, mexendo no menor número de treinos. O treino que a
 * pessoa moveu não muda de dia de novo. `vizinhos` são os do plano anterior: contam e não mudam.
 */
export function reorganizar(
  antes: readonly Treino[],
  depois: readonly Treino[],
  movidoId: string,
  plano: Plano,
  hoje: DataISO,
  vizinhos: readonly Treino[],
): Reorganizacao {
  const jaHavia = conflitosDosDias([...vizinhos, ...antes], hoje);
  const semSaida: RiscoDeReplanejar[] = [];
  const ajustes: Ajuste[] = [];
  let treinos = [...depois];

  const trocar = (novo: Treino) => {
    treinos = treinos.map((treino) => (treino.id === novo.id ? novo : treino));
  };
  const naData = (data: DataISO) =>
    treinos.filter((treino) => treino.data === data && ativo(treino));
  /** Prefere manter o treino que a pessoa moveu. */
  const qualidadeEm = (datas: readonly DataISO[]) =>
    datas
      .flatMap(naData)
      .filter((treino) => ehQualidade(treino.tipo) && podeMudar(treino, hoje))
      .sort((a, b) => Number(a.id === movidoId) - Number(b.id === movidoId))[0];
  const deixarLeve = (treino: Treino, motivo: 'puxadosSeguidos' | 'pernaNaVespera') => {
    ajustes.push({
      tipo: 'qualidadeVirouLeve',
      treino: resumoDe(treino),
      data: treino.data,
      motivo,
    });
    trocar(virarLeve(treino, plano));
  };

  const resolver = (risco: RiscoDeReplanejar): boolean => {
    if (risco.motivo === 'puxadosSeguidos') {
      const qualidade = qualidadeEm(risco.dias);
      if (qualidade) deixarLeve(qualidade, 'puxadosSeguidos');
      return qualidade !== undefined;
    }
    if (risco.motivo !== 'pernaNaVespera') return false;
    const perna = naData(risco.data).find(({ tipo }) => tipo === risco.atividade);
    const seguinte = somarDias(risco.data, 1);
    if (perna && perna.id !== movidoId && podeMudar(perna, hoje)) {
      const para = outroDiaParaPerna(perna, treinos, plano, hoje);
      if (para) {
        const puxado = naData(seguinte).find(({ tipo }) => ehPuxado(tipo))!;
        ajustes.push({
          tipo: 'pernaMudouDeDia',
          treino: resumoDe(perna),
          de: perna.data,
          para,
          antesDe: resumoDe(puxado),
        });
        trocar(mudarTreino(perna, { data: para }));
        return true;
      }
    }
    const qualidade = qualidadeEm([seguinte]);
    if (qualidade) deixarLeve(qualidade, 'pernaNaVespera');
    return qualidade !== undefined;
  };

  // Puxados primeiro: uma qualidade que vira leve pode livrar a perna de mudar.
  const ordem = ({ motivo }: RiscoDeReplanejar) => (motivo === 'puxadosSeguidos' ? 0 : 1);
  for (;;) {
    const [proximo] = conflitosDosDias([...vizinhos, ...treinos], hoje)
      .filter((risco) => ![...jaHavia, ...semSaida].some((outro) => iguais(outro, risco)))
      .sort((a, b) => ordem(a) - ordem(b));
    if (!proximo) return { treinos, ajustes };
    if (!resolver(proximo)) semSaida.push(proximo);
  }
}
