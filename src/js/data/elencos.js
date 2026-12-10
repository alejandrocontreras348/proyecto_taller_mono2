// Catálogo de elencos del CCUNI.
// IMPORTANTE: los horarios son DATOS DE EJEMPLO (datosReales: false) hasta que la directiva de
// cada elenco los valide (Monografía 01, R2; Monografía 02, §4.2 «elenco piloto»).

const s = (dias, inicio, fin) => dias.map(dia => ({ dia, inicio, fin }));

export const ELENCOS = Object.freeze([
  { id: 1, nombre: 'CONJUNTO DE DANZAS ALTIPLANICAS', corto: 'CDAUNI', img: 'assets/img/elenco-1.svg', datosReales: false,
    sesiones: s(['Miércoles', 'Viernes', 'Sábado'], '18:00', '21:00') },
  { id: 2, nombre: 'TEATRO DE LA UNI', corto: 'TUNI', img: 'assets/img/elenco-2.svg', datosReales: false,
    sesiones: s(['Martes', 'Jueves'], '18:00', '20:00') },
  { id: 3, nombre: 'CORO POLIFÓNICO', corto: 'Coro', img: 'assets/img/elenco-3.svg', datosReales: false,
    sesiones: s(['Lunes', 'Miércoles'], '16:00', '18:00') },
  { id: 4, nombre: 'TUNA UNI', corto: 'Tuna', img: 'assets/img/elenco-4.svg', datosReales: false,
    sesiones: s(['Jueves', 'Sábado'], '20:00', '22:00') },
  { id: 5, nombre: 'CENTRO CULTURAL ANIME Y MANGA', corto: 'CCAM', img: 'assets/img/elenco-5.svg', datosReales: false,
    sesiones: s(['Viernes'], '18:00', '20:00') },
  { id: 6, nombre: 'CONJUNTO DE ZAMPOÑAS Y DANZAS', corto: 'CZDUNI', img: 'assets/img/elenco-6.svg', datosReales: false,
    sesiones: s(['Jueves', 'Sábado'], '18:00', '20:00') },
  { id: 7, nombre: 'CENTRO CULTURAL FOLKLORICO', corto: 'FOLKUNI', img: 'assets/img/elenco-7.svg', datosReales: false,
    sesiones: s(['Lunes', 'Viernes'], '18:00', '20:00') },
  { id: 8, nombre: 'ORQUESTA SINFÓNICA', corto: 'Orquesta', img: 'assets/img/elenco-8.svg', datosReales: false,
    sesiones: s(['Martes', 'Jueves'], '16:00', '18:00') }
]);

export const buscarElenco = id => ELENCOS.find(e => e.id === id) || null;

export const PUBLICACIONES = Object.freeze([
  { usuario: 'Coordinación CCUNI', hace: 'Hace 10 min', texto: '¡Estamos en plena preparación para el Festival de Tunas! Sigue nuestra cuenta oficial para ver el detrás de escena.', img: 'assets/img/elenco-4.svg' },
  { usuario: 'Coordinación CCUNI', hace: 'Hace 3 horas', texto: 'Ensayo general del Conjunto de Danzas Altiplánicas rumbo a la presentación de aniversario.', img: 'assets/img/elenco-1.svg' },
  { usuario: 'Coordinación CCUNI', hace: 'Ayer', texto: 'Nuevas inscripciones abiertas para el Coro Polifónico. ¡Anímate a formar parte!', img: 'assets/img/elenco-3.svg' }
]);
