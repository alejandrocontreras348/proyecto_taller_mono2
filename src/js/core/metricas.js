// Métricas derivadas (calidad, asistencia, beneficios). Funciones puras.

const prom = xs => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

/** Asistencia efectiva = (asistió + tardanza) / (registros - justificadas). null si no hay base. */
export function porcentajeAsistencia(registros) {
  const base = registros.filter(r => r.estado !== 'justificada');
  if (!base.length) return null;
  const asistidas = base.filter(r => r.estado === 'asistio' || r.estado === 'tardanza').length;
  return Math.round((asistidas / base.length) * 1000) / 10;
}

export function faltasConsecutivas(registros) {
  const ordenados = [...registros].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  let n = 0;
  for (const r of ordenados) {
    if (r.estado === 'falta') n++;
    else if (r.estado === 'justificada') continue; // no rompe ni suma la racha
    else break;
  }
  return n;
}

/** Alerta de deserción (el director la menciona en el chat): 2 o más faltas seguidas = alto. */
export function riesgoDesercion(registros) {
  const n = faltasConsecutivas(registros);
  return n >= 2 ? 'alto' : n === 1 ? 'medio' : 'bajo';
}

export function rachaAsistencia(registros) {
  const ordenados = [...registros].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  let n = 0;
  for (const r of ordenados) {
    if (r.estado === 'asistio' || r.estado === 'tardanza') n++;
    else if (r.estado === 'justificada') continue;
    else break;
  }
  return n;
}

export function asistenciaGlobal(asistencias) {
  return porcentajeAsistencia(Object.values(asistencias).flat());
}

export function evaluarCriterio(valor, criterio) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'sin-datos';
  return (criterio.sentido === 'min' ? valor >= criterio.umbral : valor <= criterio.umbral) ? 'cumple' : 'no-cumple';
}

/**
 * Resume las sesiones de la prueba de usabilidad.
 * sesion = {id, tareas: {t1: {ok, ms}, ...}, tiempoArmarHorarioMs, calificacion, errores}
 */
export function resumenUsabilidad(sesiones, nTareas = 3) {
  const n = sesiones.length;
  if (!n) return { n: 0, eficacia: null, tiempoPromedioS: null, satisfaccion: null, errores: null };
  const completas = sesiones.filter(s => Object.values(s.tareas).filter(t => t.ok).length === nTareas).length;
  const tiempos = sesiones.map(s => s.tiempoArmarHorarioMs).filter(t => typeof t === 'number').map(t => t / 1000);
  const notas = sesiones.map(s => s.calificacion).filter(x => Number.isFinite(x));
  return {
    n,
    eficacia: Math.round((completas / n) * 1000) / 10,
    tiempoPromedioS: tiempos.length ? Math.round(prom(tiempos)) : null,
    satisfaccion: notas.length ? Math.round(prom(notas) * 10) / 10 : null,
    errores: sesiones.reduce((s, x) => s + (x.errores || 0), 0)
  };
}

export const avanceEDT = (paquetes, hechos) => {
  const hecho = paquetes.filter(p => hechos[p.id]).length;
  return { hecho, total: paquetes.length, pct: paquetes.length ? Math.round((hecho / paquetes.length) * 100) : 0 };
};

export const diasActivosDelMes = (dias, mes) => new Set(dias.filter(d => d.startsWith(mes))).size;

/** Costo mensual estimado: fijo + variable por usuario. Los parámetros los ingresa el usuario. */
export function estimarCosto({ usuarios, costoFijoMes, costoPorUsuario }) {
  const u = Math.max(0, Number(usuarios) || 0);
  const total = Math.max(0, Number(costoFijoMes) || 0) + u * Math.max(0, Number(costoPorUsuario) || 0);
  return { total: Math.round(total * 100) / 100, porUsuario: u ? Math.round((total / u) * 100) / 100 : null };
}

export const estrategiaInteresado = (poder, interes) => {
  const poderAlto = poder === 'Alto';
  const interesAlto = interes === 'Alto' || interes === 'Medio';
  if (poderAlto && interesAlto) return 'Gestionar de cerca';
  if (poderAlto) return 'Mantener satisfecho';
  if (interesAlto) return 'Mantener informado';
  return 'Monitorear';
};
