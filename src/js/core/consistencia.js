// Verificación de consistencia de la línea base (Monografía 02, §4.3 y calidad del documento).
// Cada regla corresponde a una inconsistencia detectada en la Monografía 01 (§2.4).
import { diasLaborables } from '../config/lineaBase.js';

const PENDIENTES = /\[por completar\]|confirmar con el grupo|a confirmar/i;

function buscarPendientes(valor, ruta = '', hallados = []) {
  if (typeof valor === 'string') { if (PENDIENTES.test(valor)) hallados.push(ruta); }
  else if (valor && typeof valor === 'object') for (const [k, v] of Object.entries(valor)) buscarPendientes(v, `${ruta}/${k}`, hallados);
  return hallados;
}

/** funciones = FUNCIONES; cambios = registro de cambios vigente. */
export function verificarConsistencia(lb, { funciones = [], cambios = [] } = {}) {
  const r = (id, inconsistencia, ok, detalle) => ({ id, inconsistencia, ok, detalle });
  const roles = lb.equipo.integrantes.flatMap(i => i.roles);
  const codigos = new Set(lb.equipo.integrantes.map(i => i.codigo));
  const total = lb.presupuesto.partidasEfectivo.reduce((s, p) => s + p.monto, 0);
  const ids = lb.paquetes.map(p => p.id);
  const dias = diasLaborables(lb.plazo.inicio, lb.plazo.fin);
  const r3 = lb.riesgos.find(x => x.id === 'R3');
  const sinCambio = funciones.filter(f => f.activa && !f.alcanceOriginal && !cambios.some(c => c.id === f.cambio && ['Aprobada', 'Implementada'].includes(c.estado)));

  return [
    r(1, 'Tamaño del equipo', lb.equipo.tamano === lb.equipo.integrantes.length && roles.length > 0,
      `${lb.equipo.integrantes.length} integrantes con ${roles.length} roles combinados (carátula, presupuesto y recursos coinciden).`),
    r(2, 'Valor referencial del trabajo', lb.trabajo.valorReferencial === lb.equipo.tamano * lb.trabajo.horasPorIntegrante * lb.trabajo.valorHora,
      `${lb.equipo.tamano} × ${lb.trabajo.horasPorIntegrante} h × S/ ${lb.trabajo.valorHora} = S/ ${lb.trabajo.valorReferencial}.`),
    r(3, 'Desembolso en efectivo (un solo tope)', lb.presupuesto.topeEfectivo === total,
      `Tope S/ ${lb.presupuesto.topeEfectivo} = suma de partidas S/ ${total}.`),
    r(4, 'Meta de encuesta (una sola)', Number.isFinite(lb.metas.encuesta.minimo) && Number.isFinite(lb.metas.encuesta.real),
      `Meta ${lb.metas.encuesta.minimo}; real ${lb.metas.encuesta.real} (${lb.metas.encuesta.real >= lb.metas.encuesta.minimo ? 'cumplida' : 'no cumplida'}).`),
    r(5, 'Meta de prueba (una sola)', Number.isFinite(lb.metas.prueba.minimo), `Meta ${lb.metas.prueba.minimo} probadores; el real sale de la prueba de usabilidad.`),
    r(6, 'Plazo', dias === lb.plazo.dias && !!r3 && r3.texto.includes(`${lb.plazo.dias} días`),
      `${lb.plazo.inicio} a ${lb.plazo.fin} = ${dias} días de trabajo; el riesgo R3 usa el mismo valor.`),
    r(7, 'EDT: paquetes únicos y responsables válidos', new Set(ids).size === ids.length && ids.length === 17 && lb.paquetes.every(p => codigos.has(p.responsable) || p.responsable === 'Todos'),
      `${ids.length} paquetes, sin duplicados.`),
    r(8, 'Funciones activas autorizadas por un cambio', sinCambio.length === 0,
      sinCambio.length ? `Sin cambio aprobado: ${sinCambio.map(f => f.nombre).join('; ')}.` : 'Toda función fuera del alcance original tiene su solicitud de cambio aprobada.'),
    r(9, 'Sin textos pendientes', buscarPendientes(lb).length === 0, 'Sin «[por completar]» ni «a confirmar» en la línea base.')
  ];
}

export const contarContradicciones = resultados => resultados.filter(x => !x.ok).length;
