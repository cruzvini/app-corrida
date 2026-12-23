// A folha "Como foi?" de um treino, no Hoje e no detalhe (RN-83 e RN-84). Só abre por um toque.
import { LIMITES, tamanhoDoComentario } from '@app-corrida/rules-engine';
import { useMemo, useState, type ReactNode } from 'react';

import { FolhaComoFoi } from '../../componentes';
import { montarComoFoi, useAcoes, useRetrato } from '../../estado';

export function useComoFoi(): {
  readonly abrir: (id: string) => void;
  readonly folha: ReactNode;
} {
  const { estado, contexto } = useRetrato();
  const { salvarRegistro } = useAcoes();
  /** O último treino aberto: continua desenhado enquanto a folha desce. */
  const [visita, setVisita] = useState<{ readonly id: string; readonly aberta: boolean } | null>(
    null,
  );
  const id = visita?.id ?? null;
  const dados = useMemo(
    () => (id === null ? null : montarComoFoi(estado, id, contexto.hoje)),
    [estado, id, contexto.hoje],
  );
  return {
    abrir: (qual) => setVisita({ id: qual, aberta: true }),
    folha: id !== null && dados && (
      <FolhaComoFoi
        // Outro treino é outra folha, com o texto dele.
        key={id}
        aberta={visita?.aberta ?? false}
        {...dados}
        limite={LIMITES.comentario}
        contar={tamanhoDoComentario}
        aoSalvar={(mudanca) => salvarRegistro(id, mudanca)}
        aoFechar={() => setVisita({ id, aberta: false })}
      />
    ),
  };
}
