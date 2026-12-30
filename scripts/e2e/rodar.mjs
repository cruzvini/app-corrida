// Roda os testes E2E com o Maestro num emulador Android já ligado (ADRs 0120 e 0273).
// Uso: npm run test:e2e
//
// Instala o Expo Go se faltar, sobe o Metro numa porta só dele, confere que o pacote compila e chama
// o Maestro. Se falhar, tenta mais uma vez (ADR 0123).
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';

const RAIZ = join(import.meta.dirname, '..', '..');
const APP = join(RAIZ, 'apps', 'mobile');
const CACHE = join(RAIZ, 'node_modules', '.cache', 'expo-go');
/** Fora da 8081, para não brigar com o Metro de quem está desenvolvendo. */
const PORTA = 8099;
const METRO = `http://127.0.0.1:${PORTA}`;
const EXPO_GO = 'host.exp.exponent';
const TENTATIVAS = 2;
const NO_WINDOWS = process.platform === 'win32';
const NA_CI = process.env.GITHUB_ACTIONS === 'true';

const requireDoApp = createRequire(join(APP, 'package.json'));

class Falha extends Error {}

/** O `adb` do SDK do Android ou, sem o ANDROID_HOME, o do PATH. */
function caminhoDoAdb() {
  const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT;
  const doSdk = sdk && join(sdk, 'platform-tools', NO_WINDOWS ? 'adb.exe' : 'adb');
  return doSdk && existsSync(doSdk) ? doSdk : 'adb';
}

const ADB = caminhoDoAdb();
const adb = (...args) => execFileSync(ADB, args, { encoding: 'utf8' });

/** Só emulador: o fluxo apaga os dados do Expo Go, e num celular isso levaria o plano da pessoa. */
function acharEmulador() {
  let lista;
  try {
    lista = adb('devices');
  } catch {
    throw new Falha('Não achei o adb. Instale o Android Studio e defina o ANDROID_HOME.');
  }
  const emulador = lista.match(/^(emulator-\d+)\s+device$/m)?.[1];
  if (!emulador) throw new Falha('Nenhum emulador Android ligado. Abra um e rode de novo.');
  return emulador;
}

function conferirMaestro() {
  const { status } = spawnSync('maestro --version', { shell: true, stdio: 'ignore' });
  if (status !== 0) {
    throw new Falha('Não achei o Maestro. Como instalar: https://docs.maestro.dev');
  }
}

/** Instala o Expo Go que a Expo publica para o SDK do projeto, se o emulador não tiver essa versão. */
async function prepararExpoGo(emulador) {
  const { version } = requireDoApp('expo/package.json');
  const sdk = `${version.split('.')[0]}.0.0`;
  const resposta = await fetch('https://api.expo.dev/v2/versions/latest');
  if (!resposta.ok) throw new Falha(`A Expo não disse qual é o Expo Go (${resposta.status}).`);
  const publicado = (await resposta.json()).data?.sdkVersions?.[sdk];
  if (!publicado?.androidClientUrl) throw new Falha(`Não há Expo Go para o SDK ${sdk}.`);

  const instalado = adb('-s', emulador, 'shell', `dumpsys package ${EXPO_GO}`);
  const versao = instalado.match(/versionName=(\S+)/)?.[1];
  if (versao && versao === publicado.androidClientVersion) return;

  const apk = join(CACHE, `${publicado.androidClientVersion ?? sdk}.apk`);
  if (!existsSync(apk)) {
    console.log(`Baixando o Expo Go do SDK ${sdk}...`);
    const arquivo = await fetch(publicado.androidClientUrl);
    if (!arquivo.ok) throw new Falha(`O download do Expo Go falhou (${arquivo.status}).`);
    mkdirSync(CACHE, { recursive: true });
    // Com outro nome até terminar: um download pela metade não vira cache.
    writeFileSync(`${apk}.parte`, Buffer.from(await arquivo.arrayBuffer()));
    renameSync(`${apk}.parte`, apk);
  }
  console.log('Instalando o Expo Go no emulador...');
  adb('-s', emulador, 'install', '-r', '-d', '-g', apk);
}

const metroNoAr = () =>
  fetch(`${METRO}/status`)
    .then((resposta) => resposta.text())
    .then((texto) => texto.includes('running'))
    .catch(() => false);

async function subirMetro() {
  if (await metroNoAr()) {
    throw new Falha(`A porta ${PORTA} já está em uso. Feche o outro test:e2e e rode de novo.`);
  }
  const cli = requireDoApp.resolve('expo/bin/cli');
  const opcoes = ['--localhost', '--port', String(PORTA), '--no-dev', '--minify'];
  const metro = spawn(process.execPath, [cli, 'start', ...opcoes], {
    cwd: APP,
    // Sem perguntas, sem vigiar os arquivos e sem falar com os servidores da Expo.
    env: { ...process.env, CI: '1', EXPO_OFFLINE: '1', EXPO_NO_TELEMETRY: '1' },
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  for (let segundos = 0; segundos < 90; segundos += 1) {
    if (metro.exitCode !== null) throw new Falha('O Metro parou antes de responder.');
    if (await metroNoAr()) return metro;
    await esperar(1000);
  }
  metro.kill();
  throw new Falha('O Metro não respondeu em 90 segundos.');
}

/** Compila antes de abrir o app: um erro de código aparece aqui, e o app abre com tudo pronto. */
async function compilar() {
  console.log('Compilando o app...');
  const manifesto = await fetch(METRO, {
    headers: { 'expo-platform': 'android', accept: 'application/expo+json,application/json' },
  }).then((resposta) => resposta.json());
  const pacote = await fetch(manifesto.launchAsset.url);
  const texto = await pacote.text();
  if (!pacote.ok) throw new Falha(`O app não compilou:\n${texto.slice(0, 2000)}`);
}

/** O Maestro no Windows é um .bat, que só abre pelo shell. Nenhum argumento tem espaço. */
function rodarMaestro(emulador, tentativa) {
  const saida = `test-results/e2e/tentativa-${tentativa}`;
  const comando = [
    `maestro --device ${emulador} test`,
    `-e URL=exp://127.0.0.1:${PORTA}`,
    `--test-output-dir ${saida} --debug-output ${saida} --flatten-debug-output`,
    'tests/e2e',
  ].join(' ');
  const { status } = spawnSync(comando, {
    cwd: RAIZ,
    shell: true,
    stdio: 'inherit',
    env: { ...process.env, MAESTRO_CLI_NO_ANALYTICS: '1' },
  });
  return status === 0;
}

/** O que estava na tela e os erros do app, no próprio log: o motivo aparece sem baixar as capturas. */
function mostrarFalha(emulador) {
  const pedir = (...args) => {
    try {
      return adb('-s', emulador, ...args);
    } catch (erro) {
      return `(sem resposta do emulador: ${erro.message})`;
    }
  };
  const tela = pedir('exec-out', 'uiautomator', 'dump', '/dev/tty');
  const nomes = [...tela.matchAll(/ (?:text|resource-id|content-desc)="([^"]+)"/g)];
  console.log('Na tela:', [...new Set(nomes.map(([, nome]) => nome))].join(' | ') || tela);
  const erros = pedir('logcat', '-d', '-t', '40', '-s', 'ReactNativeJS:W', 'AndroidRuntime:E');
  console.log(`Erros do app:\n${erros}`);
}

async function rodar() {
  const emulador = acharEmulador();
  conferirMaestro();
  rmSync(join(RAIZ, 'test-results', 'e2e'), { recursive: true, force: true });
  await prepararExpoGo(emulador);
  const metro = await subirMetro();
  try {
    await compilar();
    // O 127.0.0.1 do emulador passa a ser o deste computador: nada sai para a rede.
    adb('-s', emulador, 'reverse', `tcp:${PORTA}`, `tcp:${PORTA}`);
    for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa += 1) {
      if (rodarMaestro(emulador, tentativa)) {
        if (tentativa > 1) {
          const aviso = 'O E2E só passou na segunda tentativa. Se repetir, o teste está instável.';
          console.log(NA_CI ? `::warning::${aviso}` : aviso);
        }
        return;
      }
      mostrarFalha(emulador);
    }
    throw new Falha('O E2E falhou nas duas tentativas. Capturas e registros em test-results/e2e.');
  } finally {
    metro.kill();
  }
}

try {
  await rodar();
  console.log('E2E passou.');
} catch (erro) {
  console.error(erro instanceof Falha ? erro.message : erro);
  process.exitCode = 1;
}
