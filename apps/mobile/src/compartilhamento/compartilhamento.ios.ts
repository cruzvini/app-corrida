// A folha de compartilhar do iPhone, com o treino em `.workout` (RN-76 e ADR 0254).
//
// O tipo do arquivo vem só da extensão. A Apple não documenta o identificador (UTI) nem o tipo MIME do
// `.workout`, e o expo-sharing diz que o iPhone deduz o tipo pela extensão. Passar um tipo que ele
// conheça com outra extensão criaria uma segunda cópia, com o nome trocado, fora do nosso alcance.
import { uuid } from 'expo';
import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import type { Compartilhamento } from './tipos';

/** Uma pasta só do app, no cache, que não entra na cópia de segurança do iPhone. */
const pasta = () => new Directory(Paths.cache, 'apple-watch');

function limpar(): boolean {
  try {
    const daCopia = pasta();
    if (daCopia.exists) daCopia.delete();
    return true;
  } catch {
    return false;
  }
}

export const compartilhamento: Compartilhamento | null = {
  novoIdentificador: () => uuid.v4(),
  async abrirFolha({ nomeDoArquivo, bytes }) {
    try {
      limpar();
      pasta().create({ intermediates: true, idempotent: true });
      const copia = new File(pasta(), nomeDoArquivo);
      await copia.write(bytes);
      await shareAsync(copia.uri);
    } finally {
      limpar();
    }
  },
  limpar,
};
