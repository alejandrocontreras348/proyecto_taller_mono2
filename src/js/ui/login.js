import { $ } from './dom.js';
import { repos } from '../core/repos.js';
import { validarCorreoUNI, validarContrasena, fechaISO } from '../core/validadores.js';
import { VERSION_AVISO_PRIVACIDAD } from '../config/app.js';
import { abrirAviso } from './aviso.js';
import { bus } from '../core/eventos.js';

export function iniciarLogin({ alIngresar }) {
  const form = $('#loginForm');
  const error = $('#loginError');
  const mostrar = msg => { error.textContent = msg; };

  $('#verAviso').addEventListener('click', abrirAviso);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const correo = validarCorreoUNI($('#emailInput').value);
    if (!correo.ok) return fallar(correo.error, '#emailInput');
    const clave = validarContrasena($('#passwordInput').value);
    if (!clave.ok) return fallar(clave.error, '#passwordInput');
    if (!$('#consentimiento').checked) return fallar('Debes aceptar el aviso de uso de datos para continuar.', '#consentimiento');

    // No se conserva ni el correo ni la contraseña: solo que hubo sesión y el consentimiento.
    repos.sesion.set({ activa: true, consentimiento: { aceptado: true, fecha: fechaISO(), version: VERSION_AVISO_PRIVACIDAD } });
    $('#passwordInput').value = '';
    $('#emailInput').value = '';
    mostrar('');
    alIngresar();
  });

  function fallar(msg, selector) {
    mostrar(msg);
    $(selector).focus();
    bus.emit('ui:error', msg);
  }
}
