// Repositorios: una «clave» persistida con valor por defecto, que avisa por el bus cada vez que cambia.
import { crearAlmacenamiento, navegadorStorage } from './almacenamiento.js';
import { bus as busGlobal } from './eventos.js';
import { CAMBIOS_INICIALES } from '../data/cambios.js';
import { LECCIONES_INICIALES } from '../data/beneficios.js';
import { CLAVE_LEGACY_MATRICULAS } from '../config/app.js';

const clonar = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

export const DEFINICION = {
  sesion: () => ({ activa: false, consentimiento: null }),
  horario: () => [],
  seleccion: () => [],
  asistencias: () => ({}),
  justificaciones: () => [],
  chat: () => ({}),
  interesados: () => ({}),
  comunicaciones: () => [],
  piloto: () => null,
  cambios: () => clonar(CAMBIOS_INICIALES),
  lecciones: () => clonar(LECCIONES_INICIALES),
  edt: () => ({}),
  sostenibilidad: () => ({ items: {}, responsables: {} }),
  costos: () => ({ usuarios: 100, costoFijoMes: 0, costoPorUsuario: 0 }),
  horariosValidados: () => ({}),
  beneficios: () => ({ desercionBase: null }),
  usabilidad: () => ({ sesiones: [], activa: null }),
  actividad: () => ({ dias: [] })
};

export function crearRepos(storage, bus = busGlobal) {
  const repos = {};
  for (const [nombre, def] of Object.entries(DEFINICION)) {
    repos[nombre] = {
      get: () => storage.get(nombre, def),
      set(valor) {
        storage.set(nombre, valor);
        bus.emit(`cambio:${nombre}`, valor);
        bus.emit('cambio', nombre);
        return valor;
      },
      /** fn recibe una copia editable; si devuelve algo distinto de undefined, eso es el nuevo valor. */
      update(fn) {
        const actual = this.get();
        const r = fn(actual);
        return this.set(r === undefined ? actual : r);
      },
      reset() { return this.set(def()); }
    };
  }
  return repos;
}

/** Importa la clave de la versión anterior (solo la selección de elencos) y la elimina. */
export function migrarLegacy(repos, backend) {
  if (!backend) return false;
  try {
    const crudo = backend.getItem(CLAVE_LEGACY_MATRICULAS);
    if (!crudo) return false;
    const ids = JSON.parse(crudo);
    if (Array.isArray(ids) && repos.seleccion.get().length === 0) repos.seleccion.set(ids.filter(Number.isInteger));
    backend.removeItem(CLAVE_LEGACY_MATRICULAS);
    return true;
  } catch { return false; }
}

export function exportarDatos(repos) {
  const datos = {};
  for (const k of Object.keys(DEFINICION)) datos[k] = repos[k].get();
  return { app: 'UNI Cultura Horarios', version: 2, exportado: new Date().toISOString(), datos };
}

// Instancia de la aplicación (el navegador o, en pruebas, el respaldo en memoria).
export const backendNavegador = navegadorStorage();
export const almacenamiento = crearAlmacenamiento(backendNavegador);
export const repos = crearRepos(almacenamiento);
