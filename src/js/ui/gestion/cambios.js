// §4.4 Gestión de cambios: solicitudes, análisis de impacto, decisión y funciones por cambio.
import { h, montar, icono, insignia, tabla, formatoFecha } from '../dom.js';
import { encabezado, seccion, lista, nota, campo, selector } from './comun.js';
import { ESTADOS_CAMBIO, PROCEDIMIENTO_CAMBIOS, NIVELES_IMPACTO, AREAS_IMPACTO, FUNCIONES } from '../../data/cambios.js';
import { repos } from '../../core/repos.js';
import { fechaISO, limpiarTexto } from '../../core/validadores.js';
import { toast } from '../toast.js';

const TIPO_ESTADO = { Registrada: 'neutro', 'En análisis': 'aviso', Aprobada: 'ok', Rechazada: 'mal', Diferida: 'aviso', Implementada: 'ok' };
const TIPO_IMPACTO = { Bajo: 'ok', Medio: 'aviso', Alto: 'mal' };

/** Próximo identificador C<n> sin repetir los existentes. */
export const siguienteId = cambios => `C${cambios.reduce((m, c) => Math.max(m, Number(c.id.slice(1)) || 0), 0) + 1}`;

export function dibujarCambios(contenedor) {
  const redibujar = () => dibujarCambios(contenedor);
  const cambios = repos.cambios.get();
  const actualizar = (id, campos) => { repos.cambios.update(l => { const c = l.find(x => x.id === id); if (c) Object.assign(c, campos); }); redibujar(); };

  const f = {
    titulo: h('input', { id: 'cb-titulo', class: 'campo', maxlength: 160, placeholder: 'Qué cambia' }),
    descripcion: h('textarea', { id: 'cb-desc', class: 'campo h-16', maxlength: 400, placeholder: 'Por qué se solicita' }),
    solicitante: h('input', { id: 'cb-solicitante', class: 'campo', maxlength: 80, placeholder: 'Integrante que solicita' }),
    impacto: Object.fromEntries(AREAS_IMPACTO.map(a => [a, h('select', { id: `cb-imp-${a}`, class: 'campo', 'aria-label': `Impacto en ${a}` }, NIVELES_IMPACTO.map(n => h('option', { value: n }, n)))]))
  };
  const agregar = e => {
    e.preventDefault();
    const titulo = limpiarTexto(f.titulo.value);
    const descripcion = limpiarTexto(f.descripcion.value);
    if (titulo.length < 8 || descripcion.length < 8) { toast('Indica qué cambia y por qué (mínimo 8 caracteres cada uno).', 'error'); return; }
    repos.cambios.update(l => {
      l.push({ id: siguienteId(l), titulo, descripcion, solicitante: limpiarTexto(f.solicitante.value) || 'Sin indicar', fecha: fechaISO(),
        impacto: Object.fromEntries(AREAS_IMPACTO.map(a => [a, f.impacto[a].value])), observado: '', estado: 'Registrada', decision: '', retrospectivo: false, documentado: true });
    });
    toast('Solicitud de cambio registrada. Pasa a análisis del responsable de integración.', 'ok');
    redibujar();
  };

  const filas = cambios.map(c => [
    h('strong', null, c.id), h('div', null, h('p', { class: 'font-bold' }, c.titulo), h('p', { class: 'text-gray-500' }, c.descripcion)),
    c.retrospectivo ? insignia('Retrospectivo', 'neutro') : formatoFecha(c.fecha),
    h('div', { class: 'flex flex-wrap gap-1' }, AREAS_IMPACTO.map(a => h('span', { title: a }, insignia(`${a.slice(0, 3)}: ${c.impacto[a]}`, TIPO_IMPACTO[c.impacto[a]])))),
    selector(`estado-${c.id}`, ESTADOS_CAMBIO, c.estado, v => actualizar(c.id, { estado: v }), `Estado de ${c.id}`),
    h('textarea', { class: 'campo h-14 min-w-[180px]', maxlength: 300, 'aria-label': `Decisión de ${c.id}`, onchange: e => actualizar(c.id, { decision: limpiarTexto(e.target.value) }) }, c.decision)
  ]);
  // El valor de un <textarea> se fija con textContent; h() ya lo añadió como texto hijo.

  const diferidos = cambios.filter(c => c.estado === 'Diferida');
  const sinDecision = cambios.filter(c => ['Registrada', 'En análisis'].includes(c.estado)).length;

  montar(contenedor,
    encabezado('Gestión de cambios', 'Monografía 02 · §4.4 · PMBOK 4.6 · Realizar el control integrado de cambios',
      'Los cambios no son un problema en sí mismos; el problema es no controlarlos. C1–C4 se registraron retrospectivamente porque en la Monografía 01 no se documentaron.'),
    seccion('Procedimiento de control de cambios (equipo de tres personas)', h('ol', { class: 'list-decimal pl-5 space-y-1 text-sm text-gray-700' }, PROCEDIMIENTO_CAMBIOS.map(p => h('li', null, p)))),
    seccion(`Registro de cambios (${cambios.length}; ${sinDecision} sin decisión)`, tabla(['N.º', 'Cambio', 'Fecha', 'Impacto (alcance, tiempo, costo, calidad, riesgos)', 'Estado', 'Decisión'], filas),
      nota('El estado y la decisión se editan aquí. Una función fuera del alcance original solo se considera autorizada si su cambio está «Aprobada» o «Implementada» (ver verificación de consistencia).')),
    seccion('Nueva solicitud de cambio',
      h('form', { class: 'grid md:grid-cols-2 gap-3', onsubmit: agregar, novalidate: true },
        campo('cb-titulo', 'Cambio solicitado', f.titulo), campo('cb-solicitante', 'Solicitante', f.solicitante),
        h('div', { class: 'md:col-span-2' }, campo('cb-desc', 'Justificación', f.descripcion)),
        h('div', { class: 'md:col-span-2 grid grid-cols-2 md:grid-cols-5 gap-3' }, AREAS_IMPACTO.map(a => campo(`cb-imp-${a}`, `Impacto: ${a}`, f.impacto[a]))),
        h('div', null, h('button', { type: 'submit', class: 'btn' }, icono('fa-solid fa-plus'), 'Registrar solicitud')))),
    seccion('Funciones de la aplicación y cambio que las autoriza',
      tabla(['Función', 'Alcance original', 'Cambio', 'Estado'], FUNCIONES.map(fn => {
        const cambio = cambios.find(c => c.id === fn.cambio);
        return [fn.nombre + (fn.nota ? ` — ${fn.nota}` : ''), fn.alcanceOriginal ? 'Sí' : 'No', fn.cambio ? `${fn.cambio} (${cambio?.estado ?? '—'})` : '—', insignia(fn.activa ? 'Activa' : 'Desactivada', fn.activa ? 'ok' : 'neutro')];
      })),
      nota('Las banderas están en src/js/data/cambios.js (FUNCIONES). Apagar una función no borra su código.')),
    seccion('Futuras versiones (cambios diferidos)', diferidos.length ? lista(diferidos.map(c => `${c.id}: ${c.titulo}`)) : h('p', { class: 'text-sm text-gray-500' }, 'No hay cambios diferidos. Marca una solicitud como «Diferida» cuando el plazo no permita probarla.')),
    seccion('Recomendaciones y mejoras', lista([
      'Usar un registro de cambios simple desde el primer día del proyecto.',
      'Separar las funciones nuevas en una lista de «futuras versiones» cuando el plazo no permite probarlas.',
      'Actualizar el documento cada vez que se apruebe un cambio, para que describa el producto real.'])));
}
