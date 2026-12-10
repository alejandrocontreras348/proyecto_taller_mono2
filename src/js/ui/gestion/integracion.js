// §4.3 Gestión de la integración: acta de constitución, línea base única, seguimiento de la EDT y lecciones.
import { h, montar, icono, insignia, tabla, formatoFecha } from '../dom.js';
import { encabezado, seccion, lista, nota, campo } from './comun.js';
import { LINEA_BASE } from '../../config/lineaBase.js';
import { FUNCIONES } from '../../data/cambios.js';
import { INTERESADOS } from '../../data/interesados.js';
import { verificarConsistencia, contarContradicciones } from '../../core/consistencia.js';
import { avanceEDT } from '../../core/metricas.js';
import { repos } from '../../core/repos.js';
import { fechaISO, limpiarTexto } from '../../core/validadores.js';
import { toast } from '../toast.js';

const nombrePorCodigo = c => LINEA_BASE.equipo.integrantes.find(i => i.codigo === c)?.nombre || c;
const s = n => `S/ ${n}`;

export function dibujarIntegracion(contenedor) {
  const redibujar = () => dibujarIntegracion(contenedor);
  const lb = LINEA_BASE;
  const hechos = repos.edt.get();
  const avance = avanceEDT(lb.paquetes, hechos);
  const consistencia = verificarConsistencia(lb, { funciones: FUNCIONES, cambios: repos.cambios.get() });
  const lecciones = repos.lecciones.get();
  const resp = nombrePorCodigo(lb.roles.responsableIntegracion);

  const acta = h('div', { class: 'grid md:grid-cols-2 gap-x-8 gap-y-3 text-sm' },
    dato('Proyecto', `${lb.proyecto.nombre}: ${lb.proyecto.subtitulo}`), dato('Propósito', lb.proyecto.proposito),
    dato('Patrocinador', lb.proyecto.patrocinador), dato('Director del proyecto', nombrePorCodigo('QP')),
    dato('Objetivo general', lb.objetivoGeneral),
    dato('Hitos', `${formatoFecha(lb.plazo.inicio)} inicio · ${formatoFecha(lb.plazo.fin)} entrega final (${lb.plazo.dias} días de trabajo)`),
    dato('Presupuesto resumido', `Efectivo: tope ${s(lb.presupuesto.topeEfectivo)}. Valor referencial del trabajo: ${s(lb.trabajo.valorReferencial)} (no se desembolsa).`),
    dato('Interesados clave', INTERESADOS.filter(i => i.poder === 'Alto').map(i => i.nombre).join('; ')),
    h('div', { class: 'md:col-span-2' }, h('p', { class: 'font-bold text-gray-900' }, 'Requisitos de alto nivel'), lista(lb.alcance.incluye)),
    h('div', null, h('p', { class: 'font-bold text-gray-900' }, 'Fuera del alcance'), lista(lb.alcance.excluye)),
    h('div', null, h('p', { class: 'font-bold text-gray-900' }, 'Criterios de éxito'), lista(lb.criteriosExito)),
    h('div', { class: 'md:col-span-2' }, h('p', { class: 'font-bold text-gray-900 mb-1' }, 'Riesgos principales'),
      tabla(['N.º', 'Riesgo', 'Prob.', 'Impacto', 'Mitigación'], lb.riesgos.map(r => [r.id, r.texto, r.probabilidad, r.impacto, r.mitigacion]))));

  const unificacion = [
    ['Integrantes', '3 (carátula) y 5 (presupuesto y roles)', `${lb.equipo.integrantes.length} integrantes, roles combinados`],
    ['Valor del trabajo', 'S/ 0 en la tabla de presupuesto', `${lb.equipo.tamano} × ${lb.trabajo.horasPorIntegrante} h × ${s(lb.trabajo.valorHora)} = ${s(lb.trabajo.valorReferencial)} (referencial)`],
    ['Desembolso en efectivo', 'S/ 10 (tabla) y S/ 50 (texto e indicador)', `Un solo tope: ${s(lb.presupuesto.topeEfectivo)} (${lb.presupuesto.partidasEfectivo.map(p => `${p.concepto} ${s(p.monto)}`).join(' + ')})`],
    ['Meta de encuesta', '10 (objetivo) y 20 (indicador)', `Una sola meta: ${lb.metas.encuesta.minimo}; real ${lb.metas.encuesta.real}`],
    ['Meta de prueba', '3 (objetivo) y 5 (indicador)', `Una sola meta: ${lb.metas.prueba.minimo}; real = probadores registrados (${repos.usabilidad.get().sesiones.length})`],
    ['Plazo', '5 días (restricciones) y 6 días (riesgo R3)', `${lb.plazo.dias} días de trabajo`]
  ];

  const leccion = {
    situacion: h('input', { id: 'lec-situacion', class: 'campo', maxlength: 250, placeholder: 'Situación' }),
    impacto: h('input', { id: 'lec-impacto', class: 'campo', maxlength: 250, placeholder: 'Impacto' }),
    recomendacion: h('input', { id: 'lec-recomendacion', class: 'campo', maxlength: 250, placeholder: 'Recomendación' })
  };
  const agregarLeccion = e => {
    e.preventDefault();
    const v = Object.fromEntries(Object.entries(leccion).map(([k, el]) => [k, limpiarTexto(el.value)]));
    if (Object.values(v).some(x => x.length < 5)) { toast('Completa situación, impacto y recomendación (mínimo 5 caracteres cada uno).', 'error'); return; }
    repos.lecciones.update(l => { l.push({ id: `L${Date.now().toString(36)}`, ...v, fecha: fechaISO() }); });
    toast('Lección aprendida registrada.', 'ok');
    redibujar();
  };

  montar(contenedor,
    encabezado('Gestión de la integración', 'Monografía 02 · §4.3 · PMBOK cap. 4',
      'Convierte un conjunto de buenas secciones en un proyecto coherente: una sola fuente de cifras (src/js/config/lineaBase.js) alimenta todas las pantallas.'),
    seccion('Acta de constitución del proyecto', acta),
    seccion('Líneas base unificadas',
      tabla(['Dato', 'Valores encontrados en la Monografía 01', 'Valor único (línea base)'], unificacion),
      nota(`Responsable de integración: ${resp}. Antes de cada entrega se ejecuta la verificación de consistencia.`)),
    seccion(`Verificación de consistencia: ${contarContradicciones(consistencia)} contradicciones`,
      tabla(['N.º', 'Regla', 'Estado', 'Detalle'], consistencia.map(c => [c.id, c.inconsistencia, insignia(c.ok ? 'Coherente' : 'Contradicción', c.ok ? 'ok' : 'mal'), c.detalle]))),
    seccion(`Seguimiento de la EDT: ${avance.hecho} de ${avance.total} paquetes (${avance.pct} %)`,
      h('div', { class: 'w-full bg-gray-100 rounded-full h-2 mb-4', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(avance.pct), 'aria-label': 'Avance de la EDT' },
        h('div', { class: 'h-2 rounded-full bg-uni-maroon', style: { width: `${avance.pct}%` } })),
      tabla(['Paquete', 'Actividad', 'Inicio', 'Fin', 'Responsable', 'Terminado'], lb.paquetes.map(p => [
        p.id, p.actividad, formatoFecha(p.inicio), formatoFecha(p.fin), nombrePorCodigo(p.responsable),
        h('input', { type: 'checkbox', checked: !!hechos[p.id], 'aria-label': `Paquete ${p.id} terminado`, onchange: e => { repos.edt.update(x => { x[p.id] = e.target.checked; }); redibujar(); } })]))),
    seccion('Gestión del conocimiento: lecciones aprendidas (situación, impacto, recomendación)',
      tabla(['Fecha', 'Situación', 'Impacto', 'Recomendación'], lecciones.map(l => [formatoFecha(l.fecha), l.situacion, l.impacto, l.recomendacion])),
      h('form', { class: 'grid md:grid-cols-4 gap-3 mt-4 items-end', onsubmit: agregarLeccion, novalidate: true },
        campo('lec-situacion', 'Situación', leccion.situacion), campo('lec-impacto', 'Impacto', leccion.impacto), campo('lec-recomendacion', 'Recomendación', leccion.recomendacion),
        h('button', { type: 'submit', class: 'btn justify-center' }, icono('fa-solid fa-plus'), 'Agregar'))),
    seccion('Recomendaciones y mejoras', lista([
      'Redactar el acta de constitución al inicio y usarla como fuente única de cifras para todo el documento.',
      'Asignar un responsable de integración que realice la revisión de consistencia antes de cada entrega.',
      'Registrar las lecciones aprendidas en un formato estándar para reutilizarlas.'])));
}

const dato = (etiqueta, valor) => h('div', null, h('p', { class: 'font-bold text-gray-900' }, etiqueta), h('p', { class: 'text-gray-700' }, valor));
