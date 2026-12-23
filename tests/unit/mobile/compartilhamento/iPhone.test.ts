// A cópia do treino no iPhone: criada no toque, apagada em todos os finais (RN-76). O disco e a folha do
// sistema são de mentira, com as mesmas chamadas da biblioteca.
import { beforeEach, describe, expect, jest, test } from '@jest/globals';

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

beforeEach(() => {
  mockDisco.clear();
  mockCompartilhar.mockReset();
  mockCompartilhar.mockResolvedValue(undefined);
  mockFalhas.escrever = false;
  mockFalhas.apagar = false;
});

describe('no iPhone', () => {
  test('a folha abre com a cópia já gravada, e a cópia some quando ela fecha', async () => {
    let naFolha: Uint8Array | 'pasta' | undefined;
    mockCompartilhar.mockImplementation(async (uri) => {
      naFolha = mockDisco.get(uri);
    });
    await doIPhone!.abrirFolha(ARQUIVO);
    expect(mockCompartilhar).toHaveBeenCalledTimes(1);
    expect(mockCompartilhar.mock.calls[0]).toEqual([
      `${PASTA}/live-run-leve-2-km.workout`,
      // Sem tipo declarado: ele viria de um palpite, e a extensão já diz qual é.
      undefined,
    ]);
    expect(naFolha).toEqual(ARQUIVO.bytes);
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
