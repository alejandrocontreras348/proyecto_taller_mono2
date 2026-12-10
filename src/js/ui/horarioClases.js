import { h, $, montar } from './dom.js';
import { DIAS, HORAS_BLOQUE, DURACION_BLOQUE_MIN } from '../config/app.js';
import { repos } from '../core/repos.js';
import { aMinutos, aHora } from '../core/horario.js';
import { bus } from '../core/eventos.js';

export function iniciarHorarioClases({ alAnalizar }) {
  const grid = $('#grid-horario');

  function dibujar() {
    const ocupados = new Set(repos.horario.get());
    montar(grid, HORAS_BLOQUE.map(hora => h('div', { class: 'grid grid-cols-7 gap-2 items-center' },
      h('div', { class: 'text-xs font-bold text-gray-400 text-center' }, `${hora}–${aHora(aMinutos(hora) + DURACION_BLOQUE_MIN)}`),
      DIAS.map(dia => {
        const bloque = `${dia}-${hora}`;
        const activo = ocupados.has(bloque);
        return h('button', {
          type: 'button',
          class: `slot-btn border border-gray-200 rounded-lg p-3 text-xs font-bold text-gray-500 hover:bg-gray-100 transition-colors bg-white shadow-sm ${activo ? 'active' : ''}`,
          'aria-pressed': String(activo),
          'aria-label': `${dia} de ${hora} a ${aHora(aMinutos(hora) + DURACION_BLOQUE_MIN)}: ${activo ? 'ocupado' : 'libre'}`,
          onclick: () => alternar(bloque)
        }, activo ? 'Ocupado' : 'Libre');
      }))));
    $('#bloques-count').textContent = ocupados.size;
  }

  function alternar(bloque) {
    repos.horario.update(lista => (lista.includes(bloque) ? lista.filter(b => b !== bloque) : [...lista, bloque]));
    dibujar();
  }

  $('#btnLimpiarHorario').addEventListener('click', () => { repos.horario.set([]); dibujar(); });
  $('#btnAnalizar').addEventListener('click', () => {
    bus.emit('horario:analizado', repos.horario.get());
    alAnalizar();
  });

  return { dibujar };
}
