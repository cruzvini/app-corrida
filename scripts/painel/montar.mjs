// Monta os documentos do painel do projeto (ADR 0272), prontos para gravar no artifact.
// Uso: node scripts/painel/montar.mjs <pasta-de-saida>

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const saida = process.argv[2];
if (!saida) {
  console.error('Uso: node scripts/painel/montar.mjs <pasta-de-saida>');
  process.exit(1);
}
const aqui = dirname(fileURLToPath(import.meta.url));
const pacotes = join(aqui, '../../node_modules/@expo-google-fonts');

/** Embrulha um TTF em WOFF 1.0, que é o mesmo arquivo com cada tabela comprimida. */
function woff(ttf) {
  const n = ttf.readUInt16BE(4);
  const cabecalho = Buffer.alloc(44);
  const indice = Buffer.alloc(20 * n);
  const corpo = [];
  let posicao = 44 + 20 * n;
  let tamanhoOriginal = 12 + 16 * n;
  for (let i = 0; i < n; i++) {
    const r = 12 + 16 * i;
    const inicio = ttf.readUInt32BE(r + 8);
    const tamanho = ttf.readUInt32BE(r + 12);
    const cru = ttf.subarray(inicio, inicio + tamanho);
    const menor = deflateSync(cru, { level: 9 });
    const dados = menor.length < tamanho ? menor : cru;
    ttf.copy(indice, 20 * i, r, r + 4);
    indice.writeUInt32BE(posicao, 20 * i + 4);
    indice.writeUInt32BE(dados.length, 20 * i + 8);
    indice.writeUInt32BE(tamanho, 20 * i + 12);
    ttf.copy(indice, 20 * i + 16, r + 4, r + 8);
    const folga = (4 - (dados.length % 4)) % 4;
    corpo.push(dados, Buffer.alloc(folga));
    posicao += dados.length + folga;
    tamanhoOriginal += (tamanho + 3) & ~3;
  }
  cabecalho.write('wOFF', 0, 'latin1');
  ttf.copy(cabecalho, 4, 0, 4);
  cabecalho.writeUInt32BE(posicao, 8);
  cabecalho.writeUInt16BE(n, 12);
  cabecalho.writeUInt32BE(tamanhoOriginal, 16);
  cabecalho.writeUInt16BE(1, 20);
  return Buffer.concat([cabecalho, indice, ...corpo]);
}

const fonte = (familia, peso, arquivo) => {
  const dados = woff(readFileSync(join(pacotes, arquivo))).toString('base64');
  return `@font-face{font-family:'${familia}';font-weight:${peso};font-display:swap;src:url(data:font/woff;base64,${dados}) format('woff')}`;
};
const fontes = [
  fonte('Barlow LR', 500, 'barlow/500Medium/Barlow_500Medium.ttf'),
  fonte('Barlow LR', 600, 'barlow/600SemiBold/Barlow_600SemiBold.ttf'),
  fonte('Barlow Condensed LR', 700, 'barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf'),
].join('\n');

const ler = (nome) => readFileSync(join(aqui, nome), 'utf8').replaceAll('\r\n', '\n');
const documentos = {
  ...JSON.parse(ler('dados.json')),
  'files/fontes.css': { text: fontes },
  ...Object.fromEntries(
    ['painel.css', 'dados.js', 'painel.js', 'index.html'].map((nome) => [
      `files/${nome}`,
      { text: ler(nome) },
    ]),
  ),
};

mkdirSync(saida, { recursive: true });
for (const [caminho, dados] of Object.entries(documentos)) {
  const texto = JSON.stringify(dados);
  const arquivo = join(saida, `${caminho.replaceAll('/', '__')}.json`);
  writeFileSync(arquivo, texto);
  console.log(`${caminho}\t${Buffer.byteLength(texto)} bytes\t${arquivo}`);
}
