import { h, $, montar, icono } from './dom.js';
import { PUBLICACIONES, buscarElenco } from '../data/elencos.js';
import { repos } from '../core/repos.js';
import { asistenciaGlobal, riesgoDesercion } from '../core/metricas.js';

export function dibujarInicio() {
  montar($('#actividad-social'), PUBLICACIONES.map(p => h('article', { class: 'post-card bg-gray-50 border border-gray-200 rounded-xl p-4' },
    h('div', { class: 'flex items-center gap-3 mb-3' },
      h('div', { class: 'w-8 h-8 bg-uni-maroon rounded-full flex items-center justify-center text-white text-xs font-bold', 'aria-hidden': 'true' }, p.usuario.charAt(0)),
      h('div', null, h('p', { class: 'font-bold text-sm text-gray-900' }, p.usuario), h('p', { class: 'text-[10px] text-gray-500' }, `${p.hace} · ejemplo`))),
    h('p', { class: 'text-sm text-gray-700 mb-3' }, p.texto),
    h('img', { src: p.img, alt: 'Publicación de ejemplo', class: 'post-img' }))));

  const ids = repos.seleccion.get();
  const asistencias = repos.asistencias.get();
  const global = asistenciaGlobal(asistencias);
  const enRiesgo = ids.filter(id => riesgoDesercion(asistencias[id] || []) === 'alto').map(id => buscarElenco(id)?.corto);
  const tarjeta = (ico, etiqueta, valor) => h('div', { class: 'bg-white rounded-xl shadow-sm border border-gray-200 p-5' },
    h('p', { class: 'text-[10px] font-bold text-gray-500 uppercase' }, icono(ico, 'mr-1 text-uni-maroon'), etiqueta), h('p', { class: 'text-2xl font-black text-gray-900 mt-1' }, valor));
  montar($('#resumen-inicio'),
    h('div', { class: 'grid grid-cols-1 md:grid-cols-3 gap-6' },
      tarjeta('fa-solid fa-masks-theater', 'Elencos planificados', ids.length),
      tarjeta('fa-solid fa-clipboard-check', 'Asistencia global', global === null ? '—' : `${global} %`),
      tarjeta('fa-solid fa-triangle-exclamation', 'Alertas de deserción', enRiesgo.length ? enRiesgo.join(', ') : 'Ninguna')));
}
