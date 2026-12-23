// Até onde o longão sobe (RN-18). Separado da estrutura porque também limita o ponto de partida
// de quem vem de outro plano (RN-15).
import { kmMaisProximo, kmParaBaixo } from './numeros';
import { paceEstimado } from './pace';
import { PICO } from './parametros';
import type { Respostas } from './tipos';

export type DadosDoPico = Pick<
  Respostas,
  'objetivo' | 'distanciaKm' | 'nivel' | 'tempoRecente' | 'metaSegundos'
>;

function tetoDoLongao(respostas: DadosDoPico): number {
  const { objetivoAteKm, ate, acima } = PICO.tetoMin;
  const minutos = respostas.distanciaKm! <= objetivoAteKm ? ate : acima;
  return Math.min(PICO.tetoKm, kmParaBaixo((minutos * 60) / paceEstimado('leve', respostas)));
}

export function picoDeCompletar(respostas: DadosDoPico): number {
  const distancia = respostas.distanciaKm!;
  const { ateKm, fracaoAcima } = PICO.completar;
  const pico = distancia <= ateKm ? distancia : ateKm + fracaoAcima * (distancia - ateKm);
  return Math.min(kmMaisProximo(pico), tetoDoLongao(respostas));
}

export function picoDoPlano(respostas: DadosDoPico): number {
  const completar = picoDeCompletar(respostas);
  if (respostas.objetivo !== 'melhorarTempo') return completar;
  const distancia = respostas.distanciaKm!;
  const { ateKm, somaKm, baseKm, fracaoAcima } = PICO.melhorar;
  const pico = distancia <= ateKm ? distancia + somaKm : baseKm + fracaoAcima * (distancia - ateKm);
  return Math.max(completar, Math.min(kmMaisProximo(pico), tetoDoLongao(respostas)));
}
