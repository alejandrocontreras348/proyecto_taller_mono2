// Plan de gestión de beneficios y sostenibilidad (Monografía 02, §4.5).

export const BENEFICIOS = Object.freeze([
  { id: 'b1', beneficio: 'Menor deserción en los elencos', indicador: '% de integrantes que permanecen al final del ciclo', lineaBase: 'Por medir (el 35 % es un valor del modelo MSB, no una estadística)', meta: 'Reducir 10 puntos', horizonte: '2 ciclos', responsable: 'Coordinación del CCUNI', fuente: 'manual' },
  { id: 'b2', beneficio: 'Asistencia en parciales y finales', indicador: 'Asistencia promedio registrada en la aplicación', lineaBase: 'Por medir', meta: 'Mejorar 15 %', horizonte: '1 ciclo', responsable: 'Directivas de elencos', fuente: 'asistencia' },
  { id: 'b3', beneficio: 'Horarios visibles', indicador: 'Elencos con horario publicado y validado por su directiva', lineaBase: '0 de 8', meta: '8 de 8', horizonte: '1 ciclo', responsable: 'Coordinación del CCUNI', fuente: 'horarios' },
  { id: 'b4', beneficio: 'Uso real de la herramienta', indicador: 'Usuarios activos al mes', lineaBase: '0', meta: '100', horizonte: '1 ciclo', responsable: 'Responsable técnico', fuente: 'uso' }
]);

export const FRENTES_SOSTENIBILIDAD = Object.freeze([
  { id: 'tecnico', titulo: 'Técnico', descripcion: 'Quién mantiene el código y el alojamiento.', items: [
    { id: 'tec1', texto: 'Código documentado (README y docs/) para que otro equipo continúe el proyecto', hecho: true },
    { id: 'tec2', texto: 'Pruebas automáticas ejecutables con «npm test»', hecho: true },
    { id: 'tec3', texto: 'Responsable técnico designado después del curso', hecho: false } ] },
  { id: 'institucional', titulo: 'Institucional', descripcion: 'Qué área del CCUNI o de DIRSODES asume la herramienta.', items: [
    { id: 'ins1', texto: 'Presentación de la herramienta a la Coordinación del CCUNI', hecho: false },
    { id: 'ins2', texto: 'Área responsable de actualizar los horarios cada ciclo acordada', hecho: false },
    { id: 'ins3', texto: 'Elenco piloto con horarios reales identificado', hecho: false } ] },
  { id: 'legal', titulo: 'Legal y de datos', descripcion: 'Ley N.° 29733, Ley de Protección de Datos Personales.', items: [
    { id: 'leg1', texto: 'Aviso de privacidad visible y consentimiento antes del acceso', hecho: true },
    { id: 'leg2', texto: 'Solo se guardan los datos estrictamente necesarios (sin contraseñas, sin correo)', hecho: true },
    { id: 'leg3', texto: 'Derechos de acceso y cancelación: exportar y eliminar datos desde la aplicación', hecho: true } ] },
  { id: 'economico', titulo: 'Económico', descripcion: 'Costo de mantenerla si aumenta el número de usuarios.', items: [
    { id: 'eco1', texto: 'Costo mensual estimado con la calculadora de esta pantalla', hecho: false },
    { id: 'eco2', texto: 'Fuente de financiamiento del alojamiento definida', hecho: false } ] }
]);

export const RECOMENDACIONES_BENEFICIOS = Object.freeze([
  'Acordar con el CCUNI un responsable de la herramienta antes de cerrar el proyecto.',
  'Medir la línea base real de deserción con un elenco piloto antes de afirmar un impacto.',
  'Publicar un aviso de privacidad y solicitar solo los datos estrictamente necesarios.',
  'Documentar el código y su despliegue para que otro equipo pueda continuar el proyecto.'
]);

export const LECCIONES_INICIALES = Object.freeze([
  { id: 'L1', situacion: 'Se partió del diagnóstico de MSB para definir el problema y el grupo objetivo.', impacto: 'Positivo: no se empezó de cero y se ahorró tiempo.', recomendacion: 'Reutilizar diagnósticos previos como base de nuevos proyectos.', fecha: '2026-10-16' },
  { id: 'L2', situacion: 'El cambio de propósito al inicio de la semana redujo el tiempo disponible.', impacto: 'Menos días de trabajo y documento desactualizado.', recomendacion: 'Fijar el alcance el primer día y registrar todo cambio en el registro de cambios.', fecha: '2026-10-16' },
  { id: 'L3', situacion: 'Cada sección se redactó por separado y las cifras no coincidieron (9 inconsistencias).', impacto: 'Pérdida de credibilidad del documento.', recomendacion: 'Una línea base única y revisión de consistencia antes de cada entrega.', fecha: '2026-12-10' }
]);
