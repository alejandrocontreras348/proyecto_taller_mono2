// Genera imágenes SVG de marcador de posición (assets/img). Reemplázalas por los logos oficiales
// de cada elenco conservando el nombre del archivo, o cambia la ruta `img` en src/js/data/elencos.js.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ELENCOS } from '../src/js/data/elencos.js';
import { COLORES_ELENCO } from '../src/js/config/app.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = join(raiz, 'assets', 'img');
mkdirSync(carpeta, { recursive: true });

for (const e of ELENCOS) {
  const [fondo, texto] = COLORES_ELENCO[e.id - 1];
  writeFileSync(join(carpeta, `elenco-${e.id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="${e.nombre}">
  <rect width="400" height="300" fill="${fondo}"/>
  <circle cx="200" cy="120" r="70" fill="${texto}" opacity="0.12"/>
  <text x="200" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-size="52" font-weight="700" fill="${texto}">${e.corto.slice(0, 4).toUpperCase()}</text>
  <text x="200" y="240" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="${texto}">${e.nombre}</text>
  <text x="200" y="268" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="${texto}" opacity="0.7">Imagen de ejemplo</text>
</svg>
`);
}
writeFileSync(join(carpeta, 'banner.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 256" role="img" aria-label="Banner CCUNI">
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#4A0000"/><stop offset="1" stop-color="#800000"/></linearGradient></defs>
  <rect width="1200" height="256" fill="url(#g)"/>
  <text x="600" y="130" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" font-weight="800" fill="#D4AF37">CENTRO CULTURAL UNI</text>
  <text x="600" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#ffffff" opacity="0.85">150 años de la UNI · Elencos del CCUNI</text>
</svg>
`);
console.log(`Imágenes generadas en ${carpeta}`);
