// O setup inteiro, um passo por vez (ADR 0239). O passo fica salvo com as respostas: fechar e
// reabrir volta ao mesmo lugar (RN-01).
import { useState } from 'react';

import {
  ehPlanoNovo,
  montarResumo,
  passoNaTela,
  passosDoSetup,
  respostasDoSetup,
  useAcoes,
  useRetrato,
  type Passo,
} from '../../estado';
import { BOTOES } from '../../textos';
import { useVoltarDoAndroid } from '../comum/useVoltarDoAndroid';
import { CopiaQueFicou } from './CopiaQueFicou';
import { PassoDoSetup } from './PassoDoSetup';
import { ResumoDoSetup } from './ResumoDoSetup';
import type { Moldura } from './tipos';
import { usePercurso } from './usePercurso';

export function TelaSetup() {
  const { estado, contexto, montando, copiaFicou } = useRetrato();
  const { responder, trocarRespostas, irParaOPasso, montarPlano, descartarRascunho } = useAcoes();
  const { hoje } = contexto;
  const respostas = respostasDoSetup(estado, hoje);
  const planoNovo = ehPlanoNovo(estado);
  const passos = passosDoSetup(respostas.objetivo, planoNovo);
  const [falhou, setFalhou] = useState(false);

  const percurso = usePercurso({
    respostas,
    hoje,
    trocar: trocarRespostas,
    aoMudar: (passo) => irParaOPasso(passo ?? 'resumo'),
  });
  const passo = percurso.passo ?? passoNaTela(estado, hoje);
  const editando = percurso.passo !== null;
  const posicao = passos.indexOf(passo);

  const irPara = (outro: Passo | undefined) => outro && irParaOPasso(outro);
  const anterior = passos[posicao - 1];
  const voltar = editando
    ? percurso.voltar
    : anterior
      ? () => irPara(anterior)
      : planoNovo
        ? descartarRascunho
        : undefined;
  useVoltarDoAndroid(voltar);

  const editar = (qual: Passo) => {
    setFalhou(false);
    percurso.editar(qual);
  };

  const resumo = passo === 'resumo' ? montarResumo(respostas, hoje, estado) : null;
  if (passo === 'resumo') {
    return (
      resumo && (
        <ResumoDoSetup
          resumo={resumo}
          montando={montando}
          falhou={falhou}
          aoVoltar={voltar!}
          aoEditar={editar}
          aoMontar={() => {
            setFalhou(false);
            void montarPlano().then((montado) => {
              if (!montado.ok && montado.erro.tipo !== 'repetido') setFalhou(true);
            });
          }}
        />
      )
    );
  }

  const moldura: Moldura = {
    contagem: editando ? null : { passo: posicao + 1, total: passos.length },
    voltar: voltar && {
      rotulo: !editando && !anterior ? BOTOES.fechar : BOTOES.voltar,
      aoTocar: voltar,
    },
    botao: editando ? BOTOES.salvar : BOTOES.continuar,
    primeiroPlano: passo === 'objetivo' && !editando && !planoNovo,
    semInicio: false,
    ofereceTempo: !planoNovo,
    precisaDeSaida: respostas.objetivo === 'melhorarTempo',
    acimaDoTitulo: passo === 'objetivo' && copiaFicou && <CopiaQueFicou />,
  };
  return (
    <PassoDoSetup
      // Cada passo recomeça do alto, sem os erros nem o texto digitado do outro.
      key={`${passo}-${editando}`}
      passo={passo}
      respostas={respostas}
      hoje={hoje}
      moldura={moldura}
      mudar={responder}
      trocar={trocarRespostas}
      seguir={editando ? percurso.seguir : () => irPara(passos[posicao + 1])}
    />
  );
}
