import { h, montar, icono, insignia, formatoFecha } from './dom.js';
import { repos } from '../core/repos.js';
import { bus } from '../core/eventos.js';
import { buscarElenco } from '../data/elencos.js';
import { porcentajeAsistencia, riesgoDesercion, rachaAsistencia, faltasConsecutivas } from '../core/metricas.js';
import { validarFechaPasada, validarDiaDeEnsayo, validarNota, fechaISO, nombreDia } from '../core/validadores.js';
import { MAX_NOTA } from '../config/app.js';
import { toast } from './toast.js';

export const ETIQUETAS = { asistio: 'Asistió', tardanza: 'Tardanza', falta: 'Falta', justificada: 'Justificada' };
const TIPO = { asistio: 'ok', tardanza: 'aviso', falta: 'mal', justificada: 'neutro' };

/** Último día de ensayo del elenco que no sea futuro (por defecto para el formulario). */
function ultimoDiaDeEnsayo(elenco) {
  const d = new Date();
  for (let i = 0; i < 8; i++) {
    const iso = fechaISO(d);
    if (validarDiaDeEnsayo(iso, elenco).ok) return iso;
    d.setDate(d.getDate() - 1);
  }
  return fechaISO();
}

/** Inserta o reemplaza el registro de una fecha (una asistencia por fecha y elenco). */
export function registrarAsistencia(elencoId, fecha, estado, nota = '') {
  repos.asistencias.update(a => {
    const lista = (a[elencoId] || []).filter(r => r.fecha !== fecha);
    lista.push({ fecha, estado, nota });
    lista.sort((x, y) => (x.fecha < y.fecha ? -1 : 1));
    a[elencoId] = lista;
  });
  bus.emit('asistencia:registrada', { elencoId, fecha, estado });
}

export function dibujarAsistencia(contenedor, elencoId) {
  const elenco = buscarElenco(elencoId);
  const registros = repos.asistencias.get()[elencoId] || [];
  const pct = porcentajeAsistencia(registros);
  const riesgo = riesgoDesercion(registros);
  const cuenta = e => registros.filter(r => r.estado === e).length;

  const fecha = h('input', { id: 'as-fecha', type: 'date', class: 'campo', max: fechaISO(), value: ultimoDiaDeEnsayo(elenco) });
  const estado = h('select', { id: 'as-estado', class: 'campo' }, Object.entries(ETIQUETAS).map(([k, v]) => h('option', { value: k }, v)));
  const nota = h('input', { id: 'as-nota', type: 'text', class: 'campo', maxlength: MAX_NOTA, placeholder: 'Nota opcional (avance, repertorio, etc.)' });

  const enviar = e => {
    e.preventDefault();
    for (const v of [validarFechaPasada(fecha.value), validarDiaDeEnsayo(fecha.value, elenco), validarNota(nota.value)]) {
      if (!v.ok) { toast(v.error, 'error'); return; }
    }
    registrarAsistencia(elencoId, fecha.value, estado.value, validarNota(nota.value).valor);
    toast(`Asistencia registrada: ${ETIQUETAS[estado.value]} (${formatoFecha(fecha.value)}).`, 'ok');
    dibujarAsistencia(contenedor, elencoId);
  };

  const quitar = r => {
    repos.asistencias.update(a => { a[elencoId] = (a[elencoId] || []).filter(x => x.fecha !== r.fecha); });
    dibujarAsistencia(contenedor, elencoId);
  };

  montar(contenedor,
    h('h4', { class: 'text-lg font-black text-gray-900 mb-1' }, icono('fa-solid fa-clipboard-check text-uni-maroon', 'mr-2'), 'Asistencia y avance'),
    h('p', { class: 'text-xs text-gray-500 mb-4' }, `Registra tu asistencia a ${elenco.corto}. Se guarda solo en este dispositivo.`),
    riesgo === 'alto' ? h('div', { class: 'mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold', role: 'alert' },
      icono('fa-solid fa-triangle-exclamation', 'mr-1'), `Alerta de deserción: ${faltasConsecutivas(registros)} faltas seguidas. Habla con tu directiva o justifica tus inasistencias.`) : null,
    h('div', { class: 'grid grid-cols-2 md:grid-cols-5 gap-3 mb-4' },
      resumenCaja('Asistencia', pct === null ? '—' : `${pct} %`),
      resumenCaja('Asistió', cuenta('asistio')), resumenCaja('Tardanzas', cuenta('tardanza')),
      resumenCaja('Faltas', cuenta('falta')), resumenCaja('Racha', rachaAsistencia(registros))),
    h('div', { class: 'w-full bg-gray-100 rounded-full h-2 mb-1', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct ?? 0), 'aria-label': 'Porcentaje de asistencia' },
      h('div', { class: `h-2 rounded-full ${riesgo === 'alto' ? 'bg-red-500' : riesgo === 'medio' ? 'bg-amber-500' : 'bg-emerald-500'}`, style: { width: `${pct ?? 0}%` } })),
    h('p', { class: 'text-[11px] text-gray-500 mb-4' }, 'Asistencia = (asistió + tardanza) ÷ (registros sin justificadas). Riesgo de deserción: ', insignia(riesgo, riesgo === 'alto' ? 'mal' : riesgo === 'medio' ? 'aviso' : 'ok')),
    h('form', { class: 'grid grid-cols-1 md:grid-cols-4 gap-3 items-end', onsubmit: enviar, novalidate: true },
      campo('as-fecha', 'Fecha del ensayo', fecha), campo('as-estado', 'Estado', estado), h('div', { class: 'md:col-span-1' }, campo('as-nota', 'Avance / nota', nota)),
      h('button', { type: 'submit', class: 'btn justify-center' }, icono('fa-solid fa-check'), 'Registrar asistencia')),
    registros.length ? h('ul', { class: 'mt-4 divide-y divide-gray-100 text-sm max-h-48 overflow-y-auto', 'aria-label': 'Historial de asistencia' },
      [...registros].reverse().slice(0, 15).map(r => h('li', { class: 'py-2 flex items-center gap-3' },
        h('span', { class: 'font-mono text-xs text-gray-500 w-24' }, `${nombreDia(r.fecha).slice(0, 3)} ${formatoFecha(r.fecha)}`),
        insignia(ETIQUETAS[r.estado], TIPO[r.estado]),
        h('span', { class: 'flex-1 text-xs text-gray-600 truncate' }, r.nota),
        h('button', { type: 'button', class: 'text-xs text-gray-400 hover:text-red-600', 'aria-label': `Quitar registro del ${formatoFecha(r.fecha)}`, onclick: () => quitar(r) }, icono('fa-solid fa-trash'))))) : h('p', { class: 'mt-4 text-xs text-gray-400' }, 'Aún no registras asistencias en este elenco.'));
}

const resumenCaja = (etiqueta, valor) => h('div', { class: 'bg-gray-50 rounded-xl p-3 text-center' },
  h('div', { class: 'text-xl font-black text-gray-900' }, valor), h('div', { class: 'text-[10px] font-bold text-gray-500 uppercase' }, etiqueta));
const campo = (id, etiqueta, control) => h('div', null, h('label', { for: id, class: 'block text-[11px] font-bold text-gray-500 mb-1' }, etiqueta), control);
