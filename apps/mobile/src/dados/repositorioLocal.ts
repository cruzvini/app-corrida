// O repositório no aparelho, em AsyncStorage: uma chave só, com o estado inteiro.
//
// - Nunca há duas gravações ao mesmo tempo. Enquanto uma roda, só a mais nova espera: as do meio
//   não chegam ao disco, porque o estado mais novo já contém o que elas mudaram.
// - Nenhuma falha é lançada: ler, gravar e apagar devolvem um resultado.
// - Nada do que é lido ou gravado vai para log. São dados pessoais.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Estado, Resultado } from '@app-corrida/rules-engine';

import type { FalhaAoLer, Repositorio } from './repositorio';

export const CHAVE_DO_ESTADO = 'live-run/estado';

export type Armazenamento = Pick<typeof AsyncStorage, 'getItem' | 'setItem' | 'removeItem'>;

type Gravacao = Resultado<null, 'gravacao'>;
type Tarefa = {
  readonly tipo: 'gravar' | 'apagar';
  readonly executar: () => Promise<void>;
  readonly avisar: ((resultado: Gravacao) => void)[];
};

export function criarRepositorioLocal(
  lerEstado: (json: unknown) => Resultado<Estado, FalhaAoLer>,
  armazenamento: Armazenamento = AsyncStorage,
): Repositorio {
  let espera: Tarefa[] = [];
  let rodando = false;

  async function rodar(): Promise<void> {
    if (rodando) return;
    rodando = true;
    for (let tarefa = espera.shift(); tarefa; tarefa = espera.shift()) {
      let resultado: Gravacao = { ok: true, valor: null };
      try {
        await tarefa.executar();
      } catch {
        resultado = { ok: false, erro: 'gravacao' };
      }
      for (const avisar of tarefa.avisar) avisar(resultado);
    }
    rodando = false;
  }

  /** Uma gravação que ainda não começou perde o lugar para a nova, e quem a pediu espera a nova. */
  function enfileirar(tipo: Tarefa['tipo'], executar: Tarefa['executar']): Promise<Gravacao> {
    return new Promise((avisar) => {
      const substituidas = espera.filter(
        (tarefa, i) => tarefa.tipo === 'gravar' && (tipo === 'apagar' || i === espera.length - 1),
      );
      espera = [
        ...espera.filter((tarefa) => !substituidas.includes(tarefa)),
        { tipo, executar, avisar: [...substituidas.flatMap((t) => t.avisar), avisar] },
      ];
      void rodar();
    });
  }

  return {
    async ler(): Promise<Resultado<Estado | null, FalhaAoLer>> {
      let texto: string | null;
      try {
        texto = await armazenamento.getItem(CHAVE_DO_ESTADO);
      } catch {
        return { ok: false, erro: 'leitura' };
      }
      return texto === null ? { ok: true, valor: null } : lerEstado(texto);
    },

    gravar: (estado) =>
      enfileirar('gravar', () => armazenamento.setItem(CHAVE_DO_ESTADO, JSON.stringify(estado))),

    apagar: () =>
      enfileirar('apagar', async () => {
        await armazenamento.removeItem(CHAVE_DO_ESTADO);
        if ((await armazenamento.getItem(CHAVE_DO_ESTADO)) !== null) {
          throw new Error('Os dados continuam no aparelho.');
        }
      }),
  };
}
