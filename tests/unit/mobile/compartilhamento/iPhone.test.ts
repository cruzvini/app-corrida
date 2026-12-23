// A cópia do treino no iPhone: criada no toque, fica cerca de 1 min depois da folha e nunca há duas
// (RN-76, CA-73 e ADR 0254). O disco e a folha do
// sistema são de mentira, com as mesmas chamadas da biblioteca.
import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { AppState, type AppStateStatus } from 'react-native';

import { compartilhamento as doIPhone } from '../../../../apps/mobile/src/compartilhamento/compartilhamento.ios';

const mockDisco = new Map<string, Uint8Array | 'pasta'>();
const mockFalhas = { escrever: false, apagar: false };
const mockCompartilhar = jest.fn<(uri: string, opcoes?: unknown) => Promise<void>>();

jest.mock('expo-sharing', () => ({
  shareAsync: (uri: string, opcoes?: unknown) => mockCompartilhar(uri, opcoes),
}));
jest.mock('expo-file-system', () => {
  class Directory {
    readonly uri: string;
    constructor(...partes: (string | { uri: string })[]) {
      this.uri = partes.map((parte) => (typeof parte === 'string' ? parte : parte.uri)).join('/');
    }
    get exists() {
      return mockDisco.has(this.uri);
    }
    create() {
      mockDisco.set(this.uri, 'pasta');
    }
    delete() {
      if (mockFalhas.apagar) throw new Error('negado');
      for (const uri of mockDisco.keys()) if (uri.startsWith(this.uri)) mockDisco.delete(uri);
    }
  }
  class File extends Directory {
    async write(bytes: Uint8Array) {
      // Assíncrona, como na biblioteca: quem não espera compartilha um arquivo vazio.
      await Promise.resolve();
      if (mockFalhas.escrever) throw new Error('sem espaço');
      if (!mockDisco.has(this.uri.replace(/\/[^/]+$/, ''))) throw new Error('sem pasta');
      mockDisco.set(this.uri, bytes);
    }
  }
  return { Directory, File, Paths: { cache: { uri: 'file:///cache' } } };
});

const PASTA = 'file:///cache/apple-watch';
const ARQUIVO = {
  nomeDoArquivo: 'live-run-leve-2-km.workout',
  bytes: Uint8Array.from([1, 2, 3]),
};

const COPIA = `${PASTA}/${ARQUIVO.nomeDoArquivo}`;
const OUTRO = { nomeDoArquivo: 'live-run-longao-8-km.workout', bytes: Uint8Array.from([4, 5]) };

/** O app vai para o fundo e volta, como o iPhone avisa. */
let ouvintes: ((situacao: AppStateStatus) => void)[] = [];
function irPara(situacao: AppStateStatus): void {
  AppState.currentState = situacao;
  for (const ouvir of [...ouvintes]) ouvir(situacao);
}

afterEach(() => {
  doIPhone!.limpar();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

beforeEach(() => {
  jest.useFakeTimers();
  ouvintes = [];
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, ouvir) => {
    ouvintes.push(ouvir as (typeof ouvintes)[number]);
    return {
      remove: () => {
        ouvintes = ouvintes.filter((outro) => outro !== ouvir);
      },
    } as ReturnType<typeof AppState.addEventListener>;
  });
  mockDisco.clear();
  mockCompartilhar.mockReset();
  mockCompartilhar.mockResolvedValue(undefined);
  mockFalhas.escrever = false;
  mockFalhas.apagar = false;
});

describe('no iPhone', () => {
  test('a folha abre com a cópia já gravada, sem tipo declarado', async () => {
    let naFolha: Uint8Array | 'pasta' | undefined;
    mockCompartilhar.mockImplementation(async (uri) => {
      naFolha = mockDisco.get(uri);
    });
    await doIPhone!.abrirFolha(ARQUIVO);
    expect(mockCompartilhar).toHaveBeenCalledTimes(1);
    // Um tipo viria de um palpite, e a extensão já diz qual é.
    expect(mockCompartilhar.mock.calls[0]).toEqual([COPIA, undefined]);
    expect(naFolha).toEqual(ARQUIVO.bytes);
  });

  test('CA-73: a cópia ainda pode ser lida depois que a folha fecha, e sai em cerca de 1 min', async () => {
    await doIPhone!.abrirFolha(ARQUIVO);
    jest.advanceTimersByTime(59_000);
    expect(mockDisco.get(COPIA)).toEqual(ARQUIVO.bytes);
    jest.advanceTimersByTime(1_000);
    expect(mockDisco.size).toBe(0);
    expect(ouvintes).toHaveLength(0);
  });

  test('CA-73: o prazo do primeiro não apaga a cópia do segundo, com a folha aberta ou fechada', async () => {
    await doIPhone!.abrirFolha(ARQUIVO);
    jest.advanceTimersByTime(50_000);
    let fechar = () => undefined as void;
    mockCompartilhar.mockImplementation(() => new Promise((resolver) => (fechar = resolver)));
    const outra = doIPhone!.abrirFolha(OUTRO);
    await jest.advanceTimersByTimeAsync(0);
    // Só existe a do segundo, desde antes de a folha dele abrir.
    expect([...mockDisco.keys()]).toEqual([PASTA, `${PASTA}/${OUTRO.nomeDoArquivo}`]);
    // O minuto do primeiro passa com a folha do segundo aberta: ela pode ficar aberta o quanto for.
    await jest.advanceTimersByTimeAsync(300_000);
    expect(mockDisco.get(`${PASTA}/${OUTRO.nomeDoArquivo}`)).toEqual(OUTRO.bytes);
    fechar();
    await outra;
    jest.advanceTimersByTime(59_000);
    expect(mockDisco.get(`${PASTA}/${OUTRO.nomeDoArquivo}`)).toEqual(OUTRO.bytes);
    jest.advanceTimersByTime(1_000);
    expect(mockDisco.size).toBe(0);
  });

  test('em segundo plano a conta para, e termina na volta', async () => {
    await doIPhone!.abrirFolha(ARQUIVO);
    jest.advanceTimersByTime(20_000);
    irPara('inactive');
    irPara('background');
    irPara('background');
    // A pessoa ficou dez minutos no app que recebeu o treino.
    jest.advanceTimersByTime(600_000);
    expect(mockDisco.get(COPIA)).toEqual(ARQUIVO.bytes);
    irPara('active');
    jest.advanceTimersByTime(39_000);
    expect(mockDisco.get(COPIA)).toEqual(ARQUIVO.bytes);
    jest.advanceTimersByTime(1_000);
    expect(mockDisco.size).toBe(0);
  });

  test('se a folha fecha porque o outro app abriu, a conta só começa na volta', async () => {
    AppState.currentState = 'background';
    await doIPhone!.abrirFolha(ARQUIVO);
    jest.advanceTimersByTime(600_000);
    expect(mockDisco.get(COPIA)).toEqual(ARQUIVO.bytes);
    irPara('active');
    jest.advanceTimersByTime(60_000);
    expect(mockDisco.size).toBe(0);
  });

  test('o relógio do aparelho que muda no meio não estica o prazo', async () => {
    await doIPhone!.abrirFolha(ARQUIVO);
    jest.setSystemTime(Date.now() - 3_600_000);
    irPara('background');
    irPara('active');
    jest.advanceTimersByTime(60_000);
    expect(mockDisco.size).toBe(0);
  });

  test('"Apagar tudo" cancela a conta e apaga na hora', async () => {
    await doIPhone!.abrirFolha(ARQUIVO);
    expect(doIPhone!.limpar()).toBe(true);
    expect(mockDisco.size).toBe(0);
    expect([jest.getTimerCount(), ouvintes.length]).toEqual([0, 0]);
  });

  test('apagada com a folha aberta, a volta dela não deixa conta nenhuma', async () => {
    mockCompartilhar.mockImplementation(async () => void doIPhone!.limpar());
    await doIPhone!.abrirFolha(ARQUIVO);
    expect(mockDisco.size).toBe(0);
    expect([jest.getTimerCount(), ouvintes.length]).toEqual([0, 0]);
  });

  test('apagada antes de a folha abrir, a folha não abre', async () => {
    const abrindo = doIPhone!.abrirFolha(ARQUIVO);
    doIPhone!.limpar();
    await expect(abrindo).rejects.toThrow('sem pasta');
    expect(mockDisco.size).toBe(0);
    // Mesmo se a cópia não tiver saído, quem pediu para apagar não vê a folha.
    const presa = doIPhone!.abrirFolha(ARQUIVO);
    mockFalhas.apagar = true;
    expect(doIPhone!.limpar()).toBe(false);
    await expect(presa).rejects.toThrow('Apagada');
    expect(mockCompartilhar).not.toHaveBeenCalled();
    mockFalhas.apagar = false;
  });

  test('a conta que não consegue apagar é muda; a próxima limpeza tenta de novo', async () => {
    const registros = (['log', 'warn', 'error'] as const).map((nome) => jest.spyOn(console, nome));
    await doIPhone!.abrirFolha(ARQUIVO);
    mockFalhas.apagar = true;
    jest.advanceTimersByTime(60_000);
    expect(mockDisco.has(COPIA)).toBe(true);
    for (const registro of registros) expect(registro).not.toHaveBeenCalled();
    // Nunca há dois treinos guardados: enquanto o primeiro não sai, o segundo não entra.
    await expect(doIPhone!.abrirFolha(OUTRO)).rejects.toThrow('continua no aparelho');
    expect([...mockDisco.keys()]).toEqual([PASTA, COPIA]);
    mockFalhas.apagar = false;
    expect(doIPhone!.limpar()).toBe(true);
    expect(mockDisco.size).toBe(0);
  });

  test('se a folha não abre, a cópia some do mesmo jeito, e o erro chega a quem pediu', async () => {
    mockCompartilhar.mockRejectedValue(new Error('sem tela'));
    await expect(doIPhone!.abrirFolha(ARQUIVO)).rejects.toThrow('sem tela');
    expect(mockDisco.size).toBe(0);
  });

  test('se não dá para gravar, a folha não abre e nada fica', async () => {
    mockFalhas.escrever = true;
    await expect(doIPhone!.abrirFolha(ARQUIVO)).rejects.toThrow('sem espaço');
    expect(mockCompartilhar).not.toHaveBeenCalled();
    expect(mockDisco.size).toBe(0);
  });

  test('limpar tira o que sobrou de uma vez em que o app fechou, e diz quando não conseguiu', () => {
    expect(doIPhone!.limpar()).toBe(true);
    mockDisco.set(PASTA, 'pasta');
    mockDisco.set(`${PASTA}/velho.workout`, ARQUIVO.bytes);
    mockDisco.set('file:///cache/de-outro', ARQUIVO.bytes);
    mockFalhas.apagar = true;
    expect(doIPhone!.limpar()).toBe(false);
    mockFalhas.apagar = false;
    expect(doIPhone!.limpar()).toBe(true);
    expect([...mockDisco.keys()]).toEqual(['file:///cache/de-outro']);
  });
});

test('RN-75: no Android e na web, não existe, e as bibliotecas nem são carregadas', () => {
  // O Jest resolve como o iPhone: aqui o arquivo dos outros sistemas é pedido pelo nome inteiro.
  jest.isolateModules(() => {
    const carregou = jest.fn();
    jest.doMock('expo-sharing', carregou);
    jest.doMock('expo-file-system', carregou);
    const { compartilhamento } = jest.requireActual<
      typeof import('../../../../apps/mobile/src/compartilhamento/compartilhamento')
    >('../../../../apps/mobile/src/compartilhamento/compartilhamento.ts');
    expect(compartilhamento).toBeNull();
    expect(carregou).not.toHaveBeenCalled();
  });
});
