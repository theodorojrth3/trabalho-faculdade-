const fs = require('fs');
const path = require('path');
const https = require('https');
const zlib = require('zlib');
const tar = require('tar');
const { pipeline } = require('stream');
const { promisify } = require('util');

const pipelineAsync = promisify(pipeline);

const pkg = require('../package.json');
const sqliteVersionRange = pkg.dependencies && pkg.dependencies.sqlite3;
const electronVersionRange =
  (pkg.devDependencies && pkg.devDependencies.electron) ||
  (pkg.dependencies && pkg.dependencies.electron);

function extractVersion(range, name) {
  if (!range) {
    throw new Error(`Não foi possível encontrar a versão de ${name} no package.json`);
  }
  const match = range.match(/\d+\.\d+\.\d+/);
  if (!match) {
    throw new Error(`Formato de versão inválido para ${name}: ${range}`);
  }
  return match[0];
}

async function downloadAndExtract(url, destDir) {
  const headers = { 'User-Agent': 'sqlite3-downloader' };
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers }, async (res) => {
        try {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            await downloadAndExtract(res.headers.location, destDir);
            return resolve();
          }
          if (res.statusCode !== 200) {
            res.resume();
            return reject(
              new Error(`Falha ao baixar ${url} (status ${res.statusCode || 'desconhecido'})`)
            );
          }
          await pipelineAsync(res, zlib.createGunzip(), tar.x({ cwd: destDir }));
          resolve();
        } catch (err) {
          reject(err);
        }
      })
      .on('error', reject);
  });
}

async function ensureBindings() {
  const sqliteVersion = extractVersion(sqliteVersionRange, 'sqlite3');
  const electronVersion = extractVersion(electronVersionRange, 'electron');

  const nodeAbi = require('node-abi');
  const electronAbi = nodeAbi.getAbi(electronVersion, 'electron');

  const availableNapiVersions = [6, 3];
  const hostNapi = Number(process.versions.napi || 0);
  const napiVersion =
    availableNapiVersions.find((version) => hostNapi >= version) ||
    availableNapiVersions[availableNapiVersions.length - 1];

  const platform = process.platform;
  const arch = process.arch;
  const sqliteRoot = path.resolve(__dirname, '..', 'node_modules', 'sqlite3');

  if (!fs.existsSync(sqliteRoot)) {
    console.warn('[sqlite-setup] sqlite3 não está instalado. Pulando.');
    return;
  }

  const releaseDir = path.join(sqliteRoot, 'build', 'Release');
  const releaseBinary = path.join(releaseDir, 'node_sqlite3.node');

  if (!fs.existsSync(releaseBinary)) {
    fs.mkdirSync(releaseDir, { recursive: true });
    const assetName = `sqlite3-v${sqliteVersion}-napi-v${napiVersion}-${platform}-${arch}.tar.gz`;
    const url = `https://github.com/TryGhost/node-sqlite3/releases/download/v${sqliteVersion}/${assetName}`;
    console.log(`[sqlite-setup] Baixando binário pré-compilado: ${assetName}`);
    await downloadAndExtract(url, sqliteRoot);
    if (!fs.existsSync(releaseBinary)) {
      throw new Error('O download foi concluído, mas o arquivo node_sqlite3.node não foi encontrado.');
    }
  } else {
    console.log('[sqlite-setup] Binário existente encontrado em build/Release');
  }

  const bindingRoot = path.join(sqliteRoot, 'lib', 'binding');
  const targets = [
    path.join(bindingRoot, `node-v${electronAbi}-${platform}-${arch}`),
    path.join(bindingRoot, `napi-v${napiVersion}-${platform}-${arch}`)
  ];

  for (const targetDir of targets) {
    fs.mkdirSync(targetDir, { recursive: true });
    const dest = path.join(targetDir, 'node_sqlite3.node');
    fs.copyFileSync(releaseBinary, dest);
  }

  console.log(
    `[sqlite-setup] Binário copiado para as pastas de bindings (ABI Electron ${electronAbi}, N-API ${napiVersion}).`
  );
}

ensureBindings().catch((error) => {
  console.error('[sqlite-setup] Falha ao preparar o sqlite3:', error.message);
  process.exitCode = 1;
});
