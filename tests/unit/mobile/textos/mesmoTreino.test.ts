// O mesmo treino em cinco lugares: as linhas do Hoje, as do detalhe, as raias, a linha solta e o
// `.workout`. O oráculo é o que a pessoa lê: cada texto é lido de volta e vira a lista de trechos que
// ela correria, e o desenho e o arquivo precisam contar a mesma história (CA-51, CA-60 e DS-10).
import type { Estado, Plano, Respostas, Treino } from '@app-corrida/rules-engine';
import {
  completarRespostas,
  estadoInicial,
  exportarTreino,
  iniciarPlano,
  prepararParaORelogio,
} from '@app-corrida/rules-engine';
import { describe, expect, it } from '@jest/globals';

import { desenharLinha } from '../../../../apps/mobile/src/componentes/linha/geometria';
import {
  alturaNaRaia,
  desenharRaias,
} from '../../../../apps/mobile/src/componentes/linha/geometriaDasRaias';
import { trechosDoTreino } from '../../../../apps/mobile/src/estado/telas/desenho';
import { textoDoRelogio } from '../../../../apps/mobile/src/textos/relogio';
import { linhasNoDetalhe, linhasNoHoje } from '../../../../apps/mobile/src/textos/treinos';
import { comDetalhe, em, planoDe, sorteio } from '../../rules-engine/apoio';
import { ehCorrida, sortearRespostas } from '../../rules-engine/invariantes';
import { lerWorkout, type PassoLido } from '../../rules-engine/leitorDeWorkout';
import { comum } from '../estado/apoio';

/** Um trecho como a pessoa o corre. A medida é em metros ou em segundos. */
interface Lido {
  readonly quanto: number;
  /** "Leve", "Forte", "Trote", "Caminhada", "Bem leve". */
  readonly esforco: string;
  readonly zona: string | null;
  readonly pace: string | null;
}

const ZONA_DO_NOME: Record<string, string> = {
  'Bem leve': '1 ou 2',
  Leve: '2',
  Moderado: '3',
  Forte: '4',
  'Muito forte': '5',
  Caminhada: '1',
};
const NOME_DO_SENTIR: Record<string, string> = {
  'dá para cantar': 'Bem leve',
  'dá para conversar': 'Leve',
  'frases curtas': 'Moderado',
  'só palavras soltas': 'Forte',
  'sem conversa': 'Muito forte',
};

/** "1,5 km" e "800 m" em metros; "5 min" e "1 min 30" em segundos. */
function medida(texto: string): number {
  const achado = /^(\d+(?:,\d+)?) (km|m|min)(?: (\d+))?$/.exec(texto);
  if (!achado) throw new Error(`medida "${texto}"`);
  const valor = Number(achado[1]!.replace(',', '.'));
  if (achado[2] === 'min') return valor * 60 + Number(achado[3] ?? 0);
  return Math.round(achado[2] === 'km' ? valor * 1000 : valor);
}

const zonaNo = (texto: string) => /zona (\d(?: ou \d)?)/i.exec(texto)?.[1] ?? null;

/** O detalhe, de cima para baixo, com as repetições abertas. */
function lerODetalhe(treino: Treino): Lido[] {
  const linhas = linhasNoDetalhe(treino).map(({ nome, apoio, pace }) => ({
    nome: comum(nome),
    apoio: comum(apoio),
    pace: pace ?? null,
  }));
  const lidos: Lido[] = [];
  for (let i = 0; i < linhas.length; i++) {
    const { nome, apoio, pace } = linhas[i]!;
    const sentir = Object.keys(NOME_DO_SENTIR).find((s) => apoio.toLowerCase().includes(s));
    const esforco = sentir ? NOME_DO_SENTIR[sentir]! : 'Caminhada';
    const dela = { esforco, zona: zonaNo(apoio), pace };
    const alternado = /^Corra (.+), caminhe (.+), (\d+) vez(?:es)?$/.exec(nome);
    const repetido = /^(\d+) × (.+)$/.exec(nome);
    if (alternado) {
      const daCaminhada = zonaNo(apoio.split('Caminhando:')[1]!);
      for (let v = 0; v < Number(alternado[3]); v++) {
        lidos.push({ ...dela, quanto: medida(alternado[1]!) });
        lidos.push({
          quanto: medida(alternado[2]!),
          esforco: 'Caminhada',
          zona: daCaminhada,
          pace: null,
        });
      }
    } else if (repetido) {
      const trote = /^Trote de (.+) entre elas$/.exec(linhas[i + 1]?.nome ?? '');
      const vezes = Number(repetido[1]);
      if (vezes > 1 !== Boolean(trote)) throw new Error(`${nome} e o trote`);
      for (let v = 0; v < vezes; v++) {
        lidos.push({ ...dela, quanto: medida(repetido[2]!) });
        if (trote && v < vezes - 1) {
          const { apoio: doTrote, pace: seu } = linhas[i + 1]!;
          expect(doTrote).toBe('Bem leve, dá para cantar');
          lidos.push({ quanto: medida(trote[1]!), esforco: 'Trote', zona: null, pace: seu });
        }
      }
      if (trote) i++;
    } else if (/^Ritmo/.test(nome)) {
      lidos.push({ ...dela, quanto: Math.round(treino.distanciaKm! * 1000) });
    } else {
      const comMedida =
        /^(?:Aquecimento|Desaquecimento|Leve|Moderado|Forte|Caminhada|Corrida) (.+)$/;
      lidos.push({ ...dela, quanto: medida(comMedida.exec(nome)![1]!) });
    }
  }
  return lidos;
}

/** O Hoje, com o que ele mostra: sem o pace do trote nem a zona das pontas. */
function lerOHoje(treino: Treino): Lido[] {
  return linhasNoHoje(treino).flatMap(({ nome, valor, tipoDoValor, zona, apoio }) => {
    const [linha, embaixo] = [comum(nome), comum(apoio)];
    const alternado = /^Corra (.+), caminhe (.+), (\d+) vez(?:es)?$/.exec(linha);
    if (alternado) {
      expect(embaixo).toBe('Correndo: leve, dá para conversar, zona 2');
      const par: Lido[] = [
        { quanto: medida(alternado[1]!), esforco: 'Leve', zona: '2', pace: null },
        { quanto: medida(alternado[2]!), esforco: 'Caminhada', zona: null, pace: null },
      ];
      return Array.from({ length: Number(alternado[3]) }, () => par).flat();
    }
    const dela = {
      zona: zona ? zonaNo(comum(zona)) : null,
      pace: tipoDoValor === 'pace' ? valor! : null,
    };
    const repetido = /^(\d+) × (.+)$/.exec(linha);
    if (repetido) {
      const [, esforco, trote] = /^(.+?)(?:, com trote de (.+) entre elas)?$/.exec(embaixo)!;
      const vezes = Number(repetido[1]);
      return Array.from({ length: vezes }, (_, v): Lido[] => [
        { ...dela, quanto: medida(repetido[2]!), esforco: esforco! },
        ...(v < vezes - 1
          ? [{ quanto: medida(trote!), esforco: 'Trote', zona: null, pace: null }]
          : []),
      ]).flat();
    }
    const [, papel, quanto] =
      /^(Aquecimento|Desaquecimento|Leve|Moderado|Forte|Caminhada|Corrida) (.+)$/.exec(linha)!;
    const daPonta = /quecimento$/.test(papel!);
    const esforco = daPonta ? valor! : papel === 'Corrida' ? 'Leve' : papel!;
    return [{ ...dela, quanto: medida(quanto!), esforco }];
  });
}

const paceDoAlerta = (alerta: string) => /^\d+:\d\d a \d+:\d\d$/.exec(alerta)?.[0] ?? null;

/** O que a RN-72 manda para o passo, a partir do que está escrito na tela. */
function alertaEsperado({ tipo }: Treino, { esforco, pace, zona }: Lido): string | null {
  if (tipo === 'corridaECaminhada' || esforco === 'Bem leve' || esforco === 'Trote') return null;
  if (tipo === 'objetivo' || (tipo === 'ritmoDoObjetivo' && esforco !== 'Leve')) {
    if (pace === null) return null;
    const unico = /^(\d+):(\d\d)\/km$/.exec(pace);
    if (!unico) return pace.replace('/km', '');
    const segundos = Number(unico[1]) * 60 + Number(unico[2]);
    const escrito = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    return `${escrito(segundos - 10)} a ${escrito(segundos + 10)}`;
  }
  if (esforco === 'Leve' || esforco === 'Moderado') return `Z${zona}`;
  if (pace) return pace.replace('/km', '');
  return esforco === 'Forte' ? 'Z4' : null;
}

const numeros = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
/** Quantas vezes o caminho chega a esta altura, vindo de outra. */
function patamares(caminho: string, altura: number): number {
  let [vezes, dentro] = [0, false];
  numeros(caminho).forEach((y, i) => {
    if (i % 2 === 0) return;
    const nela = Math.abs(y - altura) < 0.35;
    if (nela && !dentro) vezes++;
    dentro = nela;
  });
  return vezes;
}

function diferencas(estado: Estado, treino: Treino, hoje: string): string[] {
  const erros: string[] = [];
  const conferir = (oque: string, obtido: unknown, esperado: unknown) => {
    const [a, b] = [JSON.stringify(obtido), JSON.stringify(esperado)];
    if (a !== b) erros.push(`${treino.tipo} ${treino.distanciaKm}: ${oque} ${a} em vez de ${b}`);
  };
  const lidos = lerODetalhe(treino);
  const porTempo = treino.tipo === 'corridaECaminhada';
  conferir(
    'soma do que se lê',
    lidos.reduce((soma, { quanto }) => soma + quanto, 0),
    porTempo ? treino.duracaoMin! * 60 : Math.round(treino.distanciaKm! * 1000),
  );
  for (const { esforco, zona, pace } of lidos) {
    conferir('zona do esforço', zona, esforco === 'Trote' ? null : ZONA_DO_NOME[esforco]);
    if (porTempo) conferir('pace', pace, null);
  }

  if (treino.tipo !== 'objetivo') {
    const noHoje = lerOHoje(treino);
    conferir(
      'Hoje',
      noHoje.map(({ quanto, esforco }) => [quanto, esforco]),
      lidos.map(({ quanto, esforco }) => [quanto, esforco]),
    );
    noHoje.forEach(({ zona, pace, esforco }, i) => {
      if (['Bem leve', 'Trote', 'Caminhada'].includes(esforco)) return;
      conferir('zona no Hoje', zona, lidos[i]?.zona);
      conferir('pace no Hoje', pace, lidos[i]?.pace);
    });
  }

  // O desenho.
  const trechos = trechosDoTreino(treino);
  conferir(
    'trechos',
    trechos.map(({ tamanho }) => Math.round(tamanho * (porTempo ? 60 : 1000))),
    lidos.map(({ quanto }) => quanto),
  );
  const { grossos, finos, traco } = desenharRaias(trechos, { inicio: 126, fim: 353 });
  conferir('trotes desenhados', finos.length, lidos.filter((l) => l.esforco === 'Trote').length);
  const altura = ({ zona }: Lido) => alturaNaRaia(zona === '1 ou 2' ? 1.5 : Number(zona));
  const semTrote = lidos.filter(({ esforco }) => esforco !== 'Trote');
  for (const y of new Set(semTrote.map(altura))) {
    // Trechos seguidos na mesma raia são um patamar só; o trote separa.
    const esperados = lidos.filter(
      (lido, i) =>
        lido.esforco !== 'Trote' &&
        altura(lido) === y &&
        (i === 0 || lidos[i - 1]!.esforco === 'Trote' || altura(lidos[i - 1]!) !== y),
    ).length;
    const obtidos = grossos.reduce((soma, d) => soma + patamares(d, y), 0);
    conferir(`patamares em ${y}`, obtidos, esperados);
  }
  if (traco < 4 || traco > 8) erros.push(`traço ${traco}`);
  // A linha solta do Hoje: um pico por repetição.
  const repeticoes = trechos.filter(
    ({ papel, esforco }) => papel === 'repeticao' && esforco !== 'caminhada',
  );
  if (repeticoes.length > 0) {
    const { contorno } = desenharLinha(trechos, 375, 76);
    conferir('picos no Hoje', patamares(contorno, 5), repeticoes.length);
  }

  // O arquivo.
  const uuid = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
  const arquivo = exportarTreino(estado, treino.id, em(hoje), uuid);
  const relogio = prepararParaORelogio(estado, treino.id, em(hoje));
  if (!arquivo.ok || !relogio.ok) return [...erros, 'não exportou'];
  const { passos, nome } = lerWorkout(arquivo.valor.bytes);
  const quanto = ({ km, min }: PassoLido) => (km === null ? min! * 60 : Math.round(km * 1000));
  conferir(
    'passos',
    passos.map(quanto),
    lidos.map((lido) => lido.quanto),
  );
  conferir(
    'alertas',
    passos.map(({ alertas }) => alertas),
    lidos.map((lido) => {
      const alerta = alertaEsperado(treino, lido);
      return alerta ? [alerta] : [];
    }),
  );
  conferir(
    'recuperações',
    passos.map(({ papel }) => papel === 'recuperacao'),
    lidos.map(
      ({ esforco }, i) =>
        esforco === 'Trote' || (esforco === 'Caminhada' && i > 0 && i < lidos.length - 1),
    ),
  );
  // O texto acima do botão diz o alerta que está na cópia (UX-25).
  const todos = passos.flatMap(({ alertas }) => alertas);
  const daMeta = linhasNoDetalhe(treino).some(({ nome: linha }) => linha.includes('meta'));
  if (daMeta) conferir('fala em meta', estado.plano!.respostas.metaSegundos !== null, true);
  const temPace = todos.some(paceDoAlerta);
  const temZona = todos.some((alerta) => alerta.startsWith('Z'));
  const dito = textoDoRelogio(treino, relogio.valor.alertas, false).texto;
  const esperado = temZona ? (temPace ? 'zona e de pace' : 'zona') : temPace ? 'pace' : null;
  conferir('alerta dito', /alerta de (.+?) e não muda/.exec(dito)?.[1] ?? null, esperado);
  if (/\d:\d\d|\d{4}|meta|anos/i.test(nome)) erros.push(`nome ${nome}`);
  if (!/^live-run-[a-z0-9-]+[a-z0-9]\.workout$/.test(arquivo.valor.nomeDoArquivo)) {
    erros.push(`arquivo ${arquivo.valor.nomeDoArquivo}`);
  }
  return erros;
}

/** O plano inteiro com treinos, como se cada semana já tivesse chegado. */
function inteiro(plano: Plano): Estado {
  return iniciarPlano(estadoInicial(), { ...plano, semanas: comDetalhe(plano) });
}

const PLANOS = Number(process.env.PLANOS ?? 150);
const SEMENTE = Number(process.env.SEMENTE ?? 2002);

/** P-241: a faixa cortada em 2:30 ou 15:00 vira um pace só, que o app confunde com o da meta. */
const cortadoNoLimite = ({ blocos }: Treino, { metaSegundos, distanciaKm }: Respostas) =>
  blocos.some(
    ({ pace }) =>
      pace !== null &&
      pace.rapido === pace.lento &&
      (metaSegundos === null || pace.rapido !== Math.round(metaSegundos / distanciaKm!)),
  );

describe('o mesmo treino no texto, no desenho e no relógio', () => {
  // Varredura maior, fora da CI: PLANOS=1500 SEMENTE=7 npx jest tests/unit/mobile/textos/mesmoTreino
  it('conta a mesma história em planos sorteados, com os oito tipos de corrida', () => {
    const s = sorteio(SEMENTE);
    const tipos = new Set<string>();
    const erros = new Set<string>();
    for (let i = 0; i < PLANOS; i++) {
      const parciais = sortearRespostas(s, '2027-01-06');
      const completas = completarRespostas(parciais, parciais.inicio!);
      if (!completas.ok) continue;
      const estado = inteiro(planoDe(completas.valor));
      for (const treino of estado.plano!.semanas.flatMap(({ treinos }) => treinos ?? [])) {
        if (!ehCorrida(treino) || cortadoNoLimite(treino, completas.valor)) continue;
        tipos.add(treino.tipo);
        diferencas(estado, treino, parciais.inicio!).forEach((erro) => erros.add(erro));
      }
    }
    expect([...erros].slice(0, 10)).toEqual([]);
    expect(tipos.size).toBe(8);
  }, 600_000);
});
