import type { ArquivoWorkout } from '@app-corrida/rules-engine';

/** A folha de compartilhar do aparelho e a cópia temporária que ela lê (RN-76). */
export interface Compartilhamento {
  /** Um UUID novo, que o formato do Apple Watch pede em cada arquivo. */
  novoIdentificador(): string;
  /**
   * Grava a cópia, abre a folha e termina quando ela fecha, com ou sem compartilhar: o iPhone não diz
   * qual dos dois. A cópia sai do aparelho nos dois casos e também se algo falhar, e aí lança o erro.
   */
  abrirFolha(arquivo: Pick<ArquivoWorkout, 'nomeDoArquivo' | 'bytes'>): Promise<void>;
  /** Apaga qualquer cópia que tenha sobrado. Falso se alguma continua no aparelho. */
  limpar(): boolean;
}
