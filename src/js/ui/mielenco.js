import { h, $, montar } from './dom.js';
import { ELENCOS, buscarElenco } from '../data/elencos.js';
import { repos } from '../core/repos.js';
import { bus } from '../core/eventos.js';
import { formatearHorario } from '../core/horario.js';
import { dibujarCalendario } from './calendario.js';
import { dibujarAsistencia } from './asistencia.js';
import { dibujarJustificacion } from './justificacion.js';
import { dibujarChat } from './chat.js';

let activo = null;

const clasePill = on => `px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${on ? 'bg-uni-maroon text-white border-uni-maroon' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`;

export function dibujarMisElencos() {
  const ids = repos.seleccion.get().filter(id => buscarElenco(id));
  if (!ids.includes(activo)) activo = ids[0] ?? null;

  dibujarCalendario(ids, repos.horario.get());
  $('#vacio-elencos').classList.toggle('hidden', ids.length > 0);
  $('#active-elenco-view').classList.toggle('hidden', ids.length === 0);
  $('#elencos-pills').classList.toggle('hidden', ids.length === 0);
  montar($('#elencos-pills'), ids.map(id => h('button', {
    type: 'button', id: `pill-${id}`, class: clasePill(id === activo), 'aria-pressed': String(id === activo),
    onclick: () => { activo = id; dibujarMisElencos(); }
  }, buscarElenco(id).nombre)));
  if (activo === null) return;

  const e = buscarElenco(activo);
  $('#mielenco-nombre').textContent = e.nombre;
  $('#mielenco-horario').textContent = `Ensayos: ${formatearHorario(e.sesiones)}`;
  $('#mielenco-img').src = e.img;
  $('#mielenco-img').alt = `Imagen de ${e.nombre}`;
  $('#mielenco-aviso-datos').textContent = e.datosReales ? '' : 'Horario de ejemplo: pendiente de validación por la directiva del elenco.';

  const asistencia = $('#card-asistencia');
  dibujarAsistencia(asistencia, activo);
  dibujarJustificacion($('#card-justificacion'), activo, () => dibujarAsistencia(asistencia, activo));
  dibujarChat($('#card-chat'), activo);
}

export function iniciarMisElencos({ alElegir }) {
  $('#btnIrSeleccion').addEventListener('click', alElegir);
  bus.on('cambio:asistencias', () => { if (activo !== null && !$('#tab-mielenco').classList.contains('hidden')) dibujarAsistencia($('#card-asistencia'), activo); });
}

export const elencoActivo = () => activo;
export { ELENCOS };
