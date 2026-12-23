// Botões, opções, atalhos, contador e campos: o que respondem ao toque e o que dizem ao leitor de
// tela (2-ux.md, Acessibilidade).
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  Atalhos,
  BlocoDeAviso,
  Botao,
  CampoDeNumero,
  CampoDeTempo,
  Contador,
  GrupoDeOpcoes,
  Link,
  OpcaoDeEscolha,
  Progresso,
  Texto,
  Topo,
} from '../../../../apps/mobile/src/componentes';
import { cores } from '../../../../apps/mobile/src/tema';
import { usarAparelho } from '../aparelho';

const corDeFundo = (elemento: { props: Record<string, unknown> }) =>
  StyleSheet.flatten(elemento.props.style as object as never)?.['backgroundColor' as never];

describe('Botao', () => {
  it('chama a ação com o toque', async () => {
    const aoTocar = jest.fn();
    await render(<Botao rotulo="Continuar" aoTocar={aoTocar} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(aoTocar).toHaveBeenCalledTimes(1);
  });

  it('ocupado, avisa o leitor de tela e não aceita outro toque', async () => {
    const aoTocar = jest.fn();
    await render(<Botao rotulo="Montando seu plano" aoTocar={aoTocar} ocupado />);
    const botao = screen.getByRole('button', { name: 'Montando seu plano' });
    await fireEvent.press(botao);
    expect(aoTocar).not.toHaveBeenCalled();
    expect(botao).toBeBusy();
  });

  it('usa o rótulo de acessibilidade quando o texto sozinho não basta', async () => {
    await render(<Link rotulo="Editar" rotuloDeAcessibilidade="Editar objetivo" aoTocar={nada} />);
    expect(screen.getByRole('button', { name: 'Editar objetivo' })).toBeOnTheScreen();
  });

  it('o secundário tem a cor do chão dentro do aviso e a da superfície fora dele', async () => {
    await render(
      <>
        <Botao rotulo="Fechar" variante="secundario" aoTocar={nada} />
        <BlocoDeAviso
          risco
          titulo="Prazo curto"
          texto="Em 8 semanas não dá."
          acoes={[{ rotulo: '12 km até 14 mar', aoTocar: nada }]}
        />
      </>,
    );
    expect(corDeFundo(screen.getByRole('button', { name: 'Fechar' }))).toBe(cores.claro.superficie);
    expect(corDeFundo(screen.getByRole('button', { name: '12 km até 14 mar' }))).toBe(
      cores.claro.fundo,
    );
  });
});

const nada = () => undefined;

describe('OpcaoDeEscolha', () => {
  function Exemplo({ aoEscolher }: { aoEscolher: (opcao: string) => void }) {
    const [opcao, setOpcao] = useState('');
    return (
      <GrupoDeOpcoes rotulo="Qual é o seu objetivo?">
        {['Completar', 'Melhorar'].map((nome) => (
          <OpcaoDeEscolha
            key={nome}
            titulo={nome}
            apoio="Apoio."
            marcada={opcao === nome}
            aoEscolher={() => {
              setOpcao(nome);
              aoEscolher(nome);
            }}
          >
            <Texto>Campos de {nome}</Texto>
          </OpcaoDeEscolha>
        ))}
      </GrupoDeOpcoes>
    );
  }

  it('marca só uma e abre os campos dentro dela', async () => {
    const aoEscolher = jest.fn();
    await render(<Exemplo aoEscolher={aoEscolher} />);
    expect(screen.queryByText(/Campos de/)).toBeNull();

    await fireEvent.press(screen.getByRole('radio', { name: 'Melhorar. Apoio.' }));

    expect(screen.getByRole('radio', { name: 'Melhorar. Apoio.' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Completar. Apoio.' })).not.toBeChecked();
    expect(screen.getByText('Campos de Melhorar')).toBeOnTheScreen();
    expect(screen.queryByText('Campos de Completar')).toBeNull();
  });

  it('tocar na que já está marcada não escolhe de novo', async () => {
    const aoEscolher = jest.fn();
    await render(<Exemplo aoEscolher={aoEscolher} />);
    const opcao = screen.getByRole('radio', { name: 'Completar. Apoio.' });
    await fireEvent.press(opcao);
    await fireEvent.press(opcao);
    expect(aoEscolher).toHaveBeenCalledTimes(1);
  });
});

describe('Atalhos', () => {
  it('diz o que cada número é e qual está escolhido', async () => {
    const aoEscolher = jest.fn();
    await render(
      <Atalhos
        rotulo="Corridas por semana"
        formato="numeros"
        opcoes={[2, 3].map((valor) => ({
          valor,
          rotulo: String(valor),
          rotuloDeAcessibilidade: `${valor} corridas por semana`,
        }))}
        valor={3}
        aoEscolher={aoEscolher}
      />,
    );
    const marcado = screen.getByRole('radio', { name: '3 corridas por semana' });
    expect(marcado).toBeChecked();
    // Escolha não é ação: o marcado é neutro (DS-02).
    expect(corDeFundo(marcado)).toBe(cores.claro.atual);
    await fireEvent.press(screen.getByRole('radio', { name: '2 corridas por semana' }));
    expect(aoEscolher).toHaveBeenCalledWith(2);
  });

  it('lê o dia e a data juntos', async () => {
    await render(
      <Atalhos
        rotulo="Início"
        formato="datas"
        opcoes={[{ valor: 'hoje', rotulo: 'Hoje', apoio: 'ter, 22 dez' }]}
        valor={null}
        aoEscolher={nada}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Hoje, ter, 22 dez' })).not.toBeChecked();
  });
});

describe('Contador', () => {
  const montar = async (valor: number, aoMudar = jest.fn()) => {
    await render(
      <Contador rotulo="Natação" valor={valor} maximo={7} aoMudar={aoMudar} testID="natacao" />,
    );
    return aoMudar;
  };

  it('aumenta e diminui de um em um', async () => {
    const aoMudar = await montar(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Aumentar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Diminuir' }));
    expect(aoMudar.mock.calls).toEqual([[3], [1]]);
  });

  it.each([
    [0, 'Diminuir'],
    [7, 'Aumentar'],
  ])('em %d, "%s" não aceita toque', async (valor, botao) => {
    const aoMudar = await montar(valor);
    expect(screen.getByRole('button', { name: botao })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: botao }));
    expect(aoMudar).not.toHaveBeenCalled();
  });

  it('é ajustável no leitor de tela, com o plural certo', async () => {
    const aoMudar = await montar(1);
    const controle = screen.getByRole('adjustable', { name: 'Natação' });
    expect(controle).toHaveAccessibilityValue({ now: 1, min: 0, max: 7, text: '1 vez por semana' });
    await fireEvent(controle, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent(controle, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(aoMudar.mock.calls).toEqual([[2], [0]]);
  });
});

describe('campos', () => {
  it('número: troca o ponto por vírgula e tira o que não é número', async () => {
    const aoMudar = jest.fn();
    await render(
      <CampoDeNumero
        rotulo="Distância"
        unidade="km"
        unidadeFalada="quilômetros"
        valor=""
        aoMudar={aoMudar}
      />,
    );
    const campo = screen.getByLabelText('Distância, em quilômetros');
    expect(campo.props.keyboardType).toBe('decimal-pad');
    await fireEvent.changeText(campo, '12.5km');
    expect(aoMudar).toHaveBeenCalledWith('12,5');
  });

  it('idade: teclado sem separador', async () => {
    await render(
      <CampoDeNumero rotulo="Sua idade" unidade="anos" casas={0} valor="34" aoMudar={nada} />,
    );
    expect(screen.getByLabelText('Sua idade, em anos').props.keyboardType).toBe('number-pad');
  });

  it('erro aparece embaixo e é lido junto do rótulo', async () => {
    await render(
      <CampoDeNumero
        rotulo="Sua idade"
        unidade="anos"
        valor=""
        aoMudar={nada}
        erro="Informe a sua idade."
        testID="idade"
      />,
    );
    expect(screen.getByLabelText('Sua idade, em anos. Informe a sua idade.')).toBeOnTheScreen();
    expect(screen.getByTestId('idade-erro')).toBeOnTheScreen();
    expect(screen.getByText('Informe a sua idade.')).toBeOnTheScreen();
  });

  it('o fio engrossa com o foco, e o erro tem o mesmo fio, com a tarja embaixo (DS-30)', async () => {
    await render(<CampoDeNumero rotulo="Sua idade" unidade="anos" valor="" aoMudar={nada} />);
    const campo = screen.getByLabelText('Sua idade, em anos');
    const fio = () => {
      const estilo = StyleSheet.flatten(campo.parent?.props.style);
      return [estilo?.borderBottomColor, estilo?.borderBottomWidth];
    };
    expect(fio()).toEqual([cores.claro.contorno, 2]);
    await fireEvent(campo, 'focus');
    expect(fio()).toEqual([cores.claro.texto, 3]);
    await fireEvent(campo, 'blur');
    expect(fio()).toEqual([cores.claro.contorno, 2]);
    await screen.rerender(
      <CampoDeNumero rotulo="Sua idade" unidade="anos" valor="" aoMudar={nada} erro="Informe." />,
    );
    const comErro = screen.getByLabelText('Sua idade, em anos. Informe.');
    const estilo = StyleSheet.flatten(comErro.parent?.props.style);
    expect([estilo?.borderBottomColor, estilo?.borderBottomWidth]).toEqual([cores.claro.texto, 3]);
    expect(screen.getByText('Informe.')).toHaveStyle({ color: cores.claro.sobreAlerta });
  });

  it('tempo: mostra formatado e entrega só os algarismos', async () => {
    const aoMudar = jest.fn();
    await render(<CampoDeTempo rotulo="Tempo" algarismos="280" aoMudar={aoMudar} />);
    const campo = screen.getByLabelText('Tempo');
    expect(campo).toHaveDisplayValue('2:80');
    await fireEvent.changeText(campo, '2:800');
    expect(aoMudar).toHaveBeenCalledWith('2800');
  });
});

describe('Progresso', () => {
  it('lê "Passo 2 de 5"', async () => {
    await render(<Progresso passo={2} total={5} />);
    expect(screen.getByRole('progressbar', { name: 'Passo 2 de 5' })).toHaveAccessibilityValue({
      now: 2,
      min: 0,
      max: 5,
    });
  });
});

describe('sobre o topo', () => {
  const cor = (elemento: { props: Record<string, unknown> }) =>
    StyleSheet.flatten(elemento.props.style as object as never)?.['color' as never];

  it.each(['claro', 'escuro'] as const)('tema %s: texto, link, botão e aviso', async (tema) => {
    usarAparelho({ tema });
    await render(
      <Topo testID="topo">
        <Texto cor="textoSecundario">Apoio</Texto>
        <Link rotulo="Fora do aviso" aoTocar={nada} />
        <Botao rotulo="Mudar o plano" variante="secundario" aoTocar={nada} />
        <BlocoDeAviso
          testID="aviso"
          texto="Pronto."
          acoes={[{ rotulo: 'Desfazer', aoTocar: nada }]}
        />
        <Progresso passo={1} total={5} />
      </Topo>,
    );
    const { topo, sobreTopo, sobreTopoSecundario, superficieNoTopo } = cores[tema];
    expect(corDeFundo(screen.getByTestId('topo'))).toBe(topo);
    expect(cor(screen.getByText('Apoio'))).toBe(sobreTopoSecundario);
    expect(cor(screen.getByText('Fora do aviso'))).toBe(sobreTopo);
    expect(screen.getByText('Fora do aviso')).not.toHaveStyle({ textDecorationLine: 'underline' });
    expect(cor(screen.getByText('Desfazer'))).toBe(sobreTopo);
    expect(screen.getByText('Desfazer')).toHaveStyle({ textDecorationLine: 'underline' });
    for (const elemento of [
      screen.getByRole('button', { name: 'Mudar o plano' }),
      screen.getByTestId('aviso'),
      screen.getByTestId('progresso'),
    ]) {
      expect(corDeFundo(elemento)).toBe(superficieNoTopo);
    }
  });
});

describe('BlocoDeAviso', () => {
  it.each(['claro', 'escuro'] as const)(
    'no tema %s, só o título do risco fica sobre amarelo, com letra escura (DS-28)',
    async (tema) => {
      usarAparelho({ tema });
      const { alerta, sobreAlerta, superficie, texto } = cores[tema];
      await render(
        <BlocoDeAviso risco testID="aviso" titulo="Prazo curto" texto="Em 6 semanas." />,
      );
      expect(screen.getByText('Prazo curto')).toHaveStyle({ color: sobreAlerta });
      expect(corDeFundo(screen.getByText('Prazo curto').parent!)).toBe(alerta);
      expect(corDeFundo(screen.getByTestId('aviso'))).toBe(superficie);
      expect(screen.getByText('Em 6 semanas.')).toHaveStyle({ color: texto });
      await screen.unmount();
      await render(<BlocoDeAviso testID="aviso" titulo="Plano pronto" />);
      expect(screen.getByText('Plano pronto')).toHaveStyle({ color: texto });
      usarAparelho();
    },
  );

  it('sem risco, as ações são links', async () => {
    const aoTocar = jest.fn();
    await render(
      <BlocoDeAviso
        texto="Pronto. Leve 5 km saiu do plano."
        acoes={[{ rotulo: 'Desfazer', aoTocar }]}
      />,
    );
    expect(screen.queryByRole('header')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Desfazer' }));
    expect(aoTocar).toHaveBeenCalled();
  });

  it.each([
    [1, { rowGap: 8, marginTop: undefined, marginBottom: -10 }],
    [1.3, { rowGap: 8, marginTop: 8, marginBottom: undefined }],
    [2, { rowGap: 8, marginTop: 8, marginBottom: undefined }],
  ])('P-131: com a letra em %d, o link quebra em linhas dentro do bloco', async (letra, grupo) => {
    usarAparelho({ largura: 375, altura: 667, letra });
    const acoes = ['Recomeçar do meu ponto de hoje', 'Corri e não marquei'].map((rotulo) => ({
      rotulo,
      aoTocar: nada,
    }));
    await render(<BlocoDeAviso titulo="Vamos com calma" texto="Faz 30 dias." acoes={acoes} />);
    const link = screen.getByRole('button', { name: acoes[0]!.rotulo });
    expect(link).toHaveStyle({ maxWidth: '100%', minHeight: 44 });
    expect(screen.getByText(acoes[0]!.rotulo)).toHaveStyle({ flexShrink: 1 });
    expect(screen.getByText(acoes[0]!.rotulo)).not.toHaveStyle({ textAlign: 'center' });
    const { rowGap, marginTop, marginBottom } = StyleSheet.flatten(
      link.parent!.props.style as object as never,
    ) as Record<string, unknown>;
    expect({ rowGap, marginTop, marginBottom }).toEqual(grupo);
  });

  it('P-131: o botão do aviso de risco também não passa da largura do bloco', async () => {
    const rotulo = '21,1 km até 20 jun 2027';
    await render(<BlocoDeAviso risco titulo="Prazo" acoes={[{ rotulo, aoTocar: nada }]} />);
    expect(screen.getByRole('button', { name: rotulo })).toHaveStyle({ maxWidth: '100%' });
    expect(screen.getByText(rotulo)).toHaveStyle({ textAlign: 'center', flexShrink: 1 });
  });
});
