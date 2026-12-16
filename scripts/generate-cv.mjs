// Gera public/cv-pt.pdf e public/cv-en.pdf a partir das páginas /pt/cv e /cv do site.
// Uso: npm run cv   (faz o build, serve a pasta dist e imprime cada página num Chrome/Edge sem interface)
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const dist = 'dist';
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error('Chrome/Edge não encontrado. Defina CHROME_PATH com o caminho do executável.');
  process.exit(1);
}

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = join(dist, normalize(path));
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();

mkdirSync('public', { recursive: true });
// Perfil temporário: sem isso, um Chrome/Edge já aberto intercepta o comando e nenhum PDF é gerado
const profile = mkdtempSync(join(tmpdir(), 'cv-browser-'));
try {
  for (const [lang, path] of [['pt', '/pt/cv/'], ['en', '/cv/']]) {
    const out = `public/cv-${lang}.pdf`;
    rmSync(out, { force: true });
    const child = spawn(browser, [
      '--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--no-first-run', '--no-pdf-header-footer',
      `--print-to-pdf=${resolve(out)}`, `http://127.0.0.1:${port}${path}`,
    ], { stdio: 'ignore' });
    // O Chrome/Edge às vezes não encerra sozinho depois de salvar: espera o PDF aparecer e fecha o navegador
    for (let i = 0; i < 300 && !existsSync(out); i++) await new Promise((r) => setTimeout(r, 200));
    await new Promise((r) => setTimeout(r, 500));
    if (process.platform === 'win32') {
      try { execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
    } else child.kill();
    if (!existsSync(out)) throw new Error(`PDF não gerado: ${out}`);
    if (existsSync(dist)) copyFileSync(out, join(dist, `cv-${lang}.pdf`));
    console.log(`ok: ${out}`);
  }
} finally {
  server.close();
  rmSync(profile, { recursive: true, force: true });
}

