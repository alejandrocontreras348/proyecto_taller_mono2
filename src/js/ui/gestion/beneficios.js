// §4.5 Sostenibilidad y beneficios a largo plazo: plan de beneficios con indicadores medidos por la app.
import { h, montar, icono, insignia, tabla } from '../dom.js';
import { encabezado, seccion, lista, nota, campo } from './comun.js';
import { BENEFICIOS, FRENTES_SOSTENIBILIDAD, RECOMENDACIONES_BENEFICIOS } from '../../data/beneficios.js';
import { ELENCOS } from '../../data/elencos.js';
import { repos } from '../../core/repos.js';
import { asistenciaGlobal, diasActivosDelMes, estimarCosto } from '../../core/metricas.js';
import { fechaISO, limpiarTexto } from '../../core/validadores.js';

export function valoresActuales() {
  const validados = repos.horariosValidados.get();
  const asistencia = asistenciaGlobal(repos.asistencias.get());
  const mes = fechaISO().slice(0, 7);
  return {
    asistencia,
    publicados: ELENCOS.filter(e => e.sesiones.length).length,
    validados: ELENCOS.filter(e => validados[e.id]).length,
    diasActivos: diasActivosDelMes(repos.actividad.get().dias, mes),
    mes
  };
}

export function dibujarBeneficios(contenedor) {
  const redibujar = () => dibujarBeneficios(contenedor);
  const v = valoresActuales();
  const sost = repos.sostenibilidad.get();
  const validados = repos.horariosValidados.get();
  const costos = repos.costos.get();
  const base = repos.beneficios.get();
  const estimado = estimarCosto(costos);

  const actual = id => ({
    b1: base.desercionBase === null ? 'Por medir: ingresa la línea base real de un elenco piloto' : `Línea base real: ${base.desercionBase} % (meta: ${Math.max(0, base.desercionBase - 10)} %)`,
    b2: v.asistencia === null ? 'Sin registros de asistencia' : `${v.asistencia} % (registros de este dispositivo)`,
    b3: `${v.publicados} de ${ELENCOS.length} publicados (ejemplo) · ${v.validados} de ${ELENCOS.length} validados por su directiva`,
    b4: `${v.diasActivos} día(s) de uso en ${v.mes} en este dispositivo (usuarios activos: se suman al exportar de cada dispositivo)`
  })[id];

  const campoCosto = (id, etiqueta, clave, ayuda) => campo(id, etiqueta, h('input', { id, type: 'number', min: '0', step: '0.01', class: 'campo', value: costos[clave],
    onchange: e => { repos.costos.update(c => { c[clave] = Math.max(0, Number(e.target.value) || 0); }); redibujar(); } }), ayuda);

  montar(contenedor,
    encabezado('Evaluación de sostenibilidad y beneficios a largo plazo', 'Monografía 02 · §4.5 · PMBOK 6.ª ed. (plan de gestión de beneficios) · PMBOK 7.ª ed. · Silvius y Schipper (2014)',
      'El producto es la aplicación; el beneficio es la menor deserción en los elencos. Un proyecto social se justifica por el cambio que deja, no por el producto entregado.'),
    seccion('Plan de gestión de beneficios',
      tabla(['Beneficio', 'Indicador', 'Línea base', 'Meta', 'Horizonte', 'Responsable', 'Valor actual (medido por la app)'],
        BENEFICIOS.map(b => [h('strong', null, b.beneficio), b.indicador, b.lineaBase, b.meta, b.horizonte, b.responsable, actual(b.id)])),
      h('div', { class: 'mt-4 max-w-sm' }, campo('desercion-base', 'Línea base real de deserción de un elenco piloto (%)', h('input', { id: 'desercion-base', type: 'number', min: '0', max: '100', class: 'campo', value: base.desercionBase ?? '',
        onchange: e => { const n = e.target.value === '' ? null : Math.min(100, Math.max(0, Number(e.target.value))); repos.beneficios.set({ ...base, desercionBase: Number.isFinite(n) ? n : null }); redibujar(); } }),
        'No afirmes un impacto antes de medir esta línea base real.'))),
    seccion('Horarios validados por la directiva de cada elenco',
      h('p', { class: 'text-sm text-gray-700 mb-3' }, 'Mientras no se validen, los horarios son datos de ejemplo. Marca cada elenco cuando su directiva confirme el horario.'),
      h('div', { class: 'grid sm:grid-cols-2 lg:grid-cols-4 gap-2' }, ELENCOS.map(e => h('label', { class: 'flex items-center gap-2 text-xs bg-gray-50 border border-gray-200 rounded-lg p-2 cursor-pointer' },
        h('input', { type: 'checkbox', checked: !!validados[e.id], class: 'accent-[#800000]', onchange: ev => { repos.horariosValidados.update(x => { x[e.id] = ev.target.checked; }); redibujar(); } }), e.nombre)))),
    seccion('Frentes de sostenibilidad', h('div', { class: 'grid md:grid-cols-2 gap-4' }, FRENTES_SOSTENIBILIDAD.map(fr => {
      const hechos = fr.items.filter(i => sost.items[i.id] ?? i.hecho).length;
      return h('div', { class: 'border border-gray-200 rounded-xl p-4' },
        h('div', { class: 'flex justify-between items-start mb-1' }, h('h5', { class: 'font-black text-gray-900' }, fr.titulo), insignia(`${hechos}/${fr.items.length}`, hechos === fr.items.length ? 'ok' : 'aviso')),
        h('p', { class: 'text-xs text-gray-500 mb-2' }, fr.descripcion),
        fr.items.map(i => h('label', { class: 'flex items-start gap-2 text-xs text-gray-700 py-1 cursor-pointer' },
          h('input', { type: 'checkbox', class: 'mt-0.5 accent-[#800000]', checked: sost.items[i.id] ?? i.hecho, onchange: ev => { repos.sostenibilidad.update(s => { s.items[i.id] = ev.target.checked; }); redibujar(); } }), i.texto)),
        h('div', { class: 'mt-2' }, campo(`resp-${fr.id}`, 'Responsable', h('input', { id: `resp-${fr.id}`, type: 'text', class: 'campo', maxlength: 80, placeholder: 'Quién asume este frente', value: sost.responsables[fr.id] || '',
          onchange: ev => { repos.sostenibilidad.update(s => { s.responsables[fr.id] = limpiarTexto(ev.target.value); }); } }))));
    }))),
    seccion('Calculadora de costo de mantenimiento',
      h('p', { class: 'text-sm text-gray-700 mb-3' }, 'Ingresa los costos reales del plan de alojamiento elegido (no se asumen precios). Por defecto 0: alojamiento gratuito.'),
      h('div', { class: 'grid sm:grid-cols-3 gap-3 max-w-2xl' }, campoCosto('costo-usuarios', 'Usuarios por mes', 'usuarios'), campoCosto('costo-fijo', 'Costo fijo mensual (S/)', 'costoFijoMes'), campoCosto('costo-var', 'Costo por usuario (S/)', 'costoPorUsuario')),
      h('p', { class: 'mt-3 text-sm font-bold text-gray-900', id: 'costo-resultado' }, icono('fa-solid fa-coins text-uni-maroon', 'mr-2'), `Costo mensual estimado: S/ ${estimado.total.toFixed(2)}`, estimado.porUsuario !== null ? ` (S/ ${estimado.porUsuario.toFixed(2)} por usuario)` : '')),
    seccion('Recomendaciones y mejoras', lista(RECOMENDACIONES_BENEFICIOS)),
    nota('Conclusión: sin un responsable y sin indicadores a largo plazo, la aplicación corre el riesgo de quedar abandonada al terminar el curso.'));
}
