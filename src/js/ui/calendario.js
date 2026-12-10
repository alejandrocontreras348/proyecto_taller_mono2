import { h, $, montar } from './dom.js';
import { DIAS, COLORES_ELENCO } from '../config/app.js';
import { ELENCOS } from '../data/elencos.js';
import { aMinutos, aHora, bloqueAIntervalo, sesionAIntervalo } from '../core/horario.js';

const PASO = 30;

/** Dibuja el horario semanal de ensayos y, en gris, las clases del alumno. */
export function dibujarCalendario(idsElencos, bloquesClases) {
  const calendario = $('#horario-elencos');
  const leyenda = $('#horario-elencos-leyenda');
  const elencos = ELENCOS.filter(e => idsElencos.includes(e.id));
  const clases = bloquesClases.map(bloqueAIntervalo).filter(Boolean);

  const ivs = [...elencos.flatMap(e => e.sesiones.map(sesionAIntervalo)), ...clases];
  const inicio = Math.min(16 * 60, ...ivs.map(i => Math.floor(i.ini / 60) * 60));
  const fin = Math.max(22 * 60, ...ivs.map(i => Math.ceil(i.fin / 60) * 60));
  const filas = (fin - inicio) / PASO;
  const fila = min => 2 + (min - inicio) / PASO;
  calendario.style.gridTemplateRows = `44px repeat(${filas}, 32px) 24px`;

  const nodos = [];
  ['Hora', ...DIAS].forEach((dia, c) => nodos.push(h('div', { class: 'horario-dia', style: { gridColumn: c + 1, gridRow: 1 } }, dia)));

  for (let min = inicio; min <= fin; min += PASO) {
    if (min % 60 === 0) nodos.push(h('div', { class: 'horario-hora', style: { gridColumn: 1, gridRow: fila(min) } }, aHora(min)));
    if (min === fin) break;
    DIAS.forEach((_, i) => nodos.push(h('div', { class: 'horario-celda', 'aria-hidden': 'true', style: { gridColumn: i + 2, gridRow: fila(min) } })));
  }

  for (const c of clases) {
    const col = DIAS.indexOf(c.dia);
    if (col < 0) continue;
    nodos.push(h('div', { class: 'horario-clase', 'aria-label': `Clase, ${c.dia}, de ${aHora(c.ini)} a ${aHora(c.fin)}`, style: { gridColumn: col + 2, gridRow: `${fila(c.ini)} / ${fila(c.fin)}` } }, 'Clase'));
  }

  const chips = [];
  for (const e of elencos) {
    const [fondo, color] = COLORES_ELENCO[e.id - 1];
    chips.push(h('span', { class: 'px-3 py-1 rounded-full text-xs font-bold', style: { backgroundColor: fondo, color } }, e.nombre));
    for (const s of e.sesiones) {
      const col = DIAS.indexOf(s.dia);
      const iv = sesionAIntervalo(s);
      nodos.push(h('div', {
        class: 'horario-ensayo', 'aria-label': `${e.nombre}, ${s.dia}, de ${s.inicio} a ${s.fin}`,
        style: { backgroundColor: fondo, color, borderColor: color, gridColumn: col + 2, gridRow: `${fila(iv.ini)} / ${fila(iv.fin)}` }
      }, h('strong', null, e.nombre), h('span', null, `${s.inicio} – ${s.fin}`)));
    }
  }
  if (clases.length) chips.push(h('span', { class: 'px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-600' }, 'Mis clases'));

  montar(calendario, nodos);
  montar(leyenda, chips);
}
