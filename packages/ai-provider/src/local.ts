// Provedor local e determinístico (ADR 0231): sem rede e sem IA. As contas são do motor, porque
// também servem para replanejar; aqui fica só a montagem da proposta (ADR 0245).
import { detalharSemana, estruturarPlano, type PropostaDePlano } from '@app-corrida/rules-engine';

import type { ProvedorDePlano } from './provedor';

/** RN-30: a semana atual e a próxima. */
const SEMANAS_COM_DETALHE = 2;

export const provedorLocal: ProvedorDePlano = {
  nome: 'local',
  async proporPlano({ respostas }): Promise<PropostaDePlano> {
    const semanas = estruturarPlano(respostas);
    return {
      versao: 1,
      semanas: semanas.map((semana, i) =>
        i < SEMANAS_COM_DETALHE ? detalharSemana(semana, semanas, respostas, 'proposta') : semana,
      ),
    };
  },
};
