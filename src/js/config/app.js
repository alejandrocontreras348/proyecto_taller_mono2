// Constantes de la aplicación. Nada de aquí depende del DOM.

export const NAMESPACE = 'ccuni:v2:';
export const CLAVE_LEGACY_MATRICULAS = 'ccuni_matriculas_multiples';

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
// Nombres según Date#getDay() (0 = domingo).
export const DIAS_SEMANA_JS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// El alumno marca bloques de 2 horas. 08:00 a 22:00 cubre clases de mañana, tarde y noche.
export const DURACION_BLOQUE_MIN = 120;
export const HORAS_BLOQUE = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

export const VERSION_AVISO_PRIVACIDAD = '2026-12-10';

export const MAX_CHAT = 300;
export const MAX_MOTIVO = 500;
export const MIN_MOTIVO = 10;
export const MAX_NOTA = 200;

// Paleta [fondo, texto] para el horario semanal, una por elenco.
export const COLORES_ELENCO = [
  ['#fff1f2', '#9f1239'], ['#eff6ff', '#1e40af'], ['#ecfdf5', '#065f46'], ['#faf5ff', '#6b21a8'],
  ['#fff7ed', '#9a3412'], ['#ecfeff', '#155e75'], ['#fdf2f8', '#9d174d'], ['#eef2ff', '#3730a3']
];
