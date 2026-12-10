// Capa de almacenamiento con espacio de nombres, JSON seguro y respaldo en memoria
// (si localStorage no está disponible o está lleno, la app sigue funcionando en la sesión).
import { NAMESPACE } from '../config/app.js';

export function crearAlmacenamiento(backend, namespace = NAMESPACE) {
  const memoria = new Map();
  let usaMemoria = !backend;

  const leer = k => {
    if (!usaMemoria) {
      try { return backend.getItem(namespace + k); } catch { usaMemoria = true; }
    }
    return memoria.has(k) ? memoria.get(k) : null;
  };

  return {
    get(clave, porDefecto = null) {
      const crudo = leer(clave);
      if (crudo === null || crudo === undefined) return typeof porDefecto === 'function' ? porDefecto() : porDefecto;
      try { return JSON.parse(crudo); } catch { return typeof porDefecto === 'function' ? porDefecto() : porDefecto; }
    },
    set(clave, valor) {
      const texto = JSON.stringify(valor);
      if (!usaMemoria) {
        try { backend.setItem(namespace + clave, texto); return true; } catch { usaMemoria = true; }
      }
      memoria.set(clave, texto);
      return false; // no se pudo persistir en el navegador
    },
    remove(clave) {
      memoria.delete(clave);
      if (backend) { try { backend.removeItem(namespace + clave); } catch { /* sin acceso */ } }
    },
    /** Todas las claves propias con su tamaño en bytes (para la auditoría de privacidad). */
    inventario() {
      const claves = new Set(memoria.keys());
      if (backend && !usaMemoria) {
        try {
          for (let i = 0; i < backend.length; i++) {
            const k = backend.key(i);
            if (k && k.startsWith(namespace)) claves.add(k.slice(namespace.length));
          }
        } catch { /* sin acceso */ }
      }
      return [...claves].sort().map(k => ({ clave: k, bytes: (leer(k) || '').length }));
    },
    borrarTodo() {
      for (const { clave } of this.inventario()) this.remove(clave);
    },
    get persistente() { return !usaMemoria; }
  };
}

export const navegadorStorage = () => {
  try { const s = globalThis.localStorage; s.setItem('__t', '1'); s.removeItem('__t'); return s; } catch { return null; }
};
