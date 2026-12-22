// Letra (ADR 0243): limite de aumento por estilo, respiro contra o corte e número junto da unidade.
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Texto } from '../../../../apps/mobile/src/componentes';
import { respiroDaLetra } from '../../../../apps/mobile/src/componentes/Texto';
import { cores, tipografia } from '../../../../apps/mobile/src/tema';
import { usarAparelho } from '../aparelho';

describe('Texto', () => {
  it('limita o aumento do que já é enorme e deixa o corpo crescer à vontade', async () => {
    await render(
      <>
        <Texto estilo="heroi">7</Texto>
        <Texto>Ritmo</Texto>
      </>,
    );

    expect(screen.getByText('7').props.maxFontSizeMultiplier).toBe(1.2);
    expect(screen.getByText('Ritmo').props.maxFontSizeMultiplier).toBeUndefined();
  });

  it('usa a cor do tema e vira cabeçalho quando é título', async () => {
    await render(
      <Texto estilo="secao" cor="textoSecundario" cabecalho>
        Blocos
      </Texto>,
    );

    const titulo = screen.getByRole('header', { name: 'Blocos' });
    expect(StyleSheet.flatten(titulo.props.style)).toMatchObject({
      color: cores.claro.textoSecundario,
      fontFamily: 'BarlowCondensed_700Bold',
      fontSize: 28,
    });
  });

  it('segue o tema escuro do sistema', async () => {
    usarAparelho({ tema: 'escuro' });
    await render(<Texto cor="traco">Desfazer</Texto>);
    expect(screen.getByText('Desfazer')).toHaveStyle({ color: cores.escuro.traco });
    usarAparelho();
  });

  it('não separa o número da unidade, nem quando o texto vem em pedaços', async () => {
    const km = 7;
    await render(<Texto testID="medida">Leve {km} km</Texto>);
    expect(screen.getByTestId('medida').props.children).toBe('Leve 7\u00A0km');
  });

  it('aceita outro componente dentro', async () => {
    await render(
      <Texto>
        Corra <Texto estilo="textoForte">leve</Texto>
      </Texto>,
    );
    expect(screen.getByText('leve')).toBeOnTheScreen();
  });
});

describe('respiroDaLetra', () => {
  it('não muda o layout: o que soma de respiro sai na margem', () => {
    for (const sistema of ['ios', 'android', 'web'] as const) {
      const respiro = respiroDaLetra('heroi', 1, sistema);
      const soma = Number(respiro?.paddingTop) + Number(respiro?.paddingBottom);
      expect(soma + 2 * Number(respiro?.marginVertical)).toBe(0);
    }
  });

  it('no iPhone, desce a letra para a mesma altura das outras plataformas', () => {
    expect(respiroDaLetra('heroi', 1, 'ios')).toEqual({
      marginVertical: -24,
      paddingTop: 48,
      paddingBottom: 0,
    });
    expect(respiroDaLetra('heroi', 1, 'android')).toMatchObject({
      paddingTop: 24,
      paddingBottom: 24,
    });
  });

  it('cresce com a letra do sistema até o limite do estilo', () => {
    expect(respiroDaLetra('heroi', 2, 'android')?.paddingTop).toBeCloseTo(24 * 1.2);
  });

  it('só existe onde a linha é menor que a letra', () => {
    expect(respiroDaLetra('texto', 1, 'ios')).toBeNull();
    const apertados = Object.entries(tipografia).filter(
      ([, { fontSize, lineHeight }]) => lineHeight < fontSize * 1.2,
    );
    expect(apertados.map(([nome]) => nome)).toContain('titulo');
  });
});
