import { h, $, montar, icono } from './dom.js';
import { repos } from '../core/repos.js';
import { dibujarInicio } from './inicio.js';
import { dibujarMisElencos } from './mielenco.js';
import { dibujarCalidad } from './gestion/calidad.js';
import { dibujarInteresados } from './gestion/interesados.js';
import { dibujarIntegracion } from './gestion/integracion.js';
import { dibujarCambios } from './gestion/cambios.js';
import { dibujarBeneficios } from './gestion/beneficios.js';
import { dibujarPrivacidad } from './gestion/privacidad.js';
import { bus } from '../core/eventos.js';

const TABS = [
  { id: 'inicio', texto: 'Inicio', ico: 'fa-solid fa-house', grupo: 'principal', dibujar: dibujarInicio },
  { id: 'mielenco', texto: 'Mis Elencos', ico: 'fa-solid fa-masks-theater', grupo: 'principal', dibujar: dibujarMisElencos, contador: () => repos.seleccion.get().length },
  { id: 'calidad', texto: 'Calidad', ico: 'fa-solid fa-medal', grupo: 'gestion', dibujar: c => dibujarCalidad(c) },
  { id: 'interesados', texto: 'Interesados', ico: 'fa-solid fa-people-group', grupo: 'gestion', dibujar: c => dibujarInteresados(c) },
  { id: 'integracion', texto: 'Integración', ico: 'fa-solid fa-puzzle-piece', grupo: 'gestion', dibujar: c => dibujarIntegracion(c) },
  { id: 'cambios', texto: 'Cambios', ico: 'fa-solid fa-code-pull-request', grupo: 'gestion', dibujar: c => dibujarCambios(c) },
  { id: 'beneficios', texto: 'Beneficios y sostenibilidad', ico: 'fa-solid fa-seedling', grupo: 'gestion', dibujar: c => dibujarBeneficios(c) },
  { id: 'privacidad', texto: 'Privacidad y datos', ico: 'fa-solid fa-shield-halved', grupo: 'gestion', dibujar: (c, ctx) => dibujarPrivacidad(c, ctx) }
];

const CLASE_ON = 'bg-uni-maroon text-white shadow-md';
const CLASE_OFF = 'text-gray-600 hover:bg-gray-100 hover:text-uni-maroon';
const base = 'w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all text-left';

let activa = 'inicio';
let contexto = {};

function dibujarNav() {
  for (const grupo of ['principal', 'gestion']) {
    montar($(`#nav-${grupo}`), TABS.filter(t => t.grupo === grupo).map(t => h('button', {
      type: 'button', id: `nav-${t.id}`, class: `${base} ${t.id === activa ? CLASE_ON : CLASE_OFF}`, 'aria-current': t.id === activa ? 'page' : null,
      onclick: () => mostrarTab(t.id)
    }, icono(`${t.ico} w-5`), t.texto, t.contador ? h('span', { class: 'ml-auto text-[10px]' }, `(${t.contador()})`) : null)));
  }
}

export function mostrarTab(id) {
  const tab = TABS.find(t => t.id === id) || TABS[0];
  activa = tab.id;
  for (const t of TABS) $(`#tab-${t.id}`).classList.toggle('hidden', t.id !== activa);
  dibujarNav();
  tab.dibujar($(`#tab-${tab.id}`), contexto);
  $('#main-intranet').scrollTo({ top: 0 });
  bus.emit('tab', activa);
}

export const tabActiva = () => activa;

/** Acciones de la aplicación que necesitan algunas pestañas (p. ej. eliminar datos). */
export const fijarContexto = ctx => { contexto = ctx; };

/** Redibuja la pestaña activa y el menú (por ejemplo, tras cambiar de vista). */
export const abrirIntranet = () => mostrarTab(activa);
