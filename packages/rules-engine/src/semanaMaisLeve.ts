// Semana mais leve (RN-45).
import { montarCaminhada, montarCorrida } from './blocos';
import { kmParaBaixo, paraBaixo } from './numeros';
import { CORRIDA_MINIMA_KM, ETAPAS, REPLANEJAR } from './parametros';
import { nao, planoAtivo, type Resposta, sim, type Simulacao } from './simulacao';
import { ehDeCorrida, indiceDaSemana, mudarTreino, podeMudar, semTeto } from './treinos';
import type { DataISO, Estado, MotivoDeRecusa, Plano, Respostas, Treino } from './tipos';

/**
 * A etapa mais alta com menos minutos correndo e que não dura mais no total. Nem sempre é a
 * anterior: a 6 corre tanto quanto a 7 e dura mais. Nula na primeira.
 */
function etapaMaisLeve(etapa: number): number | null {
  const correndoMin = (e: number) => ETAPAS[e - 1]!.vezes * ETAPAS[e - 1]!.correMin;
  const totalMin = (e: number) => montarCaminhada(e).duracaoMin!;
  for (let menor = etapa - 1; menor >= 1; menor--) {
    if (correndoMin(menor) < correndoMin(etapa) && totalMin(menor) <= totalMin(etapa)) return menor;
  }
  return null;
}

function maisLeve(treino: Treino, respostas: Respostas): Treino {
  const fracao = REPLANEJAR.semanaMaisLeve;
  if (treino.etapa !== null) {
    const menor = etapaMaisLeve(treino.etapa);
    if (menor !== null) return mudarTreino(treino, montarCaminhada(menor));
    // Na etapa 1 não há mais leve: menos repetições (P-14).
    const [principal] = treino.blocos.filter(({ papel }) => papel !== 'caminhada');
    if (principal!.vezes < ETAPAS[0]!.vezes) return treino;
    return mudarTreino(treino, montarCaminhada(1, paraBaixo(principal!.vezes * fracao)));
  }
  const reduzir = (km: number) =>
    Math.min(km, Math.max(CORRIDA_MINIMA_KM, kmParaBaixo(km * fracao)));
  const distanciaKm = reduzir(treino.distanciaKm!);
  // Só o teto da volta é ignorado no limite do longão: esta redução conta (RN-122).
  const semTetoKm = treino.distanciaSemTetoKm && reduzir(treino.distanciaSemTetoKm);
  const tipo = treino.tipo === 'longao' ? 'longao' : 'leve';
  if (distanciaKm === treino.distanciaKm && tipo === treino.tipo) return treino;
  return mudarTreino(treino, {
    ...montarCorrida({ tipo, distanciaKm, volumeKm: 0 }, respostas),
    ...semTeto(semTetoKm, distanciaKm),
  });
}

export function semanaMaisLeve(plano: Plano, hoje: DataISO): Resposta<Simulacao> {
  if (hoje < plano.respostas.inicio) return nao('antesDoInicio');
  const indice = indiceDaSemana(plano, hoje);
  const semana = plano.semanas[indice]!;
  if (semana.tipo === 'objetivo') return nao('semanaDoObjetivo');
  if (semana.maisLeve) return nao('semanaJaMaisLeve');
  const treinos = semana.treinos ?? [];
  const vale = (treino: Treino) => ehDeCorrida(treino) && podeMudar(treino, hoje);
  if (!treinos.some(vale)) return nao('semCorridaAteDomingo');

  const novos = treinos.map((treino) =>
    vale(treino) ? maisLeve(treino, plano.respostas) : treino,
  );
  if (novos.every((treino, i) => treino === treinos[i])) return nao('jaNoMinimo');
  const semanas = plano.semanas.map((atual, i) =>
    i === indice ? { ...atual, treinos: novos, maisLeve: true } : atual,
  );
  return sim({
    plano: { ...plano, semanas },
    descricao: { tipo: 'semanaMaisLeve', semana: semana.numero },
    ajustes: [],
    naoFeito: null,
  });
}

/** Por que "Semana mais leve" não vale agora, ou nulo. */
export function recusaDaSemanaMaisLeve(estado: Estado, hoje: DataISO): MotivoDeRecusa | null {
  const ativoAgora = planoAtivo(estado, hoje);
  if (!ativoAgora.ok) return ativoAgora.erro;
  const resposta = semanaMaisLeve(ativoAgora.valor, hoje);
  return resposta.ok ? null : resposta.erro;
}
