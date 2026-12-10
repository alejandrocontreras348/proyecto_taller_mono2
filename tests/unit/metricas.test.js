import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../src/js/core/metricas.js';
import { CRITERIOS_CALIDAD } from '../../src/js/data/calidad.js';

const r = (fecha, estado) => ({ fecha, estado });

test('asistencia efectiva excluye las justificadas', () => {
  assert.equal(m.porcentajeAsistencia([]), null);
  assert.equal(m.porcentajeAsistencia([r('1', 'justificada')]), null);
  assert.equal(m.porcentajeAsistencia([r('1', 'asistio'), r('2', 'tardanza'), r('3', 'falta'), r('4', 'justificada')]), 66.7);
});

test('riesgo de deserción por faltas consecutivas', () => {
  assert.equal(m.riesgoDesercion([r('1', 'asistio')]), 'bajo');
  assert.equal(m.riesgoDesercion([r('1', 'asistio'), r('2', 'falta')]), 'medio');
  assert.equal(m.riesgoDesercion([r('1', 'asistio'), r('2', 'falta'), r('3', 'falta')]), 'alto');
  // una justificada en medio no rompe la racha de faltas
  assert.equal(m.faltasConsecutivas([r('1', 'falta'), r('2', 'justificada'), r('3', 'falta')]), 2);
  assert.equal(m.faltasConsecutivas([r('1', 'falta'), r('2', 'asistio'), r('3', 'falta')]), 1);
});

test('racha de asistencia', () => {
  assert.equal(m.rachaAsistencia([r('1', 'falta'), r('2', 'asistio'), r('3', 'tardanza')]), 2);
});

test('evaluarCriterio respeta el sentido del umbral', () => {
  assert.equal(m.evaluarCriterio(null, CRITERIOS_CALIDAD.eficacia), 'sin-datos');
  assert.equal(m.evaluarCriterio(80, CRITERIOS_CALIDAD.eficacia), 'cumple');
  assert.equal(m.evaluarCriterio(79.9, CRITERIOS_CALIDAD.eficacia), 'no-cumple');
  assert.equal(m.evaluarCriterio(180, CRITERIOS_CALIDAD.eficiencia), 'cumple');
  assert.equal(m.evaluarCriterio(181, CRITERIOS_CALIDAD.eficiencia), 'no-cumple');
  assert.equal(m.evaluarCriterio(4, CRITERIOS_CALIDAD.satisfaccion), 'cumple');
});

test('resumen de usabilidad', () => {
  assert.equal(m.resumenUsabilidad([]).n, 0);
  const ok = (ms, nota) => ({ tareas: { t1: { ok: true }, t2: { ok: true }, t3: { ok: true } }, tiempoArmarHorarioMs: ms, calificacion: nota, errores: 1 });
  const incompleta = { tareas: { t1: { ok: true }, t2: { ok: false }, t3: { ok: false } }, tiempoArmarHorarioMs: null, calificacion: 3, errores: 2 };
  const res = m.resumenUsabilidad([ok(60000, 5), ok(120000, 4), incompleta, ok(90000, 4)]);
  assert.equal(res.n, 4);
  assert.equal(res.eficacia, 75);
  assert.equal(res.tiempoPromedioS, 90);
  assert.equal(res.satisfaccion, 4);
  assert.equal(res.errores, 5);
});

test('estrategia poder/interés coincide con la tabla de la Monografía 02', () => {
  assert.equal(m.estrategiaInteresado('Alto', 'Medio'), 'Gestionar de cerca');
  assert.equal(m.estrategiaInteresado('Alto', 'Bajo'), 'Mantener satisfecho');
  assert.equal(m.estrategiaInteresado('Bajo', 'Alto'), 'Mantener informado');
  assert.equal(m.estrategiaInteresado('Medio', 'Medio'), 'Mantener informado');
  assert.equal(m.estrategiaInteresado('Bajo', 'Bajo'), 'Monitorear');
});

test('estimarCosto y avance de EDT', () => {
  assert.deepEqual(m.estimarCosto({ usuarios: 100, costoFijoMes: 20, costoPorUsuario: 0.1 }), { total: 30, porUsuario: 0.3 });
  assert.deepEqual(m.estimarCosto({ usuarios: 0, costoFijoMes: 5, costoPorUsuario: 1 }), { total: 5, porUsuario: null });
  assert.deepEqual(m.avanceEDT([{ id: 'a' }, { id: 'b' }], { a: true }), { hecho: 1, total: 2, pct: 50 });
  assert.equal(m.diasActivosDelMes(['2026-12-01', '2026-12-01', '2026-12-05', '2026-11-30'], '2026-12'), 2);
});
