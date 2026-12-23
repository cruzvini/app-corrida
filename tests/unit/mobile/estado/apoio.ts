// Para testar o estado com o motor de verdade: relógio que o teste adianta, repositório na memória
// que pode falhar e os planos de referência de 1-produto.md. Nenhum dado é de uma pessoa real.
import { gerarPlano, provedorLocal } from '@app-corrida/ai-provider';
import * as motor from '@app-corrida/rules-engine';
import type { Contexto, Estado, RespostasParciais, Treino } from '@app-corrida/rules-engine';

import type { Compartilhamento } from '../../../../apps/mobile/src/compartilhamento';
import type { Repositorio } from '../../../../apps/mobile/src/dados';
import { criarLoja, type Dependencias } from '../../../../apps/mobile/src/estado/loja';

export const NB = '\u00A0';
/** Compara textos sem se importar com o espaço inseparável. */
export const comum = (texto: string | null | undefined) => (texto ?? '').replaceAll(NB, ' ');

export function relogioParado(dataEHora: string) {
  let agora = new Date(dataEHora);
  return {
    agora: () => agora,
    irPara: (outra: string) => {
      agora = new Date(outra);
    },
  };
}

export function repositorioNaMemoria(inicial: Estado | null = null) {
  let texto = inicial && JSON.stringify(inicial);
  const controle = {
    falharAoGravar: false,
    falharAoLer: false,
    falharAoApagar: false,
    gravacoes: 0,
  };
  const repositorio: Repositorio = {
    ler: async () => {
      if (controle.falharAoLer) return { ok: false, erro: 'leitura' };
      return texto === null ? { ok: true, valor: null } : motor.lerEstado(texto);
    },
    gravar: async (estado) => {
      if (controle.falharAoGravar) return { ok: false, erro: 'gravacao' };
      controle.gravacoes++;
      texto = JSON.stringify(estado);
      return { ok: true, valor: null };
    },
    apagar: async () => {
      if (controle.falharAoApagar) return { ok: false, erro: 'gravacao' };
      texto = null;
      return { ok: true, valor: null };
    },
  };
  return {
    ...repositorio,
    controle,
    guardado: (): Estado | null => (texto === null ? null : JSON.parse(texto)),
  };
}

/**
 * A folha de compartilhar do iPhone: fica aberta até o teste a fechar. Compartilhar e cancelar chegam
 * iguais ao app, como no aparelho.
 */
export function folhaDeCompartilhar() {
  let fechar: () => void = () => undefined;
  const controle = {
    falhar: false,
    falharAoLimpar: false,
    limpezas: 0,
    abertas: [] as Parameters<Compartilhamento['abrirFolha']>[0][],
  };
  const compartilhamento: Compartilhamento = {
    novoIdentificador: () => '11111111-1111-4111-8111-111111111111',
    abrirFolha: async (arquivo) => {
      if (controle.falhar) throw new Error('sem espaço');
      controle.abertas.push(arquivo);
      await new Promise<void>((resolver) => {
        fechar = resolver;
      });
    },
    limpar: () => {
      controle.limpezas++;
      return !controle.falharAoLimpar;
    },
  };
  return { ...compartilhamento, controle, fechar: () => fechar() };
}

/** Deixa as gravações em curso terminarem. */
export async function respirar(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export function montarLoja(
  dataEHora: string,
  { inicial = null, ...outras }: { inicial?: Estado | null } & Partial<Dependencias> = {},
) {
  const relogio = relogioParado(dataEHora);
  const repositorio = repositorioNaMemoria(inicial);
  const loja = criarLoja({
    motor,
    gerarPlano: (respostas, contexto) => gerarPlano(provedorLocal, respostas, contexto),
    repositorio,
    relogio,
    compartilhamento: null,
    ...outras,
  });
  return { loja, relogio, repositorio, acoes: loja.acoes, retrato: loja.retrato };
}

/** Plano A de 1-produto.md: não praticante, 3 corridas, 5 km sem data, de segunda, 04/01/2027. */
export const PLANO_A: RespostasParciais = {
  objetivo: 'completar',
  distanciaKm: 5,
  nivel: 'naoPraticante',
  idade: 34,
  corridasPorSemana: 3,
  atividades: {},
  inicio: '2027-01-04',
};

/** Plano B: intermediário, 4 corridas, 10 km até 14/03/2027 com 5 km em 28:00, de quarta, 06/01. */
export const PLANO_B: RespostasParciais = {
  objetivo: 'melhorarTempo',
  distanciaKm: 10,
  nivel: 'intermediario',
  corridaMaisLongaKm: 8,
  idade: 34,
  corridasPorSemana: 4,
  atividades: { superiores: 2, inferiores: 1 },
  inicio: '2027-01-06',
  dataDoObjetivo: '2027-03-14',
  tempoRecente: { distanciaKm: 5, segundos: 1680 },
};

/** As mesmas respostas, sem os campos que o caso não usa. */
export function sem(
  respostas: RespostasParciais,
  ...campos: (keyof RespostasParciais)[]
): RespostasParciais {
  return Object.fromEntries(
    Object.entries(respostas).filter(([campo]) => !(campos as string[]).includes(campo)),
  );
}

export const contexto = (hoje: string): Contexto => ({ hoje, agora: `${hoje}T07:42:00-03:00` });

/** Um estado com o plano já ativo em `hoje`. */
export async function comPlano(respostas: RespostasParciais, hoje: string): Promise<Estado> {
  const completas = motor.completarRespostas(respostas, hoje);
  if (!completas.ok) throw new Error(JSON.stringify(completas.erro));
  const plano = await gerarPlano(provedorLocal, completas.valor, contexto(hoje));
  if (!plano.ok) throw new Error(plano.erro);
  const estado = motor.iniciarPlano(motor.estadoInicial(), plano.valor);
  return motor.abrirODia(estado, contexto(hoje));
}

export const treinosDe = (estado: Estado): Treino[] =>
  (estado.plano?.semanas ?? []).flatMap(({ treinos }) => treinos ?? []);

/** A corrida do dia. */
export function corridaDe(estado: Estado, data: string): Treino {
  const achada = motor.treinosDoDia(estado, data).find(({ blocos }) => blocos.length > 0);
  if (!achada) throw new Error(`Sem corrida em ${data}.`);
  return achada;
}

/** Abre cada dia de `de` até `ate` e marca o que `feito` aceitar. */
export function viver(
  estado: Estado,
  de: string,
  ate: string,
  feito: (treino: Treino) => boolean = () => true,
): Estado {
  return motor.diasDe(de, ate).reduce((antes, dia) => {
    const aberto = motor.abrirODia(antes, contexto(dia));
    return motor.treinosDoDia(aberto, dia).reduce((atual, treino) => {
      const marcado = feito(treino) ? motor.marcarFeito(atual, treino.id, contexto(dia)) : null;
      return marcado?.ok ? marcado.valor : atual;
    }, aberto);
  }, estado);
}
