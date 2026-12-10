// Derechos sobre los datos personales (Ley N.° 29733): aviso, inventario, exportar y eliminar.
import { h, montar, icono, tabla, descargar, formatoFecha } from '../dom.js';
import { encabezado, seccion, lista, nota } from './comun.js';
import { AVISO_PRIVACIDAD, DESCRIPCION_CLAVES } from '../../data/privacidad.js';
import { repos, almacenamiento } from '../../core/repos.js';
import { exportarDatos } from '../../core/repos.js';
import { auditarDatos } from './calidad.js';
import { toast } from '../toast.js';

export function dibujarPrivacidad(contenedor, { alEliminar }) {
  const inventario = almacenamiento.inventario();
  const consentimiento = repos.sesion.get().consentimiento;
  const auditoria = auditarDatos();
  const total = inventario.reduce((s, i) => s + i.bytes, 0);

  montar(contenedor,
    encabezado('Privacidad y datos', 'Ley N.° 29733 · Calidad: seguridad y datos', 'Solo se solicitan y guardan los datos estrictamente necesarios, siempre en este dispositivo.'),
    seccion(AVISO_PRIVACIDAD.titulo, AVISO_PRIVACIDAD.parrafos.map(p => h('p', { class: 'text-sm text-gray-700 mb-2' }, p)),
      consentimiento ? nota(`Consentimiento registrado el ${formatoFecha(consentimiento.fecha)} (versión del aviso ${consentimiento.version}).`) : null),
    seccion('Qué hay guardado en este dispositivo',
      tabla(['Clave', 'Contenido', 'Tamaño (caracteres)'], inventario.map(i => [h('code', null, i.clave), DESCRIPCION_CLAVES[i.clave] || 'No declarada', i.bytes])),
      nota(`Total: ${total} caracteres en ${inventario.length} claves. Auditoría: ${auditoria.hallazgos.length ? auditoria.hallazgos.join('; ') : 'sin contraseñas, correos ni datos de identidad'}. ${almacenamiento.persistente ? '' : 'Atención: el navegador no permite guardar; los datos se pierden al cerrar la pestaña.'}`)),
    seccion('Tus derechos (acceso y cancelación)', h('div', { class: 'flex flex-wrap gap-3' },
      h('button', { type: 'button', class: 'btn', onclick: () => { descargar('mis-datos-ccuni.json', JSON.stringify(exportarDatos(repos), null, 2)); toast('Datos exportados.', 'ok'); } }, icono('fa-solid fa-download'), 'Exportar mis datos'),
      h('button', { type: 'button', class: 'btn btn-peligro', onclick: () => { if (confirm('¿Eliminar TODOS tus datos guardados en este dispositivo? Esta acción no se puede deshacer.')) alEliminar(); } }, icono('fa-solid fa-trash'), 'Eliminar mis datos'))),
    seccion('Recomendaciones', lista(['Publicar un aviso de privacidad y solicitar solo los datos estrictamente necesarios.', 'Cualquier dato nuevo exige una solicitud de cambio (ver Gestión de cambios) y actualizar este aviso.'])));
}
