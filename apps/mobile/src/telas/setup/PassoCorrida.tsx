// S2. Nível, corrida mais longa, a oferta do tempo recente e idade.
import { useEffect, useState } from 'react';

import {
  CampoDeNumero,
  escreverNumero,
  GrupoDeOpcoes,
  lerNumero,
  Margem,
  OpcaoDeEscolha,
} from '../../componentes';
import { ajudaDaMaisLonga, errosDoPasso, ofereceOTempo } from '../../estado';
import { duracao, espaco } from '../../tema';
import { OPCOES_DE_NIVEL, PASSO_CORRIDA, UNIDADES } from '../../textos';
import { Campo, useCampos } from './campos';
import { MolduraDoPasso } from './MolduraDoPasso';
import { OfertaDoTempo } from './OfertaDoTempo';
import { RiscosDoPasso } from './RiscosDoPasso';
import { useTempoDigitado } from './tempoRecente';
import type { PropsDoPasso } from './tipos';

export function PassoCorrida(props: PropsDoPasso) {
  const { respostas, hoje, moldura, mudar, seguir } = props;
  const digitado = useTempoDigitado(respostas, hoje, mudar);
  const [tempoAberto, setTempoAberto] = useState(!digitado.vazio);
  const comTempo = (moldura.ofereceTempo ?? false) && ofereceOTempo(respostas);
  const erros = errosDoPasso('corrida', respostas, hoje);
  // Aberto e vazio não impede de seguir; pela metade, sim. O tempo fica entre o nível e a idade.
  const doTempo = comTempo && tempoAberto && !digitado.vazio && digitado.erro;
  const campos = useCampos([
    ...erros.filter(({ campo }) => campo !== 'idade'),
    ...(doTempo ? [doTempo] : []),
    ...erros.filter(({ campo }) => campo === 'idade'),
  ]);
  const [maisLonga, setMaisLonga] = useState(() =>
    escreverNumero(respostas.corridaMaisLongaKm ?? null),
  );
  const { irAte } = campos;
  const { semMarcar = false } = moldura;
  // Espera a tela chegar: o teclado subindo junto com ela dá um tranco.
  useEffect(() => {
    if (!semMarcar) return;
    const espera = setTimeout(() => irAte('corridaMaisLongaKm'), duracao.encher);
    return () => clearTimeout(espera);
  }, [semMarcar, irAte]);
  const apoio = !semMarcar
    ? PASSO_CORRIDA.apoio
    : respostas.nivel === 'naoPraticante'
      ? PASSO_CORRIDA.semMarcarDoZero
      : PASSO_CORRIDA.semMarcar;
  const [idade, setIdade] = useState(() => escreverNumero(respostas.idade ?? null, 0));

  return (
    <MolduraDoPasso
      nome="corrida"
      moldura={moldura}
      campos={campos}
      aoSeguir={seguir}
      titulo={PASSO_CORRIDA.titulo}
      apoio={apoio}
    >
      <Campo nome="nivel" campos={campos} comMensagem naMargem>
        <GrupoDeOpcoes rotulo={PASSO_CORRIDA.titulo}>
          {OPCOES_DE_NIVEL.map(({ valor, titulo, apoio }) => (
            <OpcaoDeEscolha
              key={valor}
              testID={`nivel-${valor}`}
              titulo={titulo}
              apoio={apoio}
              marcada={respostas.nivel === valor}
              aoEscolher={() => mudar({ nivel: valor })}
              camposNoTexto
            >
              {valor !== 'naoPraticante' && (
                <>
                  <Campo nome="corridaMaisLongaKm" campos={campos}>
                    <CampoDeNumero
                      {...UNIDADES.km}
                      ref={(campo) => campos.registrarEntrada('corridaMaisLongaKm', campo)}
                      rotulo={PASSO_CORRIDA.maisLonga}
                      ajuda={ajudaDaMaisLonga(respostas, hoje, semMarcar)}
                      valor={maisLonga}
                      aoMudar={(texto) => {
                        setMaisLonga(texto);
                        mudar({ corridaMaisLongaKm: lerNumero(texto) ?? undefined });
                      }}
                      erro={campos.erroDe('corridaMaisLongaKm')}
                      testID="corrida-mais-longa"
                    />
                  </Campo>
                  {comTempo && (
                    <OfertaDoTempo
                      aberta={tempoAberto}
                      aoAbrir={() => setTempoAberto(true)}
                      aoFechar={() => {
                        digitado.limpar();
                        setTempoAberto(false);
                      }}
                      digitado={digitado}
                      campos={campos}
                    />
                  )}
                </>
              )}
            </OpcaoDeEscolha>
          ))}
        </GrupoDeOpcoes>
      </Campo>
      <Margem style={{ paddingTop: espaco[6] }}>
        <Campo nome="idade" campos={campos}>
          <CampoDeNumero
            {...UNIDADES.anos}
            ref={(campo) => campos.registrarEntrada('idade', campo)}
            casas={0}
            rotulo={PASSO_CORRIDA.idade}
            ajuda={PASSO_CORRIDA.ajudaDaIdade}
            valor={idade}
            aoMudar={(texto) => {
              setIdade(texto);
              mudar({ idade: lerNumero(texto) ?? undefined });
            }}
            erro={campos.erroDe('idade')}
            testID="idade"
          />
        </Campo>
        <RiscosDoPasso passo="corrida" {...props} />
      </Margem>
    </MolduraDoPasso>
  );
}
