import type { ArquivoWorkout } from '@app-corrida/rules-engine';

/** A folha de compartilhar do aparelho e a cópia temporária que ela lê (RN-76). */
export interface Compartilhamento {
  /** Um UUID novo, que o formato do Apple Watch pede em cada arquivo. */
  novoIdentificador(): string;
  /**
   * Grava a cópia, abre a folha e termina quando ela fecha, com ou sem compartilhar: o iPhone não diz
   * qual dos dois. A cópia ainda fica cerca de 1 min, para o outro app ler, e sai sozinha. Se a folha não
   * abre, sai na hora, e o erro é lançado. Nunca há mais de uma.
   */
  abrirFolha(arquivo: Pick<ArquivoWorkout, 'nomeDoArquivo' | 'bytes'>): Promise<void>;
  /** Apaga agora qualquer cópia, sem esperar o prazo dela. Falso se alguma continua no aparelho. */
  limpar(): boolean;
}
