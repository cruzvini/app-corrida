// O seletor do sistema não existe na web, que só serve para validar o app (ADR 0232).
import { raio, useTheme } from '../tema';
import { limitar } from './data';
import type { PropsDoCalendario } from './SeletorDeData.tipos';
import { letraDo } from './Texto';

export function Calendario({ valor, minima, maxima, aoEscolher, rotulo }: PropsDoCalendario) {
  const { cores, esquema } = useTheme();
  const { fontFamily, fontSize } = letraDo('valor');
  return (
    <input
      data-testid="calendario"
      type="date"
      aria-label={rotulo}
      value={limitar(valor, minima, maxima)}
      min={minima}
      max={maxima}
      onChange={(evento) => {
        const data = evento.currentTarget.value;
        if (data) aoEscolher(limitar(data, minima, maxima));
      }}
      style={{
        fontFamily: String(fontFamily),
        fontSize,
        height: 52,
        padding: '0 16px',
        border: 0,
        borderRadius: raio.botao,
        color: cores.texto,
        backgroundColor: cores.superficieNaFolha,
        colorScheme: esquema === 'escuro' ? 'dark' : 'light',
      }}
    />
  );
}
