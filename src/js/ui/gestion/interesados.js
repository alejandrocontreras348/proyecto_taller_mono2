// §4.2 Gestión de los interesados: registro, matriz poder/interés, involucramiento y comunicaciones.
import { h, montar, icono, insignia, tabla, formatoFecha } from '../dom.js';
import { encabezado, seccion, lista, nota, campo, selector } from './comun.js';
import { INTERESADOS, NIVELES_PI, NIVELES_INVOLUCRAMIENTO, BUENAS_PRACTICAS_INTERESADOS } from '../../data/interesados.js';
import { ELENCOS } from '../../data/elencos.js';
import { estrategiaInteresado } from '../../core/metricas.js';
import { repos } from '../../core/repos.js';
import { fechaISO, limpiarTexto } from '../../core/validadores.js';
import { toast } from '../toast.js';

const CUADRANTES = [
  ['Mantener satisfecho', 'Alto poder · bajo interés'], ['Gestionar de cerca', 'Alto poder · alto interés'],
  ['Monitorear', 'Bajo poder · bajo interés'], ['Mantener informado', 'Bajo poder · alto interés']
];

export function interesadosVigentes() {
  const ov = repos.interesados.get();
  return INTERESADOS.map(i => ({ ...i, ...(ov[i.id] || {}) }));
}

export function dibujarInteresados(contenedor) {
  const redibujar = () => dibujarInteresados(contenedor);
  const lista_ = interesadosVigentes();
  const cambiar = (id, campo_, valor) => { repos.interesados.update(o => { o[id] = { ...(o[id] || {}), [campo_]: valor }; }); redibujar(); };
  const piloto = repos.piloto.get();
  const comunicaciones = repos.comunicaciones.get();

  const filas = lista_.map(i => [
    h('strong', null, i.nombre), i.interesEnProyecto,
    selector(`poder-${i.id}`, NIVELES_PI, i.poder, v => cambiar(i.id, 'poder', v), `Poder de ${i.nombre}`),
    selector(`interes-${i.id}`, NIVELES_PI, i.interes, v => cambiar(i.id, 'interes', v), `Interés de ${i.nombre}`),
    insignia(estrategiaInteresado(i.poder, i.interes), 'neutro'),
    h('div', { class: 'flex items-center gap-1' }, selector(`act-${i.id}`, NIVELES_INVOLUCRAMIENTO, i.actual, v => cambiar(i.id, 'actual', v), `Involucramiento actual de ${i.nombre}`), '→',
      selector(`des-${i.id}`, NIVELES_INVOLUCRAMIENTO, i.deseado, v => cambiar(i.id, 'deseado', v), `Involucramiento deseado de ${i.nombre}`)),
    brecha(i),
    h('input', { type: 'checkbox', checked: !!i.validado, 'aria-label': `Nivel validado con ${i.nombre}`, onchange: e => cambiar(i.id, 'validado', e.target.checked) })
  ]);

  const matriz = h('div', { class: 'grid grid-cols-2 gap-2 text-xs', role: 'group', 'aria-label': 'Matriz poder/interés' },
    CUADRANTES.map(([estrategia, ejes]) => h('div', { class: `rounded-xl border p-3 min-h-[110px] ${estrategia === 'Gestionar de cerca' ? 'bg-red-50 border-red-200' : estrategia === 'Mantener satisfecho' ? 'bg-amber-50 border-amber-200' : estrategia === 'Mantener informado' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}` },
      h('p', { class: 'font-black text-gray-900' }, estrategia), h('p', { class: 'text-[10px] text-gray-500 mb-2' }, ejes),
      h('ul', { class: 'space-y-1' }, lista_.filter(i => estrategiaInteresado(i.poder, i.interes) === estrategia).map(i => h('li', null, '• ', i.nombre))))));

  const form = {
    quien: h('select', { id: 'com-quien', class: 'campo' }, lista_.map(i => h('option', { value: i.id }, i.nombre))),
    mensaje: h('textarea', { id: 'com-mensaje', class: 'campo h-16', maxlength: 300, placeholder: 'Mensaje enviado' }),
    respuesta: h('input', { id: 'com-respuesta', class: 'campo', maxlength: 300, placeholder: 'Respuesta (déjalo vacío si aún no responde)' }),
    acuerdos: h('input', { id: 'com-acuerdos', class: 'campo', maxlength: 300, placeholder: 'Acuerdos' })
  };
  const agregar = e => {
    e.preventDefault();
    const mensaje = limpiarTexto(form.mensaje.value);
    if (mensaje.length < 5) { toast('Describe el mensaje enviado (mínimo 5 caracteres).', 'error'); return; }
    repos.comunicaciones.update(l => { l.push({ id: `M${Date.now().toString(36)}`, fecha: fechaISO(), interesado: form.quien.value, mensaje, respuesta: limpiarTexto(form.respuesta.value), acuerdos: limpiarTexto(form.acuerdos.value) }); });
    toast('Comunicación registrada.', 'ok');
    redibujar();
  };

  const sinRespuesta = lista_.filter(i => !comunicaciones.some(c => c.interesado === i.id && c.respuesta)).length;

  montar(contenedor,
    encabezado('Gestión de los interesados (stakeholders)', 'Monografía 02 · §4.2 · PMBOK cap. 13 · Mitchell et al. (1997)',
      'El éxito depende menos del código que de quienes controlan los horarios. Los niveles iniciales son estimaciones de la Monografía 01 y deben validarse con al menos un elenco o con la coordinación del CCUNI.'),
    seccion('Registro de interesados y estrategia',
      tabla(['Interesado', 'Interés en el proyecto', 'Poder', 'Interés', 'Estrategia', 'Actual → deseado', 'Brecha', 'Validado'], filas),
      nota('Cambia el poder o el interés y la estrategia se recalcula. «Validado» se marca cuando el nivel se confirmó con la propia persona o institución.')),
    seccion('Matriz poder/interés', matriz),
    seccion('Elenco piloto',
      h('p', { class: 'text-sm text-gray-700 mb-3' }, 'Una directiva de elenco que entregue horarios reales desde el inicio.'),
      campo('piloto', 'Elenco piloto', h('select', { id: 'piloto', class: 'campo max-w-sm', onchange: e => { repos.piloto.set(e.target.value ? Number(e.target.value) : null); redibujar(); } },
        h('option', { value: '' }, 'Sin definir'), ELENCOS.map(e => h('option', { value: e.id, selected: e.id === piloto }, e.nombre))))),
    seccion('Registro de comunicaciones',
      h('p', { class: 'text-sm text-gray-700 mb-3' }, comunicaciones.length ? `${comunicaciones.length} comunicación(es). Interesados que aún no responden: ${sinRespuesta} de ${lista_.length}.` : 'Aún no hay comunicaciones: registra qué se envió, si respondieron y qué se acordó.'),
      h('form', { class: 'grid grid-cols-1 md:grid-cols-2 gap-3 mb-4', onsubmit: agregar, novalidate: true },
        campo('com-quien', 'Interesado', form.quien), campo('com-mensaje', 'Mensaje enviado', form.mensaje),
        campo('com-respuesta', 'Respuesta', form.respuesta), campo('com-acuerdos', 'Acuerdos', form.acuerdos),
        h('div', null, h('button', { type: 'submit', class: 'btn' }, icono('fa-solid fa-plus'), 'Registrar comunicación'))),
      comunicaciones.length ? tabla(['Fecha', 'Interesado', 'Mensaje', 'Respuesta', 'Acuerdos'], [...comunicaciones].reverse().map(c => [formatoFecha(c.fecha), lista_.find(i => i.id === c.interesado)?.nombre, c.mensaje, c.respuesta || h('em', { class: 'text-gray-400' }, 'Sin respuesta'), c.acuerdos])) : null),
    seccion('Recomendaciones y mejoras', lista(BUENAS_PRACTICAS_INTERESADOS)));
}

function brecha(i) {
  const n = NIVELES_INVOLUCRAMIENTO.indexOf(i.deseado) - NIVELES_INVOLUCRAMIENTO.indexOf(i.actual);
  return insignia(n === 0 ? 'Sin brecha' : n > 0 ? `+${n} nivel(es)` : `${n} nivel(es)`, n === 0 ? 'ok' : n > 0 ? 'aviso' : 'neutro');
}
