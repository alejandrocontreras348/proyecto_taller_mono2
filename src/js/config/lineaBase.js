// FUENTE ÚNICA DE CIFRAS DEL PROYECTO (Monografía 02, §4.3 Gestión de la integración).
//
// Todas las pantallas y verificaciones leen de aquí. Corrige las contradicciones detectadas en
// la Monografía 01 (§2.4): tamaño del equipo, presupuesto, metas de muestra y plazo.
// Si una cifra cambia, se cambia SOLO en este archivo y se registra una solicitud de cambio.

const integrantes = [
  { codigo: 'PC', nombre: 'Paredes Curi, Víctor Junior', roles: ['Analista de encuesta', 'Responsable de indicadores y riesgos'] },
  { codigo: 'QP', nombre: 'Quicaño Pillpe, Gabriel Omar', roles: ['Jefe de proyecto', 'Responsable de integración', 'Responsable de documentación'] },
  { codigo: 'TC', nombre: 'Trujillo Caqui, Piero Max', roles: ['Responsable de diseño del producto', 'Responsable de pruebas'] }
];

const horasPorIntegrante = 15;
const valorHora = 10; // S/ por hora, valor referencial: el tiempo del equipo no se desembolsa.

const partidasEfectivo = [
  { concepto: 'Internet y energía', monto: 20, nota: 'Estimado' },
  { concepto: 'Impresiones', monto: 10, nota: 'Estimado' },
  { concepto: 'Contingencia', monto: 20, nota: 'Estimado' }
];

const plazo = { inicio: '2026-10-12', fin: '2026-10-16', dias: 5 };

const riesgos = [
  { id: 'R1', texto: 'Pocas respuestas a la encuesta o pocos voluntarios para la prueba.', probabilidad: 'Alta', impacto: 'Alto', mitigacion: 'Difundir desde el primer día por los grupos de los elencos y de las facultades; encuesta de 5 minutos; reducir la meta mínima si es necesario.' },
  { id: 'R2', texto: 'Los elencos no entregan horarios reales.', probabilidad: 'Media', impacto: 'Medio', mitigacion: 'Usar datos de ejemplo marcados como ficticios; pedir los horarios de un elenco piloto; plantear el beneficio como retención de integrantes.' },
  { id: 'R3', texto: `Falta de tiempo por el plazo de ${plazo.dias} días de trabajo y otros cursos.`, probabilidad: 'Alta', impacto: 'Alto', mitigacion: 'Priorizar los entregables obligatorios, reuniones de 20 minutos, tareas con responsable y fecha.' },
  { id: 'R4', texto: 'Aporte individual desigual o evidencias incompletas.', probabilidad: 'Media', impacto: 'Alto', mitigacion: 'Cada integrante guarda evidencias desde el día 1; lista de verificación el día antes de la entrega.' },
  { id: 'R5', texto: 'Presentar como hechos las hipótesis o las cifras de los modelos de MSB.', probabilidad: 'Media', impacto: 'Medio', mitigacion: 'Escribir «según el modelo» o «hipótesis» en cada caso y hacer revisión cruzada antes de entregar.' }
];

const paquetes = [
  { id: '1.1', actividad: 'Acta de constitución y objetivos', inicio: '2026-10-12', fin: '2026-10-12', responsable: 'QP' },
  { id: '1.2', actividad: 'Registro de interesados', inicio: '2026-10-12', fin: '2026-10-12', responsable: 'PC' },
  { id: '1.3', actividad: 'Diagnóstico del problema (base MSB)', inicio: '2026-10-12', fin: '2026-10-13', responsable: 'QP' },
  { id: '2.1', actividad: 'Alcance y EDT', inicio: '2026-10-13', fin: '2026-10-13', responsable: 'QP' },
  { id: '2.2', actividad: 'Cronograma y recursos', inicio: '2026-10-13', fin: '2026-10-13', responsable: 'QP' },
  { id: '2.3', actividad: 'Presupuesto estimado', inicio: '2026-10-13', fin: '2026-10-13', responsable: 'QP' },
  { id: '2.4', actividad: 'Matriz de riesgos', inicio: '2026-10-13', fin: '2026-10-14', responsable: 'QP' },
  { id: '3.1', actividad: 'Encuesta a estudiantes', inicio: '2026-10-13', fin: '2026-10-14', responsable: 'PC' },
  { id: '3.2', actividad: 'Diseño del producto', inicio: '2026-10-13', fin: '2026-10-15', responsable: 'TC' },
  { id: '3.3', actividad: 'Prueba con usuarios', inicio: '2026-10-14', fin: '2026-10-15', responsable: 'TC' },
  { id: '3.4', actividad: 'Coordinación del equipo', inicio: '2026-10-12', fin: '2026-10-16', responsable: 'TC' },
  { id: '4.1', actividad: 'Indicadores de avance', inicio: '2026-10-12', fin: '2026-10-16', responsable: 'PC' },
  { id: '4.2', actividad: 'Reporte de avance y ajustes', inicio: '2026-10-14', fin: '2026-10-16', responsable: 'PC' },
  { id: '5.1', actividad: 'Resultados e indicadores de impacto', inicio: '2026-10-15', fin: '2026-10-16', responsable: 'PC' },
  { id: '5.2', actividad: 'Lecciones aprendidas y conclusiones', inicio: '2026-10-15', fin: '2026-10-16', responsable: 'Todos' },
  { id: '5.3', actividad: 'Video de evidencias individuales', inicio: '2026-10-15', fin: '2026-10-16', responsable: 'Todos' },
  { id: '5.4', actividad: 'Entrega final', inicio: '2026-10-16', fin: '2026-10-16', responsable: 'Todos' }
];

export const LINEA_BASE = Object.freeze({
  proyecto: {
    nombre: 'UNI Cultura Horarios',
    subtitulo: 'Planificador de horarios y seguimiento de talleres en los elencos del CCUNI',
    curso: 'Taller de Efectividad Personal',
    docente: 'Hiromoto Hiromoto, Felipe Tsutomu',
    version: '2.0.0',
    proposito: 'Reducir los cruces de horario entre las clases y los talleres de los elencos del CCUNI.',
    patrocinador: 'Docente del curso y, de ser posible, la Coordinación del CCUNI'
  },
  equipo: { tamano: 3, integrantes },
  plazo,
  trabajo: {
    horasPorIntegrante,
    valorHora,
    // Derivado: 3 × 15 h × S/ 10 = S/ 450 (referencial, no se desembolsa).
    valorReferencial: integrantes.length * horasPorIntegrante * valorHora
  },
  presupuesto: {
    moneda: 'S/',
    partidasEfectivo,
    // Un solo tope, sustentado con la suma de sus partidas (no hay otro valor en el documento).
    topeEfectivo: partidasEfectivo.reduce((s, p) => s + p.monto, 0),
    gastoRealEfectivo: 0
  },
  metas: {
    // Una sola meta por objetivo; el valor real se reporta frente a ella.
    encuesta: { minimo: 10, real: 14 },
    prueba: { minimo: 5 } // el real sale de las sesiones de usabilidad registradas
  },
  objetivoGeneral: 'Diseñar y evaluar de forma preliminar un planificador que ayude a los estudiantes de la UNI a conciliar su horario académico con los talleres de los elencos y a seguir su avance en ellos.',
  alcance: {
    incluye: [
      'Documentación de la monografía según el instructivo.',
      'Planificador: registro del horario de clases, catálogo de talleres, detección de cruces, seguimiento de asistencia y avance.',
      'Encuesta breve y prueba de usabilidad con una muestra pequeña.',
      'Indicadores de monitoreo y de impacto.'
    ],
    excluye: [
      'Integración con los sistemas de la UNI o acceso a horarios oficiales.',
      'Inscripción real en los elencos o validación de créditos.',
      'Cambios en la gobernanza del CCUNI.'
    ]
  },
  criteriosExito: [
    'Cruces detectados correctamente en el 100 % de los casos de prueba.',
    'Al menos 80 % de los probadores completa las 3 tareas de la guía.',
    'Armar un horario con 2 talleres toma 3 minutos o menos.',
    'Utilidad percibida promedio de 4 o más (escala 1 a 5).'
  ],
  riesgos,
  paquetes,
  roles: { responsableIntegracion: 'QP' }
});

/** Días de trabajo (lunes a viernes) entre dos fechas ISO, ambas incluidas. */
export function diasLaborables(inicioISO, finISO) {
  const [y1, m1, d1] = inicioISO.split('-').map(Number);
  const [y2, m2, d2] = finISO.split('-').map(Number);
  const fin = new Date(y2, m2 - 1, d2);
  let n = 0;
  for (let d = new Date(y1, m1 - 1, d1); d <= fin; d.setDate(d.getDate() + 1)) {
    const dia = d.getDay();
    if (dia !== 0 && dia !== 6) n++;
  }
  return n;
}
