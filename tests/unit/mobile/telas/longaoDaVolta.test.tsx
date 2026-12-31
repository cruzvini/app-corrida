// O que o app diz quando uma leve da volta conta sem o teto: nunca que a pessoa correu o que não correu
// (RN-122, UX-101 a UX-109). O motor está em tests/unit/rules-engine/longaoDaVolta.test.ts.
import * as motor from '@app-corrida/rules-engine';
import type { Estado, RespostasParciais } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { comPlano, comum, contexto, viver } from '../estado/apoio';
import { abrirApp, escrever, existe, screen, textoDe, tocar } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const as7 = (dia: string) => `${dia}T07:42:00`;
const certo = <T,>(resultado: motor.Resultado<T, unknown>): T => {
  if (!resultado.ok) throw new Error(String(resultado.erro));
  return resultado.valor;
};
const aplicar = (estado: Estado, pedido: motor.Pedido, hoje: string): Estado =>
  certo(motor.aplicar(estado, certo(motor.prever(estado, pedido, contexto(hoje))), contexto(hoje)));

const AVANCADO: RespostasParciais = {
  ...{ objetivo: 'completar', distanciaKm: 42.2, nivel: 'avancado', corridaMaisLongaKm: 18 },
  ...{ idade: 34, corridasPorSemana: 5, atividades: {}, inicio: '2027-01-04' },
};

/** Tudo feito até o objetivo e, no dia seguinte, o plano novo com a data sugerida. */
async function depoisDe(dataDoObjetivo: string): Promise<Estado> {
  const seguinte = motor.somarDias(dataDoObjetivo, 1);
  const feito = viver(
    await comPlano({ ...AVANCADO, dataDoObjetivo }, '2027-01-04'),
    '2027-01-04',
    dataDoObjetivo,
  );
  const respostas = motor.mudarRespostas(motor.respostasParaMudar(feito, seguinte)!, {
    inicio: seguinte,
  });
  const { plano } = await comPlano(respostas, seguinte);
  return motor.abrirODia(motor.iniciarPlano(feito, plano!), contexto(seguinte));
}

const DOMINGO = '2027-07-11';
const SEGUNDA = '2027-07-12';
const QUINTA = '2027-04-29';
/** Domingo do primeiro longão da volta, com as leves feitas (CA-162). */
let noDomingo: Estado;
/** Quinta da primeira semana da volta, com a maior corrida real de 5 km (CA-165). */
let naQuinta: Estado;
beforeAll(async () => {
  noDomingo = viver(await depoisDe('2027-06-13'), '2027-06-14', '2027-07-10');
  naQuinta = viver(await depoisDe('2027-03-31'), '2027-04-01', '2027-04-28');
});
const longaoDoDomingo = () =>
  motor.treinosDoDia(noDomingo, DOMINGO).find(({ tipo }) => tipo === 'longao')!.id;

const NENHUM = 'Você não marcou nenhum longão desse tamanho nas últimas 4 semanas';

describe('aviso e registro de longão menor', () => {
  test('UX-101 e CA-166: com dois longões, no Hoje e no registro', async () => {
    const adiou = aplicar(
      noDomingo,
      { tipo: 'mover', treinoId: longaoDoDomingo(), para: SEGUNDA },
      DOMINGO,
    );
    await abrirApp(as7(SEGUNDA), { inicial: adiou });
    const aviso = textoDe('aviso-da-semana');
    expect(aviso).toContain('Os longões de hoje e domingo ficaram menores');
    expect(aviso).toContain(
      `O de hoje passou de 18 para 12 km, e o de domingo, de 19,5 para 12 km. ${NENHUM}, então eles voltam por distâncias menores. Com isso, o prazo até 3 out ficou curto.`,
    );
    expect(aviso).not.toMatch(/maior corrida|\b(5|11) km|lesão/);
    await tocar('aba-plano');
    await tocar('mudancas-no-plano');
    const registro = textoDe('tela-mudancas');
    expect(registro).toContain(`${NENHUM}, então eles voltam por distâncias menores.`);
    expect(registro).not.toMatch(/maior corrida|corrida .* foi de/);
  });

  test('UX-101 e UX-105: com um, e o risco só depois de desfazer', async () => {
    const tirou = aplicar(
      noDomingo,
      { tipo: 'tirar', treinoId: longaoDoDomingo(), encaixar: false },
      DOMINGO,
    );
    await abrirApp(as7(SEGUNDA), { inicial: tirou });
    const aviso = textoDe('aviso-da-semana');
    expect(aviso).toContain('O longão de domingo ficou menor');
    expect(aviso).toContain(
      `Passou de 19,5 para 12 km. ${NENHUM}, então ele volta por uma distância menor.`,
    );
    // UX-105: dentro do limite não há aviso de salto; desfazendo o ajuste, há.
    await tocar('aba-plano');
    expect(textoDe('tela-plano')).not.toContain('semana puxada');
    await tocar('mudancas-no-plano');
    await tocar('desfazer');
    await tocar('dialogo-confirmar');
    await tocar('voltar');
    expect(textoDe('tela-plano')).toMatch(/Você seguiu com: .*semana puxada/);
  });

  test('UX-105: ao passar o longão para segunda, a diferença é sobre os 5 km de verdade', async () => {
    await abrirApp(as7(DOMINGO), { inicial: noDomingo });
    await tocar('mudar');
    await tocar('opcao-outroDia');
    await tocar(`para-${SEGUNDA}`);
    expect(textoDe('risco-da-previa')).toMatch(
      /O longão de .* fica 13 km maior que qualquer corrida das 4 semanas antes dele\./,
    );
  });
});

describe('"Mudar o plano" (CA-165)', () => {
  const LINHA = 'Avançado, plano a partir de 11 km, 34 anos';
  const NOTA =
    'Sem contar o último objetivo, a maior que você marcou nas últimas 4 semanas foi de 5 km. As leves ficam menores depois dele, e o plano parte de 11 km, sem essa redução. Para partir de menos, corrija.';
  const ANTES_DA_REGRA = ', a partir do que você já corre.';

  async function abrirAEdicao(inicial = naQuinta, hoje = QUINTA) {
    const app = await abrirApp(as7(hoje), { inicial });
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    return app;
  }

  test('UX-103, UX-108 e UX-109: com o número preenchido, nenhuma tela diz que ela correu 11', async () => {
    await abrirAEdicao();
    const telas = [textoDe('resposta-corrida')];
    expect(telas[0]).toContain(LINHA);
    expect(telas[0]).toContain(NOTA);
    await tocar('resposta-corrida');
    telas.push(textoDe('passo-corrida'));
    expect(telas[1]).toContain(NOTA);
    await escrever('idade', '35');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    telas.push(previa);
    expect(previa).toContain('mas você não volta do zero: o primeiro longão é de 11 km. O que');
    const mudou = screen.getByTestId('previa-Sua corrida hoje');
    expect(textoDe('previa-Sua corrida hoje')).toContain(LINHA);
    expect(textoDe('previa-Sua corrida hoje')).toContain(LINHA.replace('34', '35'));
    const falada = comum(mudou.props['accessibilityLabel'] as string);
    expect(falada).toMatch(/Depois: .*plano a partir de 11 .*Antes: .*plano a partir de 11 /);
    await tocar('confirmar');
    telas.push(textoDe('tela-hoje'));
    for (const tela of telas) {
      expect(tela).not.toContain('corrida mais longa de 11');
      expect(tela).not.toContain('a partir do que você já corre');
    }
  });

  test('UX-103, UX-108 e UX-109: trocando 11 por 5, voltam os textos de antes', async () => {
    await abrirAEdicao();
    await tocar('resposta-corrida');
    await escrever('corrida-mais-longa', '5');
    expect(textoDe('passo-corrida')).toContain('É a base do plano. Se não correu, coloque 0.');
    expect(textoDe('passo-corrida')).not.toContain(NOTA);
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain(`o primeiro longão é de 5 km${ANTES_DA_REGRA}`);
    const linha = textoDe('previa-Sua corrida hoje');
    expect(linha).toContain('corrida mais longa de 5 km');
    expect(linha).toContain('plano a partir de 11 km');
    await tocar('mudar-outra-coisa');
    expect(textoDe('resposta-corrida')).toContain('corrida mais longa de 5 km');
    expect(textoDe('resposta-corrida')).toContain(
      'É a maior que você marcou nas últimas 4 semanas',
    );
  });

  test('UX-104: com 15 dias sem correr, a nota explica por que parte de mais que a marcada', async () => {
    const hoje = '2027-05-13';
    await abrirAEdicao(
      viver(naQuinta, QUINTA, hoje, () => false),
      hoje,
    );
    const linha = textoDe('resposta-corrida');
    expect(linha).toContain('plano a partir de 7,5 km');
    expect(linha).toContain(
      'foi de 5 km. As leves ficam menores depois dele. O plano parte de 7,5 km: não conta essa redução, mas desconta os 15 dias sem correr. Se correu nesse tempo ou quer partir de menos, corrija.',
    );
  });

  test('UX-108: fora da volta, a frase do recomeço é a de antes', async () => {
    const hoje = '2027-03-01';
    const estado = viver(await comPlano(AVANCADO, '2027-01-04'), '2027-01-04', '2027-02-28');
    await abrirAEdicao(estado, hoje);
    expect(textoDe('resposta-corrida')).toContain('corrida mais longa de');
    await tocar('resposta-semana');
    await tocar('corridas-4');
    await tocar('seguir');
    expect(textoDe('tela-o-que-muda')).toContain(ANTES_DA_REGRA);
    expect(existe('previa-Sua corrida hoje')).toBe(false);
  });
});
