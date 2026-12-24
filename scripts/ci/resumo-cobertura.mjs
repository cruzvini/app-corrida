// Escreve em Markdown a cobertura de cada pacote, para o resumo da CI (ADR 0267).
// Uso: node scripts/ci/resumo-cobertura.mjs, depois do `npm run test:unit`.
//
// Lê o coverage/coverage-summary.json e os mínimos do jest.config.js. Quem reprova a CI é o Jest
// (ADR 0124): aqui os números só ficam à vista.
import { existsSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';

import config from '../../jest.config.js';

const ARQUIVO = 'coverage/coverage-summary.json';

console.log('## Cobertura dos testes unitários\n');
if (!existsSync(ARQUIVO)) {
  console.log('Sem números: os testes pararam antes de medir a cobertura.');
  process.exit(0);
}

const arquivos = Object.entries(JSON.parse(readFileSync(ARQUIVO, 'utf8')))
  .filter(([caminho]) => caminho !== 'total')
  .map(([caminho, medida]) => [relative('.', caminho).replaceAll('\\', '/'), medida]);

/** Soma os arquivos da pasta, como o Jest faz com o mínimo de uma pasta. */
const porcentagem = (pasta, tipo) => {
  const daPasta = arquivos.filter(([caminho]) => caminho.startsWith(pasta));
  const soma = (campo) => daPasta.reduce((total, [, medida]) => total + medida[tipo][campo], 0);
  return soma('total') === 0 ? 100 : (100 * soma('covered')) / soma('total');
};

console.log('| Pacote | Linhas | Branches | Mínimo | |');
console.log('| --- | ---: | ---: | ---: | --- |');
for (const [chave, minimo] of Object.entries(config.coverageThreshold)) {
  if (chave === 'global') continue;
  const pasta = chave.replace(/^\.\//, '');
  const linhas = porcentagem(pasta, 'lines');
  const branches = porcentagem(pasta, 'branches');
  const passa = linhas >= minimo.lines && branches >= minimo.branches;
  // Para baixo, para 89,96% não aparecer como 90,0% num check que reprovou.
  const texto = (valor) => `${(Math.floor(valor * 10) / 10).toFixed(1).replace('.', ',')}%`;
  console.log(
    `| ${pasta.replace(/\/src\/$/, '')} | ${texto(linhas)} | ${texto(branches)} | ${minimo.lines}% | ${passa ? '✅' : '❌'} |`,
  );
}
