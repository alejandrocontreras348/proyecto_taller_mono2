import { h, $ } from './dom.js';
import { bus } from '../core/eventos.js';

const COLORES = { info: 'bg-gray-900 text-white', ok: 'bg-emerald-600 text-white', error: 'bg-red-600 text-white', aviso: 'bg-amber-500 text-white' };

/** Mensaje flotante accesible (sustituye a alert()). Los errores se cuentan en la prueba de usabilidad. */
export function toast(mensaje, tipo = 'info', ms = 4500) {
  const cont = $('#toasts');
  if (!cont) return;
  const el = h('div', { class: `${COLORES[tipo] || COLORES.info} text-sm font-bold rounded-xl shadow-xl px-4 py-3 fade-in`, role: tipo === 'error' ? 'alert' : 'status' }, mensaje);
  cont.append(el);
  setTimeout(() => el.remove(), ms);
  if (tipo === 'error') bus.emit('ui:error', mensaje);
}
