// Um dia da faixa (ADRs 0252, 0263 e 0265): as marcas no alto, a distância ou o ícone da atividade,
// e os nomes curtos. Hoje é a coluna na cor do topo.
import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { medidas, raio, useEscalaDaLetra, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import { Icone, MarcaDaSituacao } from '../Icone';
import { MedidaEmLinha, Riscado } from '../Medida';
import { ContextoDaSuperficie } from '../superficie';
import { aumentoMaximoDo, Texto } from '../Texto';
import type { DiaDaFaixa, Marca, MedidaCurta, NomeNaFaixa } from '../tipos';

const { faixa } = medidas;

const COR_DO_NOME = {
  corrida: 'texto',
  puxada: 'texto',
  apoio: 'textoSecundario',
} as const satisfies Record<NomeNaFaixa['tom'], string>;

type Props = DiaDaFaixa & {
  largura: number;
  /** De uma semana sem os dias: só o dia e o número, apagados e sem toque. */
  semDetalhe?: boolean;
  /** Fora da parada atual, ou dito de outro jeito: o leitor de tela pula. */
  foraDoLeitor?: boolean;
};

export const ColunaDaFaixa = memo(function ColunaDaFaixa({
  chave,
  dia,
  numero,
  hoje = false,
  medida,
  atividade,
  nomes,
  marcas = [],
  rotuloDeAcessibilidade,
  aoTocar,
  largura,
  semDetalhe = false,
  foraDoLeitor = false,
}: Props) {
  const { cores, esquema } = useTheme();
  const { grande, escala, doIcone } = useEscalaDaLetra();
  const tocavel = aoTocar !== undefined && !semDetalhe;
  const alturaDaMedida =
    faixa.alturaDaMedida * Math.min(escala, aumentoMaximoDo('medidaDaFaixa') ?? escala);
  /** A distância é da corrida; sem ela, quem fica riscado é o nome. */
  const naoFeito = (i: number) => marcas[i] === 'naoFeito';
  return (
    <Pressable
      testID={`dia-${chave}`}
      accessible={!foraDoLeitor}
      accessibilityLabel={rotuloDeAcessibilidade}
      {...(tocavel ? ({ accessibilityRole: 'button' } as const) : null)}
      {...(foraDoLeitor ? { ...FORA_DO_LEITOR, focusable: false } : null)}
      disabled={!tocavel}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.dia,
        { width: largura },
        pressed && !hoje && { backgroundColor: cores.superficie },
        hoje && { backgroundColor: cores.topo },
        hoje && pressed && { opacity: 0.7 },
      ]}
    >
      {/* No escuro, o topo quase não se separa do chão: a borda é que mostra a coluna. */}
      {hoje && esquema === 'escuro' && (
        <View testID="borda-de-hoje" style={[estilos.borda, { borderColor: cores.contorno }]} />
      )}
      <ContextoDaSuperficie value={hoje ? 'topo' : 'fundo'}>
        <Marcas marcas={marcas} tamanho={faixa.marca * doIcone} />
        <Texto estilo={hoje ? 'legendaForte' : 'legenda'} cor={hoje ? 'texto' : 'textoSecundario'}>
          {dia}
        </Texto>
        <View style={semDetalhe ? estilos.numeroSemDetalhe : estilos.numero}>
          <Texto estilo="valor" cor={semDetalhe ? 'textoSecundario' : 'texto'}>
            {numero}
          </Texto>
        </View>
        {!semDetalhe && (
          <>
            <View
              style={[
                estilos.medida,
                { height: alturaDaMedida },
                !medida && atividade && estilos.icone,
              ]}
            >
              {medida ? (
                <MedidaEmLinha
                  naFaixa
                  riscada={naoFeito(0)}
                  numero={medida.numero}
                  unidade={grande || cabeAUnidade(medida) ? medida.unidade : ''}
                />
              ) : (
                atividade && (
                  <Icone
                    nome={atividade}
                    tamanho={faixa.icone}
                    peso="bold"
                    // Não feito, esmaece junto com o nome riscado.
                    cor={naoFeito(0) ? 'contorno' : 'textoSecundario'}
                  />
                )
              )}
            </View>
            <View style={estilos.primeiroNome}>
              <Nome nome={nomes[0]} riscado={!medida && naoFeito(0)} />
            </View>
            <Nome nome={nomes[1]} riscado={naoFeito(1)} />
          </>
        )}
      </ContextoDaSuperficie>
    </Pressable>
  );
});

/**
 * Uma marca por treino, na ordem dos nomes. A do previsto deixa o lugar vazio, para a outra não
 * trocar de lado. A linha existe em todo dia, e os números ficam alinhados.
 */
function Marcas({
  marcas,
  tamanho,
}: {
  marcas: readonly (Marca | null | undefined)[];
  tamanho: number;
}) {
  return (
    <View style={[estilos.marcas, { minHeight: tamanho }]}>
      {marcas.map((marca, i) => (
        <View key={i} testID={marca ? `marca-${i}-${marca}` : undefined} style={{ width: tamanho }}>
          {marca && <MarcaDaSituacao situacao={marca} tamanho={faixa.marca} />}
        </View>
      ))}
    </View>
  );
}

/** Dezena com decimal ("12,5") enche a coluna sozinha. "min" aparece sempre. */
function cabeAUnidade({ numero, unidade }: MedidaCurta): boolean {
  return unidade !== 'km' || !/^\d{2,},/.test(numero);
}

/** O lugar do segundo nome existe sempre: a altura não muda de uma semana para outra. */
const LINHA_VAZIA = '\u00A0';

function Nome({ nome, riscado }: { nome: NomeNaFaixa | undefined; riscado: boolean }) {
  const estilo =
    nome?.tom === 'puxada' ? 'legendaForte' : nome?.estreito ? 'legendaEstreita' : 'legenda';
  const texto: ReactNode = (
    <Texto estilo={estilo} cor={COR_DO_NOME[nome?.tom ?? 'apoio']} numberOfLines={1}>
      {nome?.texto ?? LINHA_VAZIA}
    </Texto>
  );
  return (
    <View style={estilos.nome}>
      {riscado && nome ? <Riscado testID="risco-no-nome">{texto}</Riscado> : texto}
    </View>
  );
}

const estilos = StyleSheet.create({
  dia: {
    alignItems: 'center',
    paddingVertical: faixa.respiro,
    borderRadius: raio.controle,
  },
  borda: {
    ...StyleSheet.absoluteFill,
    borderRadius: raio.controle,
    borderWidth: faixa.bordaDeHoje,
  },
  marcas: { flexDirection: 'row', gap: faixa.entreMarcas, marginBottom: faixa.abaixoDasMarcas },
  numero: { marginBottom: faixa.abaixoDoNumero },
  numeroSemDetalhe: { marginBottom: faixa.acimaDoTexto },
  // Altura fixa: o ícone cresce um pouco mais que o número, e passa dela sem empurrar o nome.
  medida: { justifyContent: 'flex-end' },
  icone: { justifyContent: 'center' },
  // Passa um pouco da coluna: numa letra mais larga, o nome encosta no vizinho em vez de virar "…".
  nome: { marginHorizontal: -6 },
  primeiroNome: { marginTop: faixa.acimaDoNome },
});
