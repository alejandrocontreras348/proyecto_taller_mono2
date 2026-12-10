import { h, icono } from '../dom.js';

export const encabezado = (titulo, ref, descripcion) => h('div', { class: 'mb-6' },
  h('h3', { class: 'text-2xl font-black text-gray-900' }, titulo),
  h('p', { class: 'text-[11px] font-bold text-uni-maroon uppercase tracking-widest mt-1' }, ref),
  descripcion ? h('p', { class: 'text-sm text-gray-600 mt-2 max-w-3xl' }, descripcion) : null);

export const seccion = (titulo, ...contenido) => h('section', { class: 'tarjeta mb-6' },
  h('h4', { class: 'text-lg font-black text-gray-900 mb-3' }, titulo), ...contenido);

export const lista = items => h('ul', { class: 'list-disc pl-5 space-y-1 text-sm text-gray-700' }, items.map(i => h('li', null, i)));

export const nota = texto => h('p', { class: 'text-[11px] text-gray-500 mt-2' }, icono('fa-solid fa-circle-info', 'mr-1'), texto);

export const ESTADO_CRITERIO = {
  cumple: ['Cumple', 'ok'],
  'no-cumple': ['No cumple', 'mal'],
  'sin-datos': ['Sin datos', 'neutro']
};

export const campo = (id, etiqueta, control, ayuda) => h('div', null,
  h('label', { for: id, class: 'block text-[11px] font-bold text-gray-500 mb-1' }, etiqueta), control,
  ayuda ? h('p', { class: 'text-[10px] text-gray-400 mt-1' }, ayuda) : null);

export const selector = (id, opciones, valor, onchange, etiquetaAria) => h('select', { id, class: 'campo', 'aria-label': etiquetaAria, onchange: e => onchange(e.target.value) },
  opciones.map(o => h('option', { value: o, selected: o === valor }, o)));
