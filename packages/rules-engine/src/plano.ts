// Da proposta ao plano: confere, dá identidade e guarda o trecho vivido do plano anterior.
import { alcancadoNoInicio } from './estrutura';
import { incoerencias, leveSemTetoErrada } from './coerencia';
import { lerProposta } from './leitura';
import { somarDias } from './datas';
import { quadrosAte } from './dias';
import { somarKm } from './numeros';
import { faixaDePace } from './pace';
import { riscoDePrazo, riscosDoPlano } from './riscos';
import { semTetoNaSemana } from './semana';
import { ehDeCorrida, treinosDoPlano } from './treinos';
import type {
  Contexto,
  DataISO,
  MedidaDoPlano,
  Plano,
  Respostas,
  Resultado,
  Semana,
} from './tipos';

const ID_PROVISORIO = 'p0';

/** Dá ao plano o seu id e refaz o dos treinos, que seguem a ordem na semana. */
export function comId(plano: Plano, id: string): Plano {
  return {
    ...plano,
    id,
    semanas: plano.semanas.map((semana) => ({
      ...semana,
      treinos:
        semana.treinos?.map((treino, i) => ({
          ...treino,
          id: `${id}-${semana.numero}-${i + 1}`,
        })) ?? null,
    })),
  };
}

/**
 * Um provedor propõe a estrutura e os treinos, nunca o que a pessoa fez ou mudou. A distância sem o
 * teto de cada treino sai da semana, que é conferida (RN-124).
 */
function semMarcas(semana: Semana): Semana {
  return {
    ...semana,
    replanejada: false,
    maisLeve: false,
    retomada: false,
    limiteRecusadoKm: null,
    treinos:
      semana.treinos?.map((treino) => ({
        ...treino,
        situacao: 'previsto',
        antes: null,
        passouPara: null,
        ...semTetoNaSemana(treino, semana),
      })) ?? null,
  };
}

/**
 * Transforma a proposta de um provedor em plano (ADR 0022). A proposta é dado desconhecido: fora
 * do formato ou com qualquer item da RN-31, ela não vira plano, e a tela mostra a falha da RN-13.
 */
export function montarPlano(
  respostas: Respostas,
  proposta: unknown,
  { agora }: Contexto,
): Resultado<Plano, 'formato' | 'incoerente'> {
  const lida = lerProposta(proposta);
  if (!lida) return { ok: false, erro: 'formato' };
  const semanas = lida.semanas.map(semMarcas);
  const prazo = riscoDePrazo(semanas, respostas, alcancadoNoInicio(respostas), semanas.length);
  const plano = comId(
    {
      id: ID_PROVISORIO,
      criadoEm: agora,
      respostas,
      semanas,
      riscos: riscosDoPlano(respostas, prazo),
    },
    ID_PROVISORIO,
  );
  const detalhada = semanas[0]?.treinos != null;
  // Sem zona, só o treino de antes da entrega 002, que nunca é proposta (RN-63 e RN-69).
  const semZona = treinosDoPlano(plano).some(({ blocos }) => blocos.some((b) => b.zona === null));
  const certa =
    detalhada &&
    !semZona &&
    !leveSemTetoErrada(semanas, respostas) &&
    incoerencias(plano).length === 0;
  return certa ? { ok: true, valor: plano } : { ok: false, erro: 'incoerente' };
}

/** O que aconteceu antes de `corte`. Nulo quando o plano não chegou a começar. */
export function arquivar(plano: Plano, corte: DataISO): Plano | null {
  const semanas = plano.semanas
    .filter(({ inicio }) => inicio < corte)
    .map((semana): Semana => {
      if (semana.fim < corte) return semana;
      const treinos = (semana.treinos ?? []).filter(({ data }) => data < corte);
      const corridas = treinos.filter(ehDeCorrida);
      return {
        ...semana,
        fim: somarDias(corte, -1),
        treinos,
        corridas: corridas.length,
        volumeKm: somarKm(corridas.map(({ distanciaKm }) => distanciaKm)),
      };
    });
  return semanas.length > 0 ? { ...plano, semanas, riscos: [] } : null;
}

/** Com `desde`, só o que falta a partir desse dia. */
export function medidaDoPlano(
  { respostas, semanas }: Plano,
  desde: DataISO = respostas.inicio,
): MedidaDoPlano {
  const { objetivo, distanciaKm, dataDoObjetivo, metaSegundos, tempoRecente } = respostas;
  const longoes = semanas.flatMap(({ longaoKm, fim }) =>
    longaoKm === null || fim < desde ? [] : [longaoKm],
  );
  return {
    objetivo,
    distanciaKm,
    data: dataDoObjetivo,
    metaSegundos,
    tempoRecente,
    paceDoLeve: faixaDePace('leve', respostas),
    semanas: dataDoObjetivo === null ? null : quadrosAte(1, desde, dataDoObjetivo).length,
    maiorLongaoKm: longoes.length > 0 ? Math.max(...longoes) : null,
  };
}
