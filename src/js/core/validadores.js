// Validaciones de entrada. Devuelven {ok, error?, valor?}; nunca lanzan.
import { DIAS_SEMANA_JS, MAX_CHAT, MAX_MOTIVO, MIN_MOTIVO, MAX_NOTA } from '../config/app.js';

const ok = valor => ({ ok: true, valor });
const mal = error => ({ ok: false, error });

export const limpiarTexto = t => String(t ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();

export function validarCorreoUNI(correo) {
  const c = String(correo ?? '').trim().toLowerCase();
  if (!c) return mal('Ingresa tu correo institucional.');
  if (!/^[a-z0-9._%+-]+@uni\.(pe|edu\.pe)$/.test(c)) return mal('Usa tu correo institucional (@uni.pe).');
  return ok(c);
}

export function validarContrasena(p) {
  if (!p) return mal('Ingresa tu contraseña.');
  if (String(p).length < 6) return mal('La contraseña debe tener al menos 6 caracteres.');
  return ok(true);
}

/** Fecha ISO «YYYY-MM-DD» → Date local (evita el desfase de zona horaria de new Date('YYYY-MM-DD')). */
export function parsearFechaISO(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
}

export function fechaISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const nombreDia = iso => {
  const d = parsearFechaISO(iso);
  return d ? DIAS_SEMANA_JS[d.getDay()] : null;
};

export function validarFechaPasada(iso, hoy = fechaISO()) {
  if (!parsearFechaISO(iso)) return mal('Fecha no válida.');
  if (iso > hoy) return mal('No puedes registrar una fecha futura.');
  return ok(iso);
}

/** La fecha debe caer en un día de ensayo del elenco. */
export function validarDiaDeEnsayo(iso, elenco) {
  const dia = nombreDia(iso);
  if (!dia) return mal('Fecha no válida.');
  if (!elenco.sesiones.some(s => s.dia === dia)) {
    const dias = [...new Set(elenco.sesiones.map(s => s.dia))].join(', ');
    return mal(`${elenco.corto} ensaya ${dias}; el ${iso} es ${dia}.`);
  }
  return ok(iso);
}

export function validarMotivo(texto) {
  const t = limpiarTexto(texto);
  if (t.length < MIN_MOTIVO) return mal(`Describe el motivo con al menos ${MIN_MOTIVO} caracteres.`);
  if (t.length > MAX_MOTIVO) return mal(`El motivo no puede superar ${MAX_MOTIVO} caracteres.`);
  return ok(t);
}

export function validarMensajeChat(texto) {
  const t = limpiarTexto(texto);
  if (!t) return mal('Escribe un mensaje.');
  if (t.length > MAX_CHAT) return mal(`El mensaje no puede superar ${MAX_CHAT} caracteres.`);
  return ok(t);
}

export const validarNota = texto => {
  const t = limpiarTexto(texto);
  return t.length > MAX_NOTA ? mal(`La nota no puede superar ${MAX_NOTA} caracteres.`) : ok(t);
};

export const ESTADOS_ASISTENCIA = Object.freeze(['asistio', 'tardanza', 'falta', 'justificada']);
