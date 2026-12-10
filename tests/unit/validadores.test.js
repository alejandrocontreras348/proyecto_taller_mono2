import test from 'node:test';
import assert from 'node:assert/strict';
import * as v from '../../src/js/core/validadores.js';
import { ELENCOS } from '../../src/js/data/elencos.js';

test('correo institucional', () => {
  assert.equal(v.validarCorreoUNI('ana@uni.pe').ok, true);
  assert.equal(v.validarCorreoUNI(' ANA@UNI.PE ').valor, 'ana@uni.pe');
  for (const malo of ['', 'ana@gmail.com', 'ana@uni.pe.com', '@uni.pe', 'ana uni.pe']) assert.equal(v.validarCorreoUNI(malo).ok, false, malo);
});

test('contraseña mínima', () => {
  assert.equal(v.validarContrasena('12345').ok, false);
  assert.equal(v.validarContrasena('123456').ok, true);
  assert.equal(v.validarContrasena('').ok, false);
});

test('fechas ISO sin desfase de zona horaria', () => {
  assert.equal(v.nombreDia('2026-10-12'), 'Lunes');
  assert.equal(v.nombreDia('2026-12-10'), 'Jueves');
  assert.equal(v.parsearFechaISO('2026-02-31'), null);
  assert.equal(v.parsearFechaISO('hoy'), null);
});

test('no se aceptan fechas futuras', () => {
  assert.equal(v.validarFechaPasada('2026-12-11', '2026-12-10').ok, false);
  assert.equal(v.validarFechaPasada('2026-12-10', '2026-12-10').ok, true);
});

test('la fecha debe ser día de ensayo del elenco', () => {
  const teatro = ELENCOS.find(e => e.id === 2); // martes y jueves
  assert.equal(v.validarDiaDeEnsayo('2026-12-10', teatro).ok, true);
  const r = v.validarDiaDeEnsayo('2026-12-09', teatro);
  assert.equal(r.ok, false);
  assert.match(r.error, /Martes, Jueves/);
});

test('motivo y chat: longitud y limpieza', () => {
  assert.equal(v.validarMotivo('corto').ok, false);
  assert.equal(v.validarMotivo('x'.repeat(501)).ok, false);
  assert.equal(v.validarMotivo('  Tuve   examen\n parcial  ').valor, 'Tuve examen parcial');
  assert.equal(v.validarMensajeChat('   ').ok, false);
  assert.equal(v.validarMensajeChat('x'.repeat(301)).ok, false);
  assert.equal(v.validarMensajeChat('<b>hola</b>').valor, '<b>hola</b>'); // se muestra con textContent, no se interpreta
});
