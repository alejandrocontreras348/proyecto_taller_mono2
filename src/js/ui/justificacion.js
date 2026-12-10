import { h, montar, icono, insignia, formatoFecha } from './dom.js';
import { repos } from '../core/repos.js';
import { buscarElenco } from '../data/elencos.js';
import { validarMotivo, validarFechaPasada, validarDiaDeEnsayo, fechaISO } from '../core/validadores.js';
import { MAX_MOTIVO } from '../config/app.js';
import { funcionActiva } from '../core/funciones.js';
import { registrarAsistencia } from './asistencia.js';
import { toast } from './toast.js';

export function dibujarJustificacion(contenedor, elencoId, alCambiar = () => {}) {
  if (!funcionActiva('justificacion')) {
    montar(contenedor, h('p', { class: 'text-sm text-gray-500' }, 'Función desactivada (ver Gestión de cambios).'));
    return;
  }
  const elenco = buscarElenco(elencoId);
  const historial = repos.justificaciones.get().filter(j => j.elencoId === elencoId).reverse();

  const fecha = h('input', { id: 'ju-fecha', type: 'date', class: 'campo', max: fechaISO(), value: fechaISO() });
  const tipo = h('select', { id: 'ju-tipo', class: 'campo' }, h('option', { value: 'inasistencia' }, 'Inasistencia'), h('option', { value: 'tardanza' }, 'Tardanza'));
  const motivo = h('textarea', { id: 'justificacion-textarea', class: 'campo h-24 resize-none', maxlength: MAX_MOTIVO, placeholder: 'Escribe el motivo detallado de tu falta o tardanza...' });
  const contador = h('span', { class: 'text-[10px] text-gray-400' }, `0/${MAX_MOTIVO}`);
  motivo.addEventListener('input', () => { contador.textContent = `${motivo.value.length}/${MAX_MOTIVO}`; });

  const enviar = e => {
    e.preventDefault();
    for (const v of [validarFechaPasada(fecha.value), validarDiaDeEnsayo(fecha.value, elenco), validarMotivo(motivo.value)]) {
      if (!v.ok) { toast(v.error, 'error'); return; }
    }
    const texto = validarMotivo(motivo.value).valor;
    repos.justificaciones.update(l => { l.push({ id: `J${Date.now().toString(36)}`, elencoId, fecha: fecha.value, tipo: tipo.value, motivo: texto, creada: new Date().toISOString() }); });
    registrarAsistencia(elencoId, fecha.value, tipo.value === 'inasistencia' ? 'justificada' : 'tardanza', `Justificada: ${texto}`.slice(0, 200));
    toast('Justificación registrada en tu historial (simulación local).', 'ok');
    alCambiar();
    dibujarJustificacion(contenedor, elencoId, alCambiar);
  };

  montar(contenedor,
    h('h4', { class: 'text-lg font-black text-gray-900 mb-1' }, icono('fa-solid fa-envelope-open-text text-uni-maroon', 'mr-2'), 'Justificar inasistencia / tardanza'),
    h('p', { class: 'text-xs text-gray-500 mb-4' }, 'Simulación: la justificación queda en tu historial en este dispositivo; todavía no se envía al director del elenco.'),
    h('form', { class: 'space-y-3', onsubmit: enviar, novalidate: true },
      h('div', { class: 'grid grid-cols-2 gap-3' },
        h('div', null, h('label', { for: 'ju-fecha', class: 'block text-[11px] font-bold text-gray-500 mb-1' }, 'Fecha'), fecha),
        h('div', null, h('label', { for: 'ju-tipo', class: 'block text-[11px] font-bold text-gray-500 mb-1' }, 'Tipo'), tipo)),
      h('div', null, h('label', { for: 'justificacion-textarea', class: 'block text-[11px] font-bold text-gray-500 mb-1' }, 'Motivo'), motivo, h('div', { class: 'text-right' }, contador)),
      h('button', { type: 'submit', class: 'btn w-full justify-center' }, 'Registrar justificación')),
    historial.length ? h('ul', { class: 'mt-4 space-y-2 max-h-40 overflow-y-auto', 'aria-label': 'Historial de justificaciones' }, historial.map(j => h('li', { class: 'text-xs bg-gray-50 rounded-lg p-2' },
      h('div', { class: 'flex gap-2 items-center mb-1' }, insignia(j.tipo === 'inasistencia' ? 'Inasistencia' : 'Tardanza', 'neutro'), h('span', { class: 'text-gray-500' }, formatoFecha(j.fecha))),
      h('p', { class: 'text-gray-700' }, j.motivo)))) : null);
}
