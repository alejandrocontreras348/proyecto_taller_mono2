// Registro de cambios inicial (Monografía 02, §4.4). C1–C4 son retrospectivos (no se documentaron
// en su momento); C5–C7 son los cambios introducidos al implementar la Monografía 02.

export const ESTADOS_CAMBIO = Object.freeze(['Registrada', 'En análisis', 'Aprobada', 'Rechazada', 'Diferida', 'Implementada']);

export const PROCEDIMIENTO_CAMBIOS = Object.freeze([
  'Cualquier integrante registra la solicitud indicando qué cambia y por qué.',
  'El responsable de integración analiza su impacto en alcance, tiempo, costo, calidad y riesgos.',
  'El equipo decide en la reunión de coordinación; si el cambio afecta el alcance comprometido con el curso, se consulta al docente.',
  'Si se aprueba, se actualizan la EDT, el cronograma y el documento.',
  'Se comunica la decisión a los interesados afectados y se cierra la solicitud en el registro.'
]);

export const CAMBIOS_INICIALES = Object.freeze([
  { id: 'C1', titulo: 'Cambio de propósito del proyecto al inicio del trabajo', descripcion: 'El proyecto pasó de un enfoque distinto a un planificador de horarios para los elencos del CCUNI.', solicitante: 'Quicaño Pillpe, Gabriel', fecha: '2026-10-12',
    impacto: { alcance: 'Alto', tiempo: 'Alto', costo: 'Bajo', calidad: 'Medio', riesgos: 'Medio' }, observado: 'Menos días de trabajo, como reconoce la lección aprendida.', estado: 'Implementada', decision: 'Aprobado por el equipo; registrado retrospectivamente.', retrospectivo: true, documentado: true },
  { id: 'C2', titulo: 'De «diseño conceptual con datos ficticios» a aplicación desplegada', descripcion: 'El producto pasó de diseño en papel a una aplicación web desplegada.', solicitante: 'Trujillo Caqui, Piero', fecha: '2026-10-14',
    impacto: { alcance: 'Alto', tiempo: 'Medio', costo: 'Bajo', calidad: 'Alto', riesgos: 'Medio' }, observado: 'El texto de la monografía quedó desactualizado respecto del producto.', estado: 'Implementada', decision: 'Aprobado; el documento se actualiza con la Monografía 02.', retrospectivo: true, documentado: true },
  { id: 'C3', titulo: 'Funciones nuevas: login, ocupación, chat grupal, justificación de inasistencias, espacio de trabajo', descripcion: 'Se añadieron funciones fuera del alcance declarado sin ajustar pruebas ni riesgos de datos personales.', solicitante: 'Trujillo Caqui, Piero', fecha: '2026-10-14',
    impacto: { alcance: 'Alto', tiempo: 'Medio', costo: 'Bajo', calidad: 'Alto', riesgos: 'Alto' }, observado: 'Alcance mayor sin ajustar pruebas ni riesgos de datos personales.', estado: 'Aprobada', decision: 'Aprobada con condiciones: aviso de privacidad, mínimo de datos y pruebas. Chat y justificación quedan como simulación local.', retrospectivo: true, documentado: true },
  { id: 'C4', titulo: 'Metas de muestra distintas entre secciones', descripcion: 'Objetivos e indicadores usaban metas distintas (10 vs 20 respuestas; 3 vs 5 probadores).', solicitante: 'Equipo de revisión', fecha: '2026-10-16',
    impacto: { alcance: 'Bajo', tiempo: 'Bajo', costo: 'Bajo', calidad: 'Alto', riesgos: 'Bajo' }, observado: 'No se podía evaluar el cumplimiento de objetivos.', estado: 'Implementada', decision: 'Una sola meta por objetivo, definida en la línea base (src/js/config/lineaBase.js).', retrospectivo: true, documentado: true },
  { id: 'C5', titulo: 'Renombrar «Matrícula» a «Selección de talleres» y aclarar que es una simulación', descripcion: 'El alcance excluye la inscripción real; la interfaz hablaba de «matrícula» y «justificación oficial».', solicitante: 'Revisión Monografía 02 (inconsistencia 6)', fecha: '2026-12-10',
    impacto: { alcance: 'Bajo', tiempo: 'Bajo', costo: 'Bajo', calidad: 'Medio', riesgos: 'Bajo' }, observado: '', estado: 'Implementada', decision: 'Aprobada: la interfaz coincide con el alcance declarado.', retrospectivo: false, documentado: true },
  { id: 'C6', titulo: 'Persistir horario de clases y registrar asistencia y avance por taller', descripcion: 'El alcance promete seguimiento de asistencia y avance, pero la versión desplegada no lo implementaba.', solicitante: 'Revisión Monografía 02', fecha: '2026-12-10',
    impacto: { alcance: 'Medio', tiempo: 'Medio', costo: 'Bajo', calidad: 'Alto', riesgos: 'Bajo' }, observado: '', estado: 'Implementada', decision: 'Aprobada: cierra la brecha entre alcance y producto.', retrospectivo: false, documentado: true },
  { id: 'C7', titulo: 'Módulos de gestión PMBOK y prueba de usabilidad dentro de la aplicación', descripcion: 'Calidad, interesados, integración, cambios y beneficios pasan a ser verificables con datos de la propia herramienta.', solicitante: 'Monografía 02 – Grupo 4', fecha: '2026-12-10',
    impacto: { alcance: 'Medio', tiempo: 'Medio', costo: 'Bajo', calidad: 'Alto', riesgos: 'Bajo' }, observado: '', estado: 'Implementada', decision: 'Aprobada por el responsable de integración.', retrospectivo: false, documentado: true }
]);

export const NIVELES_IMPACTO = Object.freeze(['Bajo', 'Medio', 'Alto']);
export const AREAS_IMPACTO = Object.freeze(['alcance', 'tiempo', 'costo', 'calidad', 'riesgos']);

/** Funciones de la aplicación y el cambio que las autoriza. «activa: false» las desactiva sin borrar código. */
export const FUNCIONES = Object.freeze([
  { id: 'horario', nombre: 'Registro de horario de clases y detección de cruces', cambio: null, activa: true, alcanceOriginal: true },
  { id: 'seleccion', nombre: 'Selección de talleres compatibles', cambio: null, activa: true, alcanceOriginal: true },
  { id: 'asistencia', nombre: 'Seguimiento de asistencia y avance por taller', cambio: 'C6', activa: true, alcanceOriginal: true },
  { id: 'login', nombre: 'Acceso con correo institucional (demostración)', cambio: 'C3', activa: true, alcanceOriginal: false },
  { id: 'chat', nombre: 'Chat grupal por elenco (local)', cambio: 'C3', activa: true, alcanceOriginal: false },
  { id: 'justificacion', nombre: 'Justificación de inasistencias (local)', cambio: 'C3', activa: true, alcanceOriginal: false },
  { id: 'usabilidad', nombre: 'Prueba de usabilidad integrada', cambio: 'C7', activa: true, alcanceOriginal: false },
  { id: 'ocupacion', nombre: 'Selección de ocupación y espacio de trabajo', cambio: 'C3', activa: false, alcanceOriginal: false, nota: 'Diferida a una futura versión: no está en esta versión.' },
  { id: 'inscripcion', nombre: 'Inscripción real en los elencos', cambio: null, activa: false, alcanceOriginal: false, nota: 'Excluida del alcance.' }
]);
