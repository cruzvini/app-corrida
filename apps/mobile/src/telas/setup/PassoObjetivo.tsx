// S1. O objetivo e, dentro dele, a distância.
import { GrupoDeOpcoes, OpcaoDeEscolha } from '../../componentes';
import { DISTANCIAS_DO_OBJETIVO, errosDoPasso } from '../../estado';
import { OPCOES_DE_OBJETIVO, PASSO_OBJETIVO } from '../../textos';
import { Campo, useCampos } from './campos';
import { MolduraDoPasso } from './MolduraDoPasso';
import { SeletorDeDistancia } from './SeletorDeDistancia';
import type { PropsDoPasso } from './tipos';

export function PassoObjetivo({ respostas, hoje, moldura, mudar, seguir }: PropsDoPasso) {
  const campos = useCampos(errosDoPasso('objetivo', respostas, hoje));
  const { primeiroPlano } = moldura;
  return (
    <MolduraDoPasso
      nome="objetivo"
      moldura={moldura}
      campos={campos}
      aoSeguir={seguir}
      titulo={PASSO_OBJETIVO.titulo}
      apoio={primeiroPlano ? PASSO_OBJETIVO.apoio : undefined}
      comMarca={primeiroPlano}
    >
      <Campo nome="objetivo" campos={campos} comMensagem naMargem>
        <GrupoDeOpcoes rotulo={PASSO_OBJETIVO.titulo}>
          {OPCOES_DE_OBJETIVO.map(({ valor, titulo, apoio }) => (
            <OpcaoDeEscolha
              key={valor}
              testID={`objetivo-${valor}`}
              titulo={titulo}
              apoio={apoio}
              marcada={respostas.objetivo === valor}
              aoEscolher={() => mudar({ objetivo: valor })}
            >
              {valor !== 'semObjetivo' && (
                <SeletorDeDistancia
                  nome="distanciaKm"
                  campos={campos}
                  rotulo={PASSO_OBJETIVO.distancia}
                  atalhos={DISTANCIAS_DO_OBJETIVO}
                  valor={respostas.distanciaKm ?? null}
                  aoMudar={(km) => mudar({ distanciaKm: km ?? undefined })}
                />
              )}
            </OpcaoDeEscolha>
          ))}
        </GrupoDeOpcoes>
      </Campo>
    </MolduraDoPasso>
  );
}
