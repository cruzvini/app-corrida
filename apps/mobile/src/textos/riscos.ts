// Avisos de risco: o que é, por que importa e as alternativas (2-ux.md, "Avisos de risco"; RN-32 e
// RN-33).
import type { Alternativa, DataISO, Risco } from '@app-corrida/rules-engine';

import { dataCurta, diaEmFrase, noDia } from './datas';
import { contar, distancia, lista, maiuscula, minuscula, NBSP, tempo, vezes } from './formatos';
import { NOME_DO_TIPO, tipoNaFrase } from './treinos';

export const RODAPE_DO_RISCO = 'Dá para continuar assim. Fica anotado no Plano.';

export function tituloDoRisco(risco: Risco): string {
  switch (risco.codigo) {
    case 'RK-1':
      return `Prazo curto para ${distancia(risco.distanciaKm)}`;
    case 'RK-2':
      return 'Distância grande para agora';
    case 'RK-3':
      return `Poucas corridas para ${distancia(risco.distanciaKm)}`;
    case 'RK-4':
      return risco.motivo === 'muitasCorridas' ? 'Pouca recuperação' : 'Nenhum dia livre na semana';
    case 'RK-5':
      return 'Meta puxada';
    case 'RK-6':
      return 'Pernas cansadas no longão';
    case 'RK-7':
      return 'Semana puxada';
  }
}

export function fraseDoRisco(risco: Risco, hoje: DataISO): string {
  switch (risco.codigo) {
    case 'RK-1':
      return `Em ${contar(risco.semanas, 'semana')} não dá para chegar lá subindo aos poucos, e subir rápido aumenta o risco de lesão.`;
    case 'RK-2':
      return risco.motivo === 'acimaDaMaratona'
        ? 'Passar da maratona pede um preparo que este plano não cobre.'
        : `Acima de 25${NBSP}km, o corpo pede mais tempo de corrida do que o seu nível indica.`;
    case 'RK-3':
      return `Com ${risco.corridas} por semana, quase tudo fica no longão, e ele pesa mais.`;
    case 'RK-4':
      return risco.motivo === 'muitasCorridas'
        ? `${contar(risco.corridas, 'corrida')} por semana é muito para quem está começando. O corpo se adapta no descanso.`
        : 'O corpo se recupera no descanso. Um dia livre já ajuda.';
    case 'RK-5':
      return `Sair de ${tempo(risco.previstoSegundos)} para ${tempo(risco.metaSegundos)} em ${contar(risco.semanas, 'semana')} é mais do que o plano consegue preparar com segurança.`;
    case 'RK-6':
      return `Com essa combinação, ${tipoNaFrase(risco.atividade)} cai na véspera do longão.`;
    case 'RK-7':
      return fraseDaSemanaPuxada(risco, hoje);
  }
}

function fraseDaSemanaPuxada(risco: Extract<Risco, { codigo: 'RK-7' }>, hoje: DataISO): string {
  switch (risco.motivo) {
    case 'puxadosSeguidos': {
      const [primeiro, segundo] = risco.dias;
      const [umDia, outroDia] = [diaEmFrase(primeiro, hoje), diaEmFrase(segundo, hoje)];
      // O primeiro já passou, às vezes no plano anterior: a frase não diz que ele vai mudar (P-76).
      return primeiro < hoje
        ? `${maiuscula(umDia)} já tinha treino puxado, e ${outroDia} fica com outro.`
        : `${maiuscula(lista([umDia, outroDia]))} ficam com treinos puxados seguidos.`;
    }
    case 'pernaNaVespera':
      return `${NOME_DO_TIPO[risco.atividade]} fica na véspera do ${tipoNaFrase(risco.puxado)}.`;
    case 'longaoAcimaDoPasso': {
      const dia = diaEmFrase(risco.data, hoje);
      // Com data, "domingo, 10 jan" pede a vírgula que fecha o aposto.
      return `O longão de ${dia}${dia.includes(',') ? ',' : ''} fica ${distancia(risco.diferencaKm)} maior que qualquer corrida das 4${NBSP}semanas antes dele.`;
    }
  }
}

/** O texto do botão que aplica a alternativa. */
export function botaoDaAlternativa(
  alternativa: Alternativa,
  { codigo }: Pick<Risco, 'codigo'>,
  hoje: DataISO,
): string {
  switch (alternativa.tipo) {
    case 'data':
      return `${distancia(alternativa.distanciaKm)} até ${dataCurta(alternativa.data, hoje)}`;
    case 'distancia':
      return codigo === 'RK-1' && alternativa.data !== null
        ? `${distancia(alternativa.distanciaKm)} até ${dataCurta(alternativa.data, hoje)}`
        : `Mudar para ${distancia(alternativa.distanciaKm)}`;
    case 'corridas':
      return `Correr ${vezes(alternativa.corridas)}`;
    case 'atividade':
      return `Tirar 1 de ${tipoNaFrase(alternativa.atividade)}`;
    case 'meta':
      return `Usar ${tempo(alternativa.metaSegundos)}`;
  }
}

export interface TextoDoRisco {
  readonly titulo: string;
  readonly frase: string;
}

/** Riscos com o mesmo título viram um aviso só, com todas as frases. */
export function juntarRiscos(riscos: readonly Risco[], hoje: DataISO): TextoDoRisco[] {
  const frases = new Map<string, string[]>();
  for (const risco of riscos) {
    const titulo = tituloDoRisco(risco);
    const frase = fraseDoRisco(risco, hoje);
    const doTitulo = frases.get(titulo) ?? [];
    if (!doTitulo.includes(frase)) frases.set(titulo, [...doTitulo, frase]);
  }
  return [...frases].map(([titulo, partes]) => ({ titulo, frase: partes.join(' ') }));
}

/** "Fazer na sexta", quando a mudança pesa e há um dia melhor (RK-7). */
export function botaoDoDiaMelhor(data: DataISO, hoje: DataISO): string {
  return `Fazer ${noDia(data, hoje)}`;
}

/** "Você seguiu com: prazo curto para 21,1 km." Nulo sem risco aceito. */
export function riscosAceitos(riscos: readonly Risco[]): string | null {
  const titulos = [...new Set(riscos.map((risco) => minuscula(tituloDoRisco(risco))))];
  return titulos.length === 0 ? null : `Você seguiu com: ${lista(titulos)}.`;
}
