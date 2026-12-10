// Lógica pura de horarios y cruces. Sin DOM ni almacenamiento: se prueba con node --test.
import { DURACION_BLOQUE_MIN } from '../config/app.js';

export const aMinutos = hhmm => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const aHora = min => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Convierte «Lunes-08:00» en {dia, ini, fin} (minutos). Devuelve null si el formato no es válido. */
export function bloqueAIntervalo(bloque) {
  if (typeof bloque !== 'string') return null;
  const i = bloque.indexOf('-');
  if (i < 1) return null;
  const dia = bloque.slice(0, i);
  const hora = bloque.slice(i + 1);
  if (!/^\d{2}:\d{2}$/.test(hora)) return null;
  const ini = aMinutos(hora);
  return { dia, ini, fin: ini + DURACION_BLOQUE_MIN, bloque };
}

export const sesionAIntervalo = s => ({ dia: s.dia, ini: aMinutos(s.inicio), fin: aMinutos(s.fin) });

/** Dos intervalos se cruzan si son del mismo día y se superponen (tocarse en el borde NO es cruce). */
export const solapan = (a, b) => a.dia === b.dia && a.ini < b.fin && b.ini < a.fin;

export function cruceConClases(elenco, bloques) {
  const clases = [...bloques].map(bloqueAIntervalo).filter(Boolean);
  const hallados = [];
  for (const sesion of elenco.sesiones) {
    const iv = sesionAIntervalo(sesion);
    for (const clase of clases) if (solapan(iv, clase)) hallados.push({ sesion, clase: clase.bloque });
  }
  return hallados;
}

export function cruceEntreElencos(a, b) {
  const hallados = [];
  for (const sa of a.sesiones) {
    for (const sb of b.sesiones) if (solapan(sesionAIntervalo(sa), sesionAIntervalo(sb))) hallados.push({ a: sa, b: sb });
  }
  return hallados;
}

/**
 * Estado de un elenco para el alumno. Prioridad: cruce con clases > cruce con otro elenco elegido
 * > seleccionado > libre.
 */
export function evaluarElenco(elenco, { bloques = [], seleccionados = [], catalogo = [] } = {}) {
  const sel = new Set(seleccionados);
  const conClases = cruceConClases(elenco, bloques);
  if (conClases.length) return { estado: 'cruce-clases', detalles: conClases };
  if (!sel.has(elenco.id)) {
    const detalles = [];
    for (const id of sel) {
      const otro = catalogo.find(e => e.id === id);
      if (otro && otro.id !== elenco.id) {
        const c = cruceEntreElencos(elenco, otro);
        if (c.length) detalles.push({ con: otro.id, cruces: c });
      }
    }
    if (detalles.length) return { estado: 'cruce-elenco', detalles };
  }
  return { estado: sel.has(elenco.id) ? 'seleccionado' : 'libre', detalles: [] };
}

/**
 * Quita de una selección los elencos que ya no son compatibles (por ejemplo, tras editar el horario
 * de clases). Conserva el orden y devuelve el motivo de cada retiro.
 */
export function sanearSeleccion(ids, bloques, catalogo) {
  const validos = [];
  const removidos = [];
  for (const id of ids) {
    const elenco = catalogo.find(e => e.id === id);
    if (!elenco) { removidos.push({ id, motivo: 'no existe en el catálogo' }); continue; }
    if (cruceConClases(elenco, bloques).length) { removidos.push({ id, motivo: 'cruce con tus clases' }); continue; }
    const otro = validos.map(v => catalogo.find(e => e.id === v)).find(o => cruceEntreElencos(elenco, o).length);
    if (otro) { removidos.push({ id, motivo: `cruce con ${otro.nombre}` }); continue; }
    validos.push(id);
  }
  return { validos, removidos };
}

/** «Miércoles, Viernes y Sábado 6:00 PM - 9:00 PM» a partir de las sesiones. */
export function formatearHorario(sesiones) {
  const h12 = hhmm => {
    const [h, m] = hhmm.split(':').map(Number);
    return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };
  const grupos = new Map();
  for (const s of sesiones) {
    const clave = `${s.inicio}-${s.fin}`;
    if (!grupos.has(clave)) grupos.set(clave, { dias: [], inicio: s.inicio, fin: s.fin });
    grupos.get(clave).dias.push(s.dia);
  }
  return [...grupos.values()].map(g => {
    const dias = g.dias.length > 1 ? `${g.dias.slice(0, -1).join(', ')} y ${g.dias.at(-1)}` : g.dias[0];
    return `${dias} ${h12(g.inicio)} - ${h12(g.fin)}`;
  }).join('; ');
}

export const diasDeEnsayo = elenco => [...new Set(elenco.sesiones.map(s => s.dia))];
