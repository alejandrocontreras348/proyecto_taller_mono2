import { $ } from './dom.js';
import { bus } from '../core/eventos.js';

const VISTAS = ['login', 'horario', 'match', 'intranet'];
let actual = null;

export function mostrarVista(nombre) {
  if (!VISTAS.includes(nombre)) throw new Error(`Vista desconocida: ${nombre}`);
  for (const v of VISTAS) $(`#view-${v}`).classList.toggle('hidden', v !== nombre);
  actual = nombre;
  bus.emit('vista', nombre);
}

export const vistaActual = () => actual;
