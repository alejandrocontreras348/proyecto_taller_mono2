// Utilidades DOM. `h` construye nodos con textContent: nunca interpreta HTML del usuario.
export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

const PROPS = new Set(['value', 'checked', 'disabled', 'selected', 'readOnly', 'min', 'max', 'type']);

export function h(tag, attrs, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  anexar(el, hijos);
  return el;
}

function anexar(el, hijos) {
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    el.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
}

export const vaciar = el => { el.replaceChildren(); return el; };
export const montar = (el, ...hijos) => { el.replaceChildren(); anexar(el, hijos); return el; };

export const icono = (clases, extra = '') => h('i', { class: `${clases} ${extra}`.trim(), 'aria-hidden': 'true' });

export const insignia = (texto, tipo = 'neutro') => h('span', { class: `insignia ${tipo}` }, texto);

export function tabla(cabeceras, filas, { clase = '' } = {}) {
  return h('div', { class: `overflow-x-auto ${clase}` },
    h('table', { class: 'tabla' },
      h('thead', null, h('tr', null, cabeceras.map(c => h('th', { scope: 'col' }, c)))),
      h('tbody', null, filas.map(f => h('tr', null, f.map(c => h('td', null, c)))))));
}

export const titulo = (texto, nivel = 'h3', clases = 'text-xl font-black text-gray-900') => h(nivel, { class: clases }, texto);

export function descargar(nombre, contenido, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([contenido], { type: `${tipo};charset=utf-8` }));
  const a = h('a', { href: url, download: nombre });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const formatoFecha = iso => {
  const [y, m, d] = String(iso).split('-');
  return y && m && d ? `${d}/${m}/${y}` : String(iso);
};
