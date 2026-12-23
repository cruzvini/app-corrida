// "Como foi?": os grupos da musculação e o comentário, na mesma folha (ADR 0262). Nunca abre
// sozinha, e nada do que a pessoa escreveu se perde sem ela dizer (P-311).
import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, View, type TextInput } from 'react-native';

import { espaco, margemDaTela, medidas } from '../../tema';
import { anunciar } from '../acessibilidade';
import { Botao, Link, ParDeAcoes } from '../Botao';
import { Dialogo } from '../Dialogo';
import { Folha } from '../Folha';
import { MensagemDeErro } from '../MensagemDeErro';
import { useTopoDoTeclado } from '../teclado';
import { Texto } from '../Texto';
import { CampoDeTexto } from './CampoDeTexto';
import { GradeDeMarcar, type OpcaoDeMarcar } from './GradeDeMarcar';
import {
  aoTocarEmSalvar,
  contaDesde,
  oQueMudou,
  paraRascunho,
  temMudanca,
  type MudancaDoRegistro,
  type RegistroNaFolha,
} from './registro';

const TEXTOS = {
  titulo: 'Como foi?',
  grupos: 'O que você treinou',
  comentario: 'Comentário',
  apoio: 'Fica neste celular e não muda o plano.',
  apagar: 'Apagar comentário',
  salvar: 'Salvar',
  cancelar: 'Cancelar',
  escreva: 'Escreva alguma coisa para salvar.',
  naoSalvou: 'Não consegui salvar. Tente de novo.',
  salvo: 'Salvo',
  apagado: 'Comentário apagado',
} as const;

const passouDoLimite = (sobra: number, limite: number) =>
  `Passou ${sobra} do limite de ${limite} caracteres. Encurte para salvar.`;

type Props<G extends string> = {
  aberta: boolean;
  /** "Superiores, hoje", ao lado do título. */
  treino: string;
  /** O que está guardado. Lido quando a folha abre. */
  salvo: RegistroNaFolha<G>;
  /** Os grupos, na ordem do treino. Só em musculação feita; nulo nos outros. */
  grupos: readonly OpcaoDeMarcar<G>[] | null;
  /** O máximo de caracteres e a conta deles, do motor de regras. */
  limite: number;
  contar: (texto: string) => number;
  /** Só o que mudou. Falso ou erro: não salvou, e a folha continua aberta com o texto. */
  aoSalvar: (mudanca: MudancaDoRegistro<G>) => Promise<boolean> | boolean;
  aoFechar: () => void;
};

export function FolhaComoFoi<G extends string>({ aberta, ...props }: Props<G>) {
  // Cada abertura parte do que está guardado; fechando, o conteúdo desce como estava.
  const [visita, setVisita] = useState({ aberta, numero: 0 });
  if (aberta !== visita.aberta) {
    setVisita({ aberta, numero: visita.numero + (aberta ? 1 : 0) });
  }
  return <UmaVisita key={visita.numero} aberta={aberta} {...props} />;
}

type Pergunta = 'descartar' | 'apagar' | 'apagarESalvar';

function UmaVisita<G extends string>({
  aberta,
  treino,
  salvo: aoAbrir,
  grupos: opcoes,
  limite,
  contar,
  aoSalvar,
  aoFechar,
}: Props<G>) {
  const [salvo, setSalvo] = useState(aoAbrir);
  const [rascunho, setRascunho] = useState(() => paraRascunho(aoAbrir));
  const [erro, setErro] = useState<'escreva' | 'naoSalvou' | null>(null);
  const [pergunta, setPergunta] = useState<Pergunta | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [comFoco, setComFoco] = useState(false);
  const [doComentario, setDoComentario] = useState<{ de: number; ate: number } | null>(null);
  const teclado = useTopoDoTeclado();
  const campo = useRef<ComponentRef<typeof TextInput>>(null);

  const { texto, grupos } = rascunho;
  const tamanho = contar(texto);
  const sobra = tamanho - limite;
  const mudanca = oQueMudou(salvo, rascunho, { contar });
  const mudar = (novo: Partial<typeof rascunho>) => {
    setRascunho((antes) => ({ ...antes, ...novo }));
    setErro(null);
  };
  const escrever = (novo: string) => {
    // Uma vez, ao passar: a cada letra, o leitor de tela não deixaria escrever.
    const passou = contar(novo) - limite;
    if (sobra <= 0 && passou > 0) anunciar(passouDoLimite(passou, limite));
    mudar({ texto: novo });
  };

  const gravar = async (oQue: MudancaDoRegistro<G>): Promise<boolean> => {
    setOcupado(true);
    setErro(null);
    // Falhar não apaga o que foi escrito, e o motivo não vai para lugar nenhum: tem texto da pessoa.
    const deu = await Promise.resolve()
      .then(() => aoSalvar(oQue))
      .catch(() => false);
    setOcupado(false);
    if (deu) setSalvo((antes) => ({ ...antes, ...oQue }));
    else {
      setErro('naoSalvou');
      anunciar(TEXTOS.naoSalvou);
    }
    return deu;
  };
  const gravarEFechar = async () => {
    if (!(await gravar(mudanca))) return;
    anunciar(TEXTOS.salvo);
    aoFechar();
  };

  const salvar = () => {
    switch (aoTocarEmSalvar(salvo, rascunho, { limite, contar, comGrupos: opcoes !== null })) {
      case 'encurtar':
        campo.current?.focus();
        return;
      case 'escrever':
        setErro('escreva');
        anunciar(TEXTOS.escreva);
        campo.current?.focus();
        return;
      case 'perguntar':
        perguntar('apagarESalvar');
        return;
      case 'fechar':
        aoFechar();
        return;
      case 'salvar':
        void gravarEFechar();
    }
  };

  const apagar = async (comOsGrupos: boolean) => {
    setPergunta(null);
    if (comOsGrupos) {
      await gravarEFechar();
      return;
    }
    // Quem só apagou o comentário ainda não salvou os grupos que mexeu.
    if (!(await gravar({ comentario: null }))) return;
    anunciar(TEXTOS.apagado);
    if (mudanca.grupos) mudar({ texto: '' });
    else aoFechar();
  };

  const fechar = () => {
    if (ocupado) return;
    if (temMudanca(mudanca)) perguntar('descartar');
    else aoFechar();
  };
  /** O teclado cobriria metade do diálogo. */
  const perguntar = (qual: Pergunta) => {
    Keyboard.dismiss();
    campo.current?.blur();
    setPergunta(qual);
  };
  const semPergunta = () => setPergunta(null);

  const doCampo =
    sobra > 0 ? passouDoLimite(sobra, limite) : erro === 'escreva' ? TEXTOS.escreva : null;

  return (
    <Folha
      testID="folha-como-foi"
      aberta={aberta}
      aoFechar={fechar}
      titulo={TEXTOS.titulo}
      apoio={treino}
      apoioAoLado
      // Comentar é a única coisa a fazer na corrida; na musculação, o teclado cobriria os grupos.
      {...(opcoes ? null : { focoAoAbrir: campo })}
      manterAVista={comFoco ? doComentario : null}
      rodape={
        <>
          {erro === 'naoSalvou' && (
            <View style={estilos.naoSalvou}>
              <MensagemDeErro texto={TEXTOS.naoSalvou} testID="como-foi-nao-salvou" />
            </View>
          )}
          <ParDeAcoes
            principal={
              <Botao
                rotulo={TEXTOS.salvar}
                ocupado={ocupado}
                aoTocar={salvar}
                testID="como-foi-salvar"
              />
            }
            secundaria={
              <Botao
                rotulo={TEXTOS.cancelar}
                variante="secundario"
                aoTocar={fechar}
                testID="como-foi-cancelar"
              />
            }
          />
        </>
      }
      porCima={
        <>
          <Dialogo
            testID="dialogo-descartar"
            aberto={pergunta === 'descartar'}
            titulo="Descartar o que você mudou?"
            texto="O que já estava salvo neste treino continua."
            cancelar={{ rotulo: 'Continuar aqui', aoTocar: semPergunta }}
            confirmar={{
              rotulo: 'Descartar',
              aoTocar: () => {
                semPergunta();
                aoFechar();
              },
            }}
          />
          <Dialogo
            testID="dialogo-apagar"
            destrutivo
            aberto={pergunta === 'apagar' || pergunta === 'apagarESalvar'}
            titulo="Apagar o comentário?"
            texto="Não dá para desfazer."
            cancelar={{ rotulo: TEXTOS.cancelar, aoTocar: semPergunta }}
            confirmar={{
              rotulo: 'Apagar',
              aoTocar: () => void apagar(pergunta === 'apagarESalvar'),
            }}
          />
        </>
      }
    >
      <View style={estilos.corpo}>
        {opcoes && (
          <View style={estilos.grupos}>
            <Texto estilo="textoForte" cabecalho>
              {TEXTOS.grupos}
            </Texto>
            <GradeDeMarcar
              testID="grupo"
              rotulo={TEXTOS.grupos}
              opcoes={opcoes}
              marcadas={grupos}
              aoMudar={(novos) => mudar({ grupos: novos })}
            />
          </View>
        )}
        <View
          onLayout={({ nativeEvent: { layout } }) =>
            setDoComentario({ de: layout.y, ate: layout.y + layout.height })
          }
        >
          <View style={estilos.rotulo}>
            <Texto estilo="textoForte">{TEXTOS.comentario}</Texto>
          </View>
          <CampoDeTexto
            ref={campo}
            testID="comentario"
            rotulo={doCampo ? `${TEXTOS.comentario}. ${doCampo}` : TEXTOS.comentario}
            ajuda={TEXTOS.apoio}
            valor={texto}
            aoMudar={escrever}
            comErro={doCampo !== null}
            semCrescer={teclado !== null && teclado < medidas.campoDeTexto.espacoParaCrescer}
            aoFocar={setComFoco}
          />
          <View style={estilos.apoio}>
            <Texto estilo="apoio" cor="textoSecundario">
              {tamanho >= contaDesde(limite) ? `${tamanho} de ${limite}` : TEXTOS.apoio}
            </Texto>
          </View>
          {doCampo && <MensagemDeErro texto={doCampo} testID="comentario-erro" />}
        </View>
        {salvo.comentario !== null && (
          <Link
            rotulo={TEXTOS.apagar}
            aoTocar={() => perguntar('apagar')}
            testID="apagar-comentario"
          />
        )}
      </View>
    </Folha>
  );
}

const estilos = StyleSheet.create({
  corpo: { paddingHorizontal: margemDaTela, paddingTop: 14 },
  grupos: { gap: espaco[2], marginBottom: 14 },
  rotulo: { marginBottom: 6 },
  apoio: { marginTop: 6 },
  // A tarja já traz o próprio respiro em cima.
  naoSalvou: { marginTop: -espaco[2], marginBottom: 2 },
});
