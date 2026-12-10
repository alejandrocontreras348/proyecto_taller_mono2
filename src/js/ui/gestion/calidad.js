// §4.1 Gestión de la calidad: criterios de aceptación medidos con datos reales de la herramienta.
import { h, montar, icono, insignia, tabla, descargar } from '../dom.js';
import { encabezado, seccion, lista, nota, ESTADO_CRITERIO } from './comun.js';
import { CRITERIOS_CALIDAD, RECOMENDACIONES_CALIDAD } from '../../data/calidad.js';
import { ejecutarCasos } from '../../core/casosPrueba.js';
import { resumenUsabilidad, evaluarCriterio } from '../../core/metricas.js';
import { verificarConsistencia, contarContradicciones } from '../../core/consistencia.js';
import { LINEA_BASE } from '../../config/lineaBase.js';
import { FUNCIONES } from '../../data/cambios.js';
import { repos, almacenamiento } from '../../core/repos.js';
import { DESCRIPCION_CLAVES } from '../../data/privacidad.js';
import { toast } from '../toast.js';

const PROHIBIDOS = /contrase|password|correo|e-?mail|nombre|c[oó]digo/i;

/** Auditoría de «Seguridad y datos»: ninguna clave almacenada puede contener datos de identidad. */
export function auditarDatos() {
  const inventario = almacenamiento.inventario();
  const hallazgos = [];
  for (const { clave } of inventario) {
    if (!(clave in DESCRIPCION_CLAVES)) hallazgos.push(`Clave sin declarar: ${clave}`);
    const crudo = JSON.stringify(almacenamiento.get(clave));
    // Se revisan los nombres de campos (claves JSON), no el contenido libre que escribe el usuario.
    for (const m of crudo.matchAll(/"([^"]+)":/g)) if (PROHIBIDOS.test(m[1])) hallazgos.push(`Campo «${m[1]}» en ${clave}`);
  }
  return { hallazgos, claves: inventario.length };
}

export function datosCalidad() {
  const casos = ejecutarCasos();
  const uso = resumenUsabilidad(repos.usabilidad.get().sesiones);
  const consistencia = verificarConsistencia(LINEA_BASE, { funciones: FUNCIONES, cambios: repos.cambios.get() });
  const auditoria = auditarDatos();
  return { casos, uso, consistencia, auditoria };
}

export function dibujarCalidad(contenedor) {
  const { casos, uso, consistencia, auditoria } = datosCalidad();
  const contradicciones = contarContradicciones(consistencia);
  const C = CRITERIOS_CALIDAD;
  const medidas = [
    ['adecuacion', casos.porcentaje, `${casos.aprobados} de ${casos.total} casos (${casos.porcentaje} %)`],
    ['eficacia', uso.eficacia, uso.n ? `${uso.eficacia} % de ${uso.n} probador(es)` : 'Sin pruebas registradas'],
    ['eficiencia', uso.tiempoPromedioS, uso.tiempoPromedioS === null ? 'Sin pruebas registradas' : `${uso.tiempoPromedioS} s en promedio`],
    ['satisfaccion', uso.satisfaccion, uso.satisfaccion === null ? 'Sin pruebas registradas' : `${uso.satisfaccion} / 5`],
    ['seguridad', auditoria.hallazgos.length, auditoria.hallazgos.length ? `${auditoria.hallazgos.length} hallazgo(s)` : `0 hallazgos en ${auditoria.claves} claves`],
    ['documento', contradicciones, `${contradicciones} contradicciones de ${consistencia.length} reglas`]
  ];

  const filas = medidas.map(([k, valor, texto]) => {
    const c = C[k];
    const [etiqueta, tipo] = ESTADO_CRITERIO[evaluarCriterio(valor, c)];
    return [h('strong', null, c.atributo), c.metrica, c.criterio, texto, insignia(etiqueta, tipo)];
  });

  const meta = LINEA_BASE.metas.prueba.minimo;
  const faltan = Math.max(0, meta - uso.n);

  montar(contenedor,
    encabezado('Gestión de la calidad del proyecto', 'Monografía 02 · §4.1 · PMBOK cap. 8 · ISO/IEC 25010 · ISO 9241-11',
      'Los criterios de aceptación se definieron antes de medir; los resultados se calculan con datos reales de esta herramienta (aunque no alcancen la meta).'),
    seccion('Plan de calidad: criterio y resultado', tabla(['Atributo', 'Métrica', 'Criterio de aceptación', 'Resultado actual', 'Estado'], filas),
      nota(`Prueba de usabilidad: ${uso.n} probador(es) registrado(s); meta de la línea base: ${meta}${faltan ? ` (faltan ${faltan})` : ' (cumplida)'}. Cuando hay menos probadores que la meta, el resultado se reporta igualmente y se señala como insuficiente.`)),
    seccion('Adecuación funcional: 10 casos de prueba de cruces',
      h('p', { class: 'text-xs text-gray-500 mb-3' }, 'Los mismos casos se ejecutan con «npm test». Cada uno compara el estado calculado con el esperado.'),
      tabla(['N.º', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], casos.resultados.map(r => [r.id, r.descripcion, r.esperado, r.obtenido, insignia(r.ok ? 'Pasa' : 'Falla', r.ok ? 'ok' : 'mal')]))),
    seccion('Prueba de usabilidad (ISO 9241-11: eficacia, eficiencia y satisfacción)',
      h('p', { class: 'text-sm text-gray-700 mb-3' }, 'Pulsa «Iniciar prueba»: aparece una guía de 3 tareas con cronómetro. Al terminar, el probador califica la utilidad de 1 a 5. No se guardan datos personales.'),
      h('div', { class: 'flex flex-wrap gap-2 mb-4' },
        h('button', { type: 'button', class: 'btn', onclick: () => document.dispatchEvent(new CustomEvent('usabilidad:iniciar')) }, icono('fa-solid fa-flask'), 'Iniciar prueba'),
        h('button', { type: 'button', class: 'btn btn-claro', onclick: () => descargar('usabilidad.json', JSON.stringify(repos.usabilidad.get().sesiones, null, 2)) }, icono('fa-solid fa-download'), 'Exportar resultados'),
        h('label', { class: 'btn btn-claro cursor-pointer' }, icono('fa-solid fa-file-import'), 'Importar resultados',
          h('input', { type: 'file', accept: 'application/json', class: 'sr-only', onchange: e => importar(e, () => dibujarCalidad(contenedor)) }))),
      tablaSesiones()),
    seccion('Seguridad y datos: auditoría automática',
      auditoria.hallazgos.length ? lista(auditoria.hallazgos) : h('p', { class: 'text-sm text-emerald-700 font-bold' }, icono('fa-solid fa-circle-check', 'mr-1'), `Se revisaron ${auditoria.claves} claves almacenadas: no hay contraseñas, correos ni datos de identidad.`)),
    seccion('Calidad del documento: verificación de consistencia',
      tabla(['N.º', 'Inconsistencia de la Monografía 01', 'Estado', 'Detalle'], consistencia.map(c => [c.id, c.inconsistencia, insignia(c.ok ? 'Coherente' : 'Contradicción', c.ok ? 'ok' : 'mal'), c.detalle]))),
    seccion('Recomendaciones y mejoras', lista(RECOMENDACIONES_CALIDAD)));
}

function tablaSesiones() {
  const sesiones = repos.usabilidad.get().sesiones;
  if (!sesiones.length) return h('p', { class: 'text-xs text-gray-400' }, 'Aún no hay sesiones de prueba registradas.');
  return tabla(['Fecha', 'Tareas', 'Armar horario', 'Errores', 'Utilidad'], sesiones.map(s => [
    s.fecha, `${Object.values(s.tareas).filter(t => t.ok).length}/3`,
    typeof s.tiempoArmarHorarioMs === 'number' ? `${Math.round(s.tiempoArmarHorarioMs / 1000)} s` : '—', s.errores ?? 0, s.calificacion ?? '—']));
}

/** Importa sesiones de otros dispositivos (cada probador usa su propio navegador). Valida y evita duplicados. */
function importar(evento, alTerminar) {
  const archivo = evento.target.files[0];
  if (!archivo) return;
  archivo.text().then(texto => {
    const datos = JSON.parse(texto);
    if (!Array.isArray(datos)) throw new Error('formato');
    const validas = datos.filter(s => s && typeof s.id === 'string' && s.tareas && typeof s.tareas === 'object' && Number.isFinite(s.calificacion) && s.calificacion >= 1 && s.calificacion <= 5);
    repos.usabilidad.update(u => {
      const ids = new Set(u.sesiones.map(s => s.id));
      for (const s of validas) if (!ids.has(s.id)) u.sesiones.push({ id: s.id, fecha: String(s.fecha || ''), tareas: s.tareas, tiempoArmarHorarioMs: s.tiempoArmarHorarioMs ?? null, calificacion: s.calificacion, errores: Number(s.errores) || 0, comentario: String(s.comentario || '').slice(0, 200) });
    });
    toast(`Se importaron ${validas.length} sesión(es) válidas.`, 'ok');
    alTerminar();
  }).catch(() => toast('El archivo no tiene el formato esperado.', 'error'));
}
