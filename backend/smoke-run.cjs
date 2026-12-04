// Menjalankan seluruh smoke test terhadap server sementara.
const { spawn } = require('child_process');
const path = require('path');

const PORT = process.env.PORT || 3000;
const BASE = `http://localhost:${PORT}/`;

const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  cwd: __dirname,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, PORT: String(PORT) }
});

let serverLog = '';
let serverExited = false;
server.stdout.on('data', (chunk) => {
  serverLog += chunk;
});
server.stderr.on('data', (chunk) => {
  serverLog += chunk;
  process.stderr.write(chunk);
});
const exited = new Promise((resolve) => {
  server.on('exit', (code) => {
    serverExited = true;
    resolve(code);
  });
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (serverExited) throw new Error(`Server berhenti sebelum siap.\n${serverLog}`);
    try {
      const response = await fetch(BASE);
      if (response.status === 200) return;
    } catch {
      /* server belum menerima koneksi */
    }
    await wait(250);
  }
  throw new Error(`Server tidak siap dalam ${timeoutMs} ms.\n${serverLog}`);
}

function runScript(file) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(__dirname, file)], {
      cwd: __dirname,
      stdio: 'inherit'
    });
    child.on('exit', (code) => resolve(code ?? 1));
  });
}

(async () => {
  let code = 0;
  try {
    await waitForServer();
    for (const file of ['smoke-roles.mjs', 'smoke-accounts.mjs', 'smoke-clean.cjs']) {
      code = await runScript(file);
      if (code !== 0) break;
    }
  } catch (error) {
    console.error(error.message);
    code = 1;
  } finally {
    server.kill('SIGTERM');
    await Promise.race([exited, wait(3000)]);
  }
  process.exit(code);
})();
