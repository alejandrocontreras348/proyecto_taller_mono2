// Registro de interesados (Monografía 02, §4.2). Valores iniciales estimados a partir de la
// Monografía 01: deben validarse con al menos un elenco o con la coordinación del CCUNI.

export const NIVELES_PI = ['Bajo', 'Medio', 'Alto'];
export const NIVELES_INVOLUCRAMIENTO = ['Desconocedor', 'Reticente', 'Neutral', 'Partidario', 'Líder'];

export const INTERESADOS = Object.freeze([
  { id: 'i1', nombre: 'Directivas de los 8 elencos', interesEnProyecto: 'Retener integrantes; controlan los horarios', poder: 'Alto', interes: 'Medio', actual: 'Desconocedor', deseado: 'Partidario' },
  { id: 'i2', nombre: 'Coordinación del CCUNI', interesEnProyecto: 'Planificar con mejor información', poder: 'Alto', interes: 'Medio', actual: 'Desconocedor', deseado: 'Líder' },
  { id: 'i3', nombre: 'DIRSODES', interesEnProyecto: 'Indicadores de responsabilidad social', poder: 'Alto', interes: 'Bajo', actual: 'Desconocedor', deseado: 'Partidario' },
  { id: 'i4', nombre: 'Facultades y escuelas', interesEnProyecto: 'Horarios oficiales; horas extracurriculares', poder: 'Alto', interes: 'Bajo', actual: 'Desconocedor', deseado: 'Neutral' },
  { id: 'i5', nombre: 'Estudiantes de los elencos', interesEnProyecto: 'Evitar cruces y seguir su avance', poder: 'Bajo', interes: 'Alto', actual: 'Neutral', deseado: 'Partidario' },
  { id: 'i6', nombre: 'Estudiantes interesados que no participan', interesEnProyecto: 'Conocer horarios compatibles', poder: 'Bajo', interes: 'Medio', actual: 'Desconocedor', deseado: 'Partidario' },
  { id: 'i7', nombre: 'Instructores de talleres', interesEnProyecto: 'Asistencia estable', poder: 'Medio', interes: 'Medio', actual: 'Desconocedor', deseado: 'Neutral' },
  { id: 'i8', nombre: 'Docente del curso', interesEnProyecto: 'Cumplimiento académico del proyecto', poder: 'Alto', interes: 'Alto', actual: 'Partidario', deseado: 'Partidario' }
]);

export const BUENAS_PRACTICAS_INTERESADOS = Object.freeze([
  'Involucrar a una directiva de elenco desde el inicio como «elenco piloto» que entregue horarios reales.',
  'Presentar la aplicación al CCUNI con el argumento de retención de integrantes (acomodación del diagnóstico MSB).',
  'Llevar un registro de comunicaciones con cada interesado (mensaje enviado, respuesta y acuerdos).',
  'Incluir a los interesados clave en la prueba del producto, no solo a estudiantes.'
]);
