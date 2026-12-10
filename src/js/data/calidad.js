// Plan de calidad (Monografía 02, §4.1). Criterios de aceptación definidos ANTES de medir.

export const CRITERIOS_CALIDAD = Object.freeze({
  adecuacion: { atributo: 'Adecuación funcional', metrica: 'Cruces detectados correctamente en casos de prueba', criterio: '100 % de 10 casos preparados', verificacion: 'Casos con horario y resultado esperado (se ejecutan en esta pantalla)', umbral: 100, unidad: '%', sentido: 'min' },
  eficacia: { atributo: 'Eficacia', metrica: 'Usuarios que completan las 3 tareas de la guía', criterio: '80 % o más', verificacion: 'Prueba de usabilidad con al menos 5 estudiantes', umbral: 80, unidad: '%', sentido: 'min' },
  eficiencia: { atributo: 'Eficiencia', metrica: 'Tiempo para armar un horario con 2 talleres', criterio: '3 minutos o menos', verificacion: 'Medición automática durante la prueba', umbral: 180, unidad: 's', sentido: 'max' },
  satisfaccion: { atributo: 'Satisfacción', metrica: 'Puntaje de utilidad (escala 1 a 5)', criterio: 'Promedio de 4 o más', verificacion: 'Pregunta final de la guía', umbral: 4, unidad: '/5', sentido: 'min' },
  seguridad: { atributo: 'Seguridad y datos', metrica: 'Datos personales solicitados en el registro', criterio: 'Solo los necesarios, con aviso de uso', verificacion: 'Auditoría automática de lo almacenado', umbral: 0, unidad: '', sentido: 'max' },
  documento: { atributo: 'Calidad del documento', metrica: 'Contradicciones entre cifras y secciones', criterio: '0 contradicciones', verificacion: 'Verificación de consistencia sobre la línea base', umbral: 0, unidad: '', sentido: 'max' }
});

export const TAREAS_USABILIDAD = Object.freeze([
  { id: 't1', titulo: 'Tarea 1: registra tu horario de clases', ayuda: 'Marca al menos un bloque como «Ocupado» y pulsa «Analizar compatibilidad».' },
  { id: 't2', titulo: 'Tarea 2: elige dos talleres', ayuda: 'Selecciona dos talleres compatibles (fíjate cuáles muestran cruce) y pulsa «Confirmar selección».' },
  { id: 't3', titulo: 'Tarea 3: registra una asistencia', ayuda: 'En «Mis elencos», registra la asistencia a un taller y observa tu avance.' }
]);

export const RECOMENDACIONES_CALIDAD = Object.freeze([
  'Definir los criterios de aceptación durante la planificación, antes de construir el producto.',
  'Reportar siempre los resultados de la prueba con usuarios, incluso cuando no alcancen la meta, y analizar sus causas.',
  'Aplicar ciclos PDCA cortos: probar, corregir los errores críticos y volver a probar antes de la entrega.',
  'Incluir una lista de verificación de calidad del documento para eliminar contradicciones y textos pendientes.'
]);
