// Build estático: copia cada demo y _base a dist/ (sin BRIEF.md) y genera un índice privado.
import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';

const raiz = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dist = raiz + 'dist/';
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

// Lista explícita: el repo es público y esta carpeta también guarda demos de prospectos.
const demos = [
  'ad-hoc-abogados', 'atyco', 'clarity', 'dentology', 'hotel-las-gardenias', 'karina-diaz', 'karol-guzman', 'lenin-garate', 'medifit',
  'Dentoline', 'cb-dental', 'hostal-pichincha', 'hostal-turista-del-mundo', 'mundo-dent',
];

await cp(raiz + '_base', dist + '_base', { recursive: true, filter: s => !/(\.md|consulta\.js|escena3d\.js|movimiento\.(js|css))$/.test(s) });
// Dirección pública. Al activar el dominio propio, basta con cambiar SITIO: aquí se corrigen enlaces y vistas previas.
const ORIGEN = 'https://xsavier69.github.io/fsorbit-demos';
const SITIO = process.env.SITIO || ORIGEN;
// En la dirección que reciben los clientes, la portada no lista las demás propuestas.
const items = [];
for (const d of demos) {
  await cp(raiz + d, dist + d, { recursive: true, filter: s => !/(\.md|[\\/]base\.css)$/.test(s) });
  if (SITIO !== ORIGEN) await writeFile(`${dist}${d}/index.html`, (await readFile(`${dist}${d}/index.html`, 'utf8')).replaceAll(ORIGEN, SITIO));
  const t = (await readFile(raiz + d + '/index.html', 'utf8')).match(/<title>([^<]*)<\/title>/)?.[1] ?? d;
  items.push(`<li><a href="${d}/">${t}</a></li>`);
}
await writeFile(dist + 'index.html', `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Propuestas de diseño | FS Orbit</title><style>body{font:1.125rem/1.6 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem}a{display:inline-block;padding:.6rem 0}</style></head><body><h1>Propuestas de diseño</h1><p>Borradores privados preparados por <a href="https://fsorbit.com">FS Orbit</a>. No son sitios oficiales.</p>${SITIO === ORIGEN ? `<ul>${items.join('')}</ul>` : ''}</body></html>`);
await writeFile(dist + 'robots.txt', 'User-agent: *\nDisallow: /\n');
await writeFile(dist + '.nojekyll', '');
console.log(`Build listo: ${demos.length} demos en dist/`);
