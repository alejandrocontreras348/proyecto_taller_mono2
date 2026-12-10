// Bus de eventos mínimo. Lo usan los repositorios (cambio:<clave>) y la prueba de usabilidad.
export function crearBus() {
  const oyentes = new Map();
  return {
    on(evento, fn) {
      if (!oyentes.has(evento)) oyentes.set(evento, new Set());
      oyentes.get(evento).add(fn);
      return () => oyentes.get(evento)?.delete(fn);
    },
    emit(evento, datos) {
      for (const fn of [...(oyentes.get(evento) || [])]) {
        try { fn(datos); } catch (e) { console.error(`Error en oyente de «${evento}»`, e); }
      }
    }
  };
}
export const bus = crearBus();
