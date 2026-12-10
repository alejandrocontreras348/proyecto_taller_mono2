// Prueba de usabilidad integrada (Monografía 02, §4.1: eficacia, eficiencia y satisfacción).
// Guía de 3 tareas (Monografía 01, Anexo C) con cronómetro; guarda solo tiempos, errores y una calificación.
import { h, $, montar, icono } from './dom.js';
import { repos } from '../core/repos.js';
import { bus } from '../core/eventos.js';
import { TAREAS_USABILIDAD, CRITERIOS_CALIDAD } from '../data/calidad.js';
import { fechaISO, limpiarTexto } from '../core/validadores.js';
import { funcionActiva } from '../core/funciones.js';
import { toast } from './toast.js';

let temporizador = null;
let calificacion = 0;
let fase = 'tareas'; // 'tareas' | 'calificar'

const nuevaSesion = () => ({
  id: `U${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  inicio: Date.now(),
  tareas: Object.fromEntries(TAREAS_USABILIDAD.map(t => [t.id, { ok: false, ms: null }])),
  tiempoArmarHorarioMs: null,
  errores: 0
});

export const pruebaActiva = () => repos.usabilidad.get().activa;

function marcarTarea(id, condicion = true) {
  const activa = pruebaActiva();
  if (!activa || !condicion || activa.tareas[id].ok) return;
  repos.usabilidad.update(u => {
    const t = u.activa.tareas[id];
    t.ok = true;
    t.ms = Date.now() - u.activa.inicio;
    if (id === 't2') u.activa.tiempoArmarHorarioMs = t.ms; // armar un horario con 2 talleres: desde el inicio hasta elegirlos
  });
  dibujarPanel();
}

export function iniciarPrueba() {
  if (!funcionActiva('usabilidad')) { toast('La prueba de usabilidad está desactivada.', 'aviso'); return; }
  if (!pruebaActiva()) repos.usabilidad.update(u => { u.activa = nuevaSesion(); });
  fase = 'tareas';
  calificacion = 0;
  dibujarPanel();
}

function terminar() { fase = 'calificar'; dibujarPanel(); }

function cancelar() {
  if (!confirm('¿Cancelar la prueba? No se guardará ningún resultado.')) return;
  repos.usabilidad.update(u => { u.activa = null; });
  dibujarPanel();
}

function guardar(comentario) {
  if (!calificacion) { toast('Elige una calificación de 1 a 5.', 'error'); return; }
  const a = pruebaActiva();
  repos.usabilidad.update(u => {
    u.sesiones.push({ id: a.id, fecha: fechaISO(), tareas: a.tareas, tiempoArmarHorarioMs: a.tiempoArmarHorarioMs, calificacion, errores: a.errores, duracionMs: Date.now() - a.inicio, comentario: limpiarTexto(comentario).slice(0, 200) });
    u.activa = null;
  });
  toast('¡Gracias! Tu resultado anónimo quedó registrado.', 'ok');
  fase = 'tareas';
  dibujarPanel();
}

const mmss = ms => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

export function dibujarPanel() {
  const panel = $('#panel-usabilidad');
  clearInterval(temporizador);
  const a = pruebaActiva();
  panel.classList.toggle('hidden', !a);
  if (!a) return;

  const hechas = Object.values(a.tareas).filter(t => t.ok).length;
  if (hechas === TAREAS_USABILIDAD.length && fase === 'tareas') fase = 'calificar';

  if (fase === 'calificar') {
    const comentario = h('input', { id: 'us-comentario', type: 'text', class: 'campo', maxlength: 200, placeholder: 'Comentario opcional (sin datos personales)' });
    montar(panel,
      h('h5', { class: 'font-black text-gray-900 mb-1' }, 'Tu opinión'),
      h('p', { class: 'text-xs text-gray-600 mb-3' }, `Tareas completadas: ${hechas}/${TAREAS_USABILIDAD.length}. ¿Qué tan útil te resultó la herramienta? (1 = nada, 5 = muy útil)`),
      h('div', { class: 'flex gap-2 mb-3', role: 'radiogroup', 'aria-label': 'Utilidad de 1 a 5' }, [1, 2, 3, 4, 5].map(n => h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(calificacion === n), 'aria-label': `${n} de 5`,
        class: `w-10 h-10 rounded-full border-2 font-black ${calificacion === n ? 'bg-uni-maroon text-white border-uni-maroon' : 'bg-white text-gray-700 border-gray-300 hover:border-uni-maroon'}`,
        onclick: () => { calificacion = n; dibujarPanel(); } }, n))),
      comentario,
      h('div', { class: 'flex gap-2 mt-3' }, h('button', { type: 'button', class: 'btn', onclick: () => guardar(comentario.value) }, 'Guardar'), h('button', { type: 'button', class: 'btn btn-claro', onclick: () => { fase = 'tareas'; dibujarPanel(); } }, 'Volver')));
    return;
  }

  const reloj = h('span', { class: 'font-mono text-sm font-bold text-uni-maroon', 'aria-label': 'Tiempo transcurrido' }, mmss(Date.now() - a.inicio));
  montar(panel,
    h('div', { class: 'flex items-center justify-between mb-1' }, h('h5', { class: 'font-black text-gray-900' }, icono('fa-solid fa-flask text-uni-maroon', 'mr-2'), 'Prueba de usabilidad'), reloj),
    h('p', { class: 'text-[11px] text-gray-500 mb-3' }, 'Se miden tiempos y errores; no se guardan datos personales.'),
    h('ol', { class: 'space-y-2 mb-3' }, TAREAS_USABILIDAD.map(t => h('li', { class: 'flex gap-2 text-xs', 'data-tarea': t.id, 'data-ok': String(a.tareas[t.id].ok) },
      icono(a.tareas[t.id].ok ? 'fa-solid fa-circle-check text-emerald-600' : 'fa-regular fa-circle text-gray-400', 'mt-0.5'),
      h('div', null, h('p', { class: `font-bold ${a.tareas[t.id].ok ? 'text-emerald-700' : 'text-gray-900'}` }, t.titulo), h('p', { class: 'text-gray-500' }, t.ayuda))))),
    h('p', { class: 'text-[10px] text-gray-400 mb-3' }, `Meta de eficiencia: armar el horario con 2 talleres en ${CRITERIOS_CALIDAD.eficiencia.umbral / 60} min o menos. Errores: ${a.errores}.`),
    h('div', { class: 'flex gap-2' }, h('button', { type: 'button', class: 'btn', onclick: terminar }, 'Terminar'), h('button', { type: 'button', class: 'btn btn-claro', onclick: cancelar }, 'Cancelar')));
  temporizador = setInterval(() => { reloj.textContent = mmss(Date.now() - a.inicio); }, 1000);
}

export function iniciarUsabilidad() {
  bus.on('horario:analizado', bloques => marcarTarea('t1', bloques.length > 0));
  bus.on('seleccion:confirmada', ids => marcarTarea('t2', ids.length >= 2));
  bus.on('asistencia:registrada', () => marcarTarea('t3'));
  bus.on('ui:error', () => {
    if (!pruebaActiva()) return;
    repos.usabilidad.update(u => { u.activa.errores = (u.activa.errores || 0) + 1; });
  });
  document.addEventListener('usabilidad:iniciar', iniciarPrueba);
  $('#btnIniciarPrueba').addEventListener('click', iniciarPrueba);
  dibujarPanel();
}
