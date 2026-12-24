import * as esbuild from 'esbuild';
import { cpSync, mkdirSync, copyFileSync } from 'node:fs';
const out = '../store', dev = process.argv.includes('--dev'), watch = process.argv.includes('--watch');
mkdirSync(`${out}/fonts`, { recursive: true });
const f = 'node_modules/@fontsource-variable';
for (const s of ['latin', 'latin-ext']) {
  copyFileSync(`${f}/anybody/files/anybody-${s}-wdth-normal.woff2`, `${out}/fonts/anybody-${s}.woff2`);
  copyFileSync(`${f}/instrument-sans/files/instrument-sans-${s}-wght-normal.woff2`, `${out}/fonts/instrument-${s}.woff2`);
}
copyFileSync('src/index.html', `${out}/index.html`);
const ortak = { bundle: true, format: 'esm', target: 'es2022', loader: { '.glsl': 'text', '.json': 'json' }, external: ['*.woff2', '*.webp'], logLevel: 'info', legalComments: 'none' };
const app = { ...ortak, entryPoints: { app: 'src/main.ts', style: 'src/style.css' }, outdir: out, minify: !watch };
if (dev) await esbuild.build({ ...ortak, entryPoints: ['tools/render.ts'], outfile: '/tmp/render/render.js' });
else if (watch) await (await esbuild.context(app)).watch();
else await esbuild.build(app);
