import test from 'node:test';
import assert from 'node:assert/strict';
import { LINEA_BASE, diasLaborables } from '../../src/js/config/lineaBase.js';
import { verificarConsistencia, contarContradicciones } from '../../src/js/core/consistencia.js';
import { FUNCIONES, CAMBIOS_INICIALES } from '../../src/js/data/cambios.js';

test('la línea base tiene 0 contradicciones (Monografía 02, §2.4)', () => {
  const res = verificarConsistencia(LINEA_BASE, { funciones: FUNCIONES, cambios: CAMBIOS_INICIALES });
  assert.equal(res.length, 9);
  assert.deepEqual(res.filter(r => !r.ok), []);
  assert.equal(contarContradicciones(res), 0);
});

test('cifras unificadas', () => {
  assert.equal(LINEA_BASE.equipo.integrantes.length, 3);
  assert.equal(LINEA_BASE.trabajo.valorReferencial, 450);
  assert.equal(LINEA_BASE.presupuesto.topeEfectivo, 50);
  assert.equal(LINEA_BASE.plazo.dias, 5);
  assert.equal(LINEA_BASE.paquetes.length, 17);
});

test('diasLaborables excluye fines de semana', () => {
  assert.equal(diasLaborables('2026-10-12', '2026-10-16'), 5);
  assert.equal(diasLaborables('2026-10-12', '2026-10-18'), 5);
});

test('detecta una contradicción si el plazo no coincide', () => {
  const roto = { ...LINEA_BASE, plazo: { ...LINEA_BASE.plazo, dias: 6 } };
  const res = verificarConsistencia(roto, { funciones: FUNCIONES, cambios: CAMBIOS_INICIALES });
  assert.equal(res.find(r => r.id === 6).ok, false);
});

test('detecta función activa sin cambio aprobado', () => {
  const res = verificarConsistencia(LINEA_BASE, { funciones: FUNCIONES, cambios: CAMBIOS_INICIALES.filter(c => c.id !== 'C3') });
  assert.equal(res.find(r => r.id === 8).ok, false);
});

test('detecta textos pendientes', () => {
  const roto = { ...LINEA_BASE, proyecto: { ...LINEA_BASE.proyecto, proposito: 'Algo [por completar]' } };
  assert.equal(verificarConsistencia(roto).find(r => r.id === 9).ok, false);
});
