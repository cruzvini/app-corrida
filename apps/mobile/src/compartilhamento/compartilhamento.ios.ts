// A folha de compartilhar do iPhone, com o treino em `.workout` (RN-76 e ADR 0254).
//
// O tipo do arquivo vem só da extensão. A Apple não documenta o identificador (UTI) nem o tipo MIME do
// `.workout`, e o expo-sharing diz que o iPhone deduz o tipo pela extensão. Passar um tipo que ele
// conheça com outra extensão criaria uma segunda cópia, com o nome trocado, fora do nosso alcance.
//
// A folha recebe o endereço da cópia, e não o conteúdo: o outro app pode lê-la depois que a folha fecha.
// Por isso a cópia fica mais um minuto com o app aberto (P-244).
import { uuid } from 'expo';
import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { contarComOAppAberto } from './contarComOAppAberto';
import type { Compartilhamento } from './tipos';

const TEMPO_PARA_LER_MS = 60_000;

/** Uma pasta só do app, no cache, que não entra na cópia de segurança do iPhone. */
const pasta = () => new Directory(Paths.cache, 'apple-watch');

/** O prazo da cópia que está no disco. Trocar ou apagar a cópia o cancela. */
let cancelarPrazo: () => void = () => undefined;
/** Sobe a cada limpeza: o que ainda estava em curso antes dela não deixa cópia nem prazo. */
let vez = 0;

/** Falha ao apagar é muda: a próxima cópia e a próxima abertura tentam de novo. */
function limpar(): boolean {
  vez++;
  cancelarPrazo();
  try {
    const daCopia = pasta();
    if (daCopia.exists) daCopia.delete();
    return true;
  } catch {
    return false;
  }
}

async function abrirFolha({
  nomeDoArquivo,
  bytes,
}: Parameters<Compartilhamento['abrirFolha']>[0]): Promise<void> {
  // Nunca há mais de um treino guardado: se o anterior não sai, este não entra.
  if (!limpar()) throw new Error('A cópia anterior continua no aparelho.');
  const minha = vez;
  try {
    pasta().create({ intermediates: true, idempotent: true });
    const copia = new File(pasta(), nomeDoArquivo);
    await copia.write(bytes);
    if (minha !== vez) throw new Error('Apagada antes de a folha abrir.');
    await shareAsync(copia.uri);
  } catch (erro) {
    // A folha não abriu: ninguém vai ler.
    limpar();
    throw erro;
  }
  // "Apagar tudo" com a folha aberta já levou a cópia.
  if (minha === vez) cancelarPrazo = contarComOAppAberto(TEMPO_PARA_LER_MS, limpar);
}

export const compartilhamento: Compartilhamento | null = {
  novoIdentificador: () => uuid.v4(),
  abrirFolha,
  limpar,
};
