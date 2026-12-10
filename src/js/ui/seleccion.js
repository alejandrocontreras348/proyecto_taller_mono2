import { h, $, montar, icono } from './dom.js';
import { ELENCOS } from '../data/elencos.js';
import { repos } from '../core/repos.js';
import { evaluarElenco, sanearSeleccion, formatearHorario, aHora } from '../core/horario.js';
import { bus } from '../core/eventos.js';
import { toast } from './toast.js';

let borrador = new Set();

const texto = s => `${s.dia} ${s.inicio}–${s.fin}`;

function insigniaEstado(estado, detalles) {
  const cuerpo = {
    'cruce-clases': { clase: 'bg-red-100 text-red-600', ico: 'fa-solid fa-triangle-exclamation', txt: 'Cruce con tus clases' },
    'cruce-elenco': { clase: 'bg-amber-100 text-amber-700', ico: 'fa-solid fa-circle-exclamation', txt: 'Cruce con elenco seleccionado' },
    seleccionado: { clase: 'bg-uni-maroon text-white', ico: 'fa-solid fa-square-check', txt: 'Seleccionado' },
    libre: { clase: 'bg-emerald-100 text-emerald-700', ico: 'fa-solid fa-check-circle', txt: 'Horario libre' }
  }[estado];
  let detalle = '';
  if (estado === 'cruce-clases') detalle = detalles.slice(0, 2).map(d => `${texto(d.sesion)} (tu clase ${d.clase.split('-')[1]}–${aHora(Number(d.clase.split('-')[1].slice(0, 2)) * 60 + 120)})`).join(' · ');
  if (estado === 'cruce-elenco') detalle = detalles.map(d => ELENCOS.find(e => e.id === d.con)?.corto).join(', ');
  return h('div', { class: `${cuerpo.clase} p-3 text-center text-xs font-bold` },
    icono(cuerpo.ico, 'mr-1'), cuerpo.txt, detalle ? h('div', { class: 'font-medium mt-1 opacity-90' }, detalle) : null);
}

export function dibujarSeleccion() {
  const bloques = repos.horario.get();
  const seleccionados = [...borrador];
  $('#selected-count').textContent = borrador.size;

  montar($('#elencos-container'), ELENCOS.map(elenco => {
    const { estado, detalles } = evaluarElenco(elenco, { bloques, seleccionados, catalogo: ELENCOS });
    const bloqueado = estado === 'cruce-clases' || estado === 'cruce-elenco';
    const elegido = estado === 'seleccionado';
    const boton = bloqueado
      ? h('button', { type: 'button', disabled: true, class: 'w-full bg-gray-200 text-gray-400 font-bold py-3 text-sm cursor-not-allowed' }, estado === 'cruce-clases' ? 'No disponible' : 'Incompatible')
      : h('button', { type: 'button', class: `w-full ${elegido ? 'bg-gray-800 hover:bg-black' : 'bg-uni-maroon hover:bg-uni-dark'} text-white font-bold py-3 text-sm transition-colors shadow-md`, onclick: () => alternar(elenco.id) },
          elegido ? 'Quitar selección' : 'Seleccionar elenco');
    return h('article', { id: `card-${elenco.id}`, dataset: { estado }, class: `elenco-card bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col ${elegido ? 'border-uni-maroon ring-2 ring-uni-maroon/20' : ''}` },
      h('div', { class: 'h-40 bg-gray-900 flex items-center justify-center p-4' }, h('img', { src: elenco.img, alt: `Imagen de ${elenco.nombre}`, class: 'max-h-full max-w-full object-contain' })),
      insigniaEstado(estado, detalles),
      h('div', { class: 'p-5 flex-1 flex flex-col' },
        h('h4', { class: 'font-black text-gray-900 text-sm mb-2 leading-tight' }, elenco.nombre),
        h('p', { class: 'text-xs text-gray-500 font-medium mt-auto' }, icono('fa-solid fa-calendar-days text-uni-maroon', 'mr-1'), formatearHorario(elenco.sesiones)),
        elenco.datosReales ? null : h('p', { class: 'text-[10px] text-amber-700 mt-1' }, 'Horario de ejemplo (pendiente de validar)')),
      boton);
  }));
}

function alternar(id) {
  if (borrador.has(id)) borrador.delete(id); else borrador.add(id);
  dibujarSeleccion();
}

/** Prepara la vista: parte de la selección guardada y retira lo que ya no es compatible. */
export function abrirSeleccion() {
  const guardada = repos.seleccion.get();
  const { validos, removidos } = sanearSeleccion(guardada, repos.horario.get(), ELENCOS);
  borrador = new Set(validos);
  if (removidos.length) {
    const nombres = removidos.map(r => ELENCOS.find(e => e.id === r.id)?.corto || r.id).join(', ');
    toast(`Se quitó de tu selección: ${nombres} (${removidos[0].motivo}).`, 'aviso');
  }
  dibujarSeleccion();
}

export function iniciarSeleccion({ alConfirmar, alVolver }) {
  $('#btnVolverHorario').addEventListener('click', alVolver);
  $('#btnConfirmar').addEventListener('click', () => {
    if (borrador.size === 0) { toast('Selecciona al menos un elenco cultural para continuar.', 'error'); return; }
    const { validos } = sanearSeleccion([...borrador], repos.horario.get(), ELENCOS);
    repos.seleccion.set(validos);
    bus.emit('seleccion:confirmada', validos);
    alConfirmar();
  });
}
