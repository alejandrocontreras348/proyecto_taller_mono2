import test from 'node:test';
import assert from 'node:assert/strict';
import { solapan, bloqueAIntervalo, evaluarElenco, sanearSeleccion, formatearHorario, cruceEntreElencos } from '../../src/js/core/horario.js';
import { ELENCOS } from '../../src/js/data/elencos.js';
import { ejecutarCasos, CASOS_CRUCE } from '../../src/js/core/casosPrueba.js';

const el = id => ELENCOS.find(e => e.id === id);

test('solapan: mismo día y superposición; el borde no cuenta', () => {
  assert.equal(solapan({ dia: 'Lunes', ini: 600, fin: 720 }, { dia: 'Lunes', ini: 700, fin: 800 }), true);
  assert.equal(solapan({ dia: 'Lunes', ini: 600, fin: 720 }, { dia: 'Lunes', ini: 720, fin: 800 }), false);
  assert.equal(solapan({ dia: 'Lunes', ini: 600, fin: 720 }, { dia: 'Martes', ini: 600, fin: 720 }), false);
});

test('bloqueAIntervalo rechaza formatos inválidos', () => {
  assert.deepEqual(bloqueAIntervalo('Lunes-08:00'), { dia: 'Lunes', ini: 480, fin: 600, bloque: 'Lunes-08:00' });
  for (const malo of [null, 'Lunes', 'Lunes-8', '-08:00', 5]) assert.equal(bloqueAIntervalo(malo), null);
});

test('los 10 casos preparados de adecuación funcional pasan al 100 %', () => {
  const r = ejecutarCasos();
  assert.equal(r.total, 10);
  assert.equal(CASOS_CRUCE.length, 10);
  assert.deepEqual(r.resultados.filter(x => !x.ok).map(x => x.id), []);
  assert.equal(r.porcentaje, 100);
});

test('prioridad: el cruce con clases gana sobre el cruce con otro elenco', () => {
  const r = evaluarElenco(el(6), { bloques: ['Jueves-18:00'], seleccionados: [2], catalogo: ELENCOS });
  assert.equal(r.estado, 'cruce-clases');
});

test('un elenco seleccionado que ahora cruza con las clases se marca como cruce', () => {
  const r = evaluarElenco(el(2), { bloques: ['Martes-18:00'], seleccionados: [2], catalogo: ELENCOS });
  assert.equal(r.estado, 'cruce-clases');
});

test('la lógica es simétrica entre elencos', () => {
  for (const a of ELENCOS) for (const b of ELENCOS) {
    assert.equal(cruceEntreElencos(a, b).length > 0, cruceEntreElencos(b, a).length > 0, `${a.id}-${b.id}`);
  }
});

test('sanearSeleccion retira incompatibles tras cambiar las clases y conserva el orden', () => {
  const { validos, removidos } = sanearSeleccion([2, 3, 8, 6], ['Lunes-16:00'], ELENCOS);
  assert.deepEqual(validos, [2, 8]);
  assert.deepEqual(removidos.map(r => r.id), [3, 6]);
  assert.match(removidos[0].motivo, /clases/);
  assert.match(removidos[1].motivo, /TEATRO/);
});

test('sanearSeleccion ignora ids inexistentes', () => {
  assert.deepEqual(sanearSeleccion([99], [], ELENCOS).validos, []);
});

test('formatearHorario agrupa días con la misma hora', () => {
  assert.equal(formatearHorario(el(1).sesiones), 'Miércoles, Viernes y Sábado 6:00 PM - 9:00 PM');
  assert.equal(formatearHorario(el(5).sesiones), 'Viernes 6:00 PM - 8:00 PM');
  assert.equal(formatearHorario(el(2).sesiones), 'Martes y Jueves 6:00 PM - 8:00 PM');
});

test('el catálogo conserva los horarios originales de la página', () => {
  const esperado = {
    1: 'Miércoles, Viernes y Sábado 6:00 PM - 9:00 PM', 2: 'Martes y Jueves 6:00 PM - 8:00 PM', 3: 'Lunes y Miércoles 4:00 PM - 6:00 PM',
    4: 'Jueves y Sábado 8:00 PM - 10:00 PM', 5: 'Viernes 6:00 PM - 8:00 PM', 6: 'Jueves y Sábado 6:00 PM - 8:00 PM',
    7: 'Lunes y Viernes 6:00 PM - 8:00 PM', 8: 'Martes y Jueves 4:00 PM - 6:00 PM'
  };
  for (const e of ELENCOS) assert.equal(formatearHorario(e.sesiones), esperado[e.id]);
});
