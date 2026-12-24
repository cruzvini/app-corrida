// O que a folha "Como foi?" faz com o que a pessoa escreveu e marcou (2-ux.md da entrega 003, seção
// 2). O limite, a conta de caracteres e o que é válido são do motor de regras; aqui só se decide o
// que a folha pergunta e o que ela entrega.

export type RegistroNaFolha<G> = {
  readonly comentario: string | null;
  readonly grupos: readonly G[];
};

/** Só o que mudou, como o motor espera: comentário nulo apaga, e grupos vazios tiram todos. */
export type MudancaDoRegistro<G> = Partial<RegistroNaFolha<G>>;

/** O que está na folha agora: o texto como foi digitado e os grupos marcados. */
export type Rascunho<G> = { readonly texto: string; readonly grupos: readonly G[] };

export type Regras = {
  /** Caracteres que valem para o limite. Zero é um texto só de espaços. */
  readonly contar: (texto: string) => number;
  readonly limite: number;
};

export const paraRascunho = <G>({ comentario, grupos }: RegistroNaFolha<G>): Rascunho<G> => ({
  texto: comentario ?? '',
  grupos,
});

const gruposMudaram = <G>(salvo: readonly G[], agora: readonly G[]) =>
  salvo.length !== agora.length || agora.some((grupo) => !salvo.includes(grupo));

/** O que falta salvar. Vazio quando a folha está igual ao que está guardado. */
export function oQueMudou<G>(
  salvo: RegistroNaFolha<G>,
  { texto, grupos }: Rascunho<G>,
  { contar }: Pick<Regras, 'contar'>,
): MudancaDoRegistro<G> {
  const comentario = contar(texto) === 0 ? null : texto;
  return {
    ...(comentario === salvo.comentario ? null : { comentario }),
    ...(gruposMudaram(salvo.grupos, grupos) ? { grupos } : null),
  };
}

export const temMudanca = (mudanca: MudancaDoRegistro<unknown>) => Object.keys(mudanca).length > 0;

export type AoSalvar =
  /** Passou do limite: não fecha nem corta. */
  | 'encurtar'
  /** Corrida sem texto: não há o que salvar. */
  | 'escrever'
  /** Limpou um comentário salvo: apagar é uma pergunta. */
  | 'perguntar'
  | 'fechar'
  | 'salvar';

export function aoTocarEmSalvar<G>(
  salvo: RegistroNaFolha<G>,
  rascunho: Rascunho<G>,
  { comGrupos, ...regras }: Regras & { comGrupos: boolean },
): AoSalvar {
  const tamanho = regras.contar(rascunho.texto);
  if (tamanho > regras.limite) return 'encurtar';
  if (tamanho === 0 && salvo.comentario !== null) return 'perguntar';
  if (tamanho === 0 && !comGrupos) return 'escrever';
  return temMudanca(oQueMudou(salvo, rascunho, regras)) ? 'salvar' : 'fechar';
}

/** De quantos caracteres em diante o contador aparece no lugar do apoio. */
export const contaDesde = (limite: number) => limite - 100;
