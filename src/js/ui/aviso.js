import { h, montar, $ } from './dom.js';
import { AVISO_PRIVACIDAD } from '../data/privacidad.js';

export function abrirAviso() {
  const dlg = $('#dlg-aviso');
  montar($('#dlg-aviso-contenido'),
    h('h2', { class: 'text-xl font-black text-gray-900' }, AVISO_PRIVACIDAD.titulo),
    AVISO_PRIVACIDAD.parrafos.map(p => h('p', { class: 'text-sm text-gray-700' }, p)),
    h('div', { class: 'text-right pt-2' }, h('button', { type: 'button', class: 'btn', onclick: () => dlg.close() }, 'Entendido')));
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
}
