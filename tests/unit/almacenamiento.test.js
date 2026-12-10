import test from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacenamiento } from '../../src/js/core/almacenamiento.js';
import { crearRepos, migrarLegacy, exportarDatos, DEFINICION } from '../../src/js/core/repos.js';
import { crearBus } from '../../src/js/core/eventos.js';

function backendFalso({ falla = false } = {}) {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (falla) throw new Error('lleno'); m.set(k, v); },
    removeItem: k => m.delete(k),
    key: i => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    _m: m
  };
}

test('guarda y lee JSON con espacio de nombres', () => {
  const b = backendFalso();
  const s = crearAlmacenamiento(b);
  assert.equal(s.set('a', { x: 1 }), true);
  assert.deepEqual(s.get('a'), { x: 1 });
  assert.ok([...b._m.keys()].every(k => k.startsWith('ccuni:v2:')));
  assert.deepEqual(s.inventario().map(i => i.clave), ['a']);
});

test('JSON corrupto devuelve el valor por defecto', () => {
  const b = backendFalso();
  b.setItem('ccuni:v2:a', '{roto');
  assert.deepEqual(crearAlmacenamiento(b).get('a', () => [1]), [1]);
});

test('si el almacenamiento falla, usa memoria y no pierde el dato', () => {
  const s = crearAlmacenamiento(backendFalso({ falla: true }));
  assert.equal(s.set('a', 5), false);
  assert.equal(s.get('a'), 5);
  assert.equal(s.persistente, false);
});

test('sin backend (Node) funciona en memoria', () => {
  const s = crearAlmacenamiento(null);
  s.set('k', [1, 2]);
  assert.deepEqual(s.get('k'), [1, 2]);
  s.borrarTodo();
  assert.equal(s.get('k'), null);
});

test('repos: valores por defecto, update y eventos', () => {
  const bus = crearBus();
  const repos = crearRepos(crearAlmacenamiento(null), bus);
  const visto = [];
  bus.on('cambio:horario', v => visto.push(v));
  assert.deepEqual(repos.horario.get(), []);
  repos.horario.update(h => { h.push('Lunes-08:00'); });
  assert.deepEqual(repos.horario.get(), ['Lunes-08:00']);
  assert.deepEqual(visto, [['Lunes-08:00']]);
  assert.equal(repos.cambios.get().length, 7);
  assert.equal(repos.cambios.get().filter(c => c.retrospectivo).length, 4);
});

test('los valores por defecto no se comparten entre lecturas', () => {
  const repos = crearRepos(crearAlmacenamiento(null), crearBus());
  repos.cambios.get().pop();
  assert.equal(repos.cambios.get().length, 7);
});

test('migra la clave de la versión anterior', () => {
  const b = backendFalso();
  b.setItem('ccuni_matriculas_multiples', '[1,3,"x"]');
  const repos = crearRepos(crearAlmacenamiento(b), crearBus());
  assert.equal(migrarLegacy(repos, b), true);
  assert.deepEqual(repos.seleccion.get(), [1, 3]);
  assert.equal(b.getItem('ccuni_matriculas_multiples'), null);
});

test('exportarDatos incluye todas las claves y ninguna contraseña', () => {
  const repos = crearRepos(crearAlmacenamiento(null), crearBus());
  const e = exportarDatos(repos);
  assert.deepEqual(Object.keys(e.datos).sort(), Object.keys(DEFINICION).sort());
  assert.ok(!/contrase|password|correo|email/i.test(JSON.stringify(e.datos)));
});
