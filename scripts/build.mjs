// Build estático: copia cada demo y _base a dist/ (sin BRIEF.md) y genera un índice privado.
import { cp, mkdir, readdir, rm, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const raiz = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dist = raiz + 'dist/';
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const entradas = await readdir(raiz, { withFileTypes: true });
const demos = entradas.filter(e => e.isDirectory() && existsSync(raiz + e.name + '/index.html') && !e.name.startsWith('_') && !['dist','node_modules','scripts'].includes(e.name)).map(e => e.name).sort();

await cp(raiz + '_base', dist + '_base', { recursive: true, filter: s => !/\.md$/.test(s) });
const items = [];
for (const d of demos) {
  await cp(raiz + d, dist + d, { recursive: true, filter: s => !/BRIEF\.md$/.test(s) });
  const t = (await readFile(raiz + d + '/index.html', 'utf8')).match(/<title>([^<]*)<\/title>/)?.[1] ?? d;
  items.push(`<li><a href="${d}/">${t}</a></li>`);
}
await writeFile(dist + 'index.html', `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Propuestas de diseño | FS Orbit</title><style>body{font:1.125rem/1.6 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem}a{display:inline-block;padding:.6rem 0}</style></head><body><h1>Propuestas de diseño</h1><p>Borradores privados preparados por FS Orbit. No son sitios oficiales.</p><ul>${items.join('')}</ul></body></html>`);
await writeFile(dist + 'robots.txt', 'User-agent: *\nDisallow: /\n');
await writeFile(dist + '.nojekyll', '');
console.log(`Build listo: ${demos.length} demos en dist/`);
