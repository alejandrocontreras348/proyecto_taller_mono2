// Punto de entrada: conecta las vistas, el estado persistido y el flujo
// login → horario de clases → selección de talleres → intranet.
import { $ } from './ui/dom.js';
import { repos, backendNavegador, almacenamiento, migrarLegacy } from './core/repos.js';
import { fechaISO } from './core/validadores.js';
import { mostrarVista } from './ui/vistas.js';
import { iniciarLogin } from './ui/login.js';
import { iniciarHorarioClases } from './ui/horarioClases.js';
import { iniciarSeleccion, abrirSeleccion } from './ui/seleccion.js';
import { iniciarMisElencos } from './ui/mielenco.js';
import { abrirIntranet, mostrarTab, fijarContexto } from './ui/intranet.js';
import { iniciarUsabilidad } from './ui/usabilidad.js';
import { toast } from './ui/toast.js';

function irHorario() { horario.dibujar(); mostrarVista('horario'); }
function irSeleccion() { abrirSeleccion(); mostrarVista('match'); }
function irIntranet(tab) { mostrarVista('intranet'); abrirIntranet(); if (tab) mostrarTab(tab); }
function irLogin() { mostrarVista('login'); }

function cerrarSesion() {
  repos.sesion.update(s => { s.activa = false; });
  irLogin();
}

function eliminarDatos() {
  almacenamiento.borrarTodo();
  location.reload();
}

const horario = iniciarHorarioClases({ alAnalizar: irSeleccion });
iniciarLogin({ alIngresar: irHorario });
iniciarSeleccion({ alConfirmar: () => irIntranet('mielenco'), alVolver: irHorario });
iniciarMisElencos({ alElegir: irSeleccion });
iniciarUsabilidad();

$('#btnEditarHorario').addEventListener('click', irHorario);
$('#btnSalir').addEventListener('click', cerrarSesion);
$('#btnResetear').addEventListener('click', () => {
  if (confirm('¿Estás seguro de que quieres cerrar sesión y resetear todos los datos?')) eliminarDatos();
});

fijarContexto({ alEliminar: eliminarDatos });

// Registro de uso (indicador «uso real»): un día por fecha, solo en este dispositivo.
repos.actividad.update(a => { if (!a.dias.includes(fechaISO())) a.dias = [...a.dias, fechaISO()].slice(-120); });

// Arranque: se reanuda donde el alumno quedó.
migrarLegacy(repos, backendNavegador);
const sesion = repos.sesion.get();
if (!backendNavegador) toast('Tu navegador no permite guardar datos: se perderán al cerrar la pestaña.', 'aviso', 8000);

if (sesion.activa && repos.seleccion.get().length) irIntranet();
else if (sesion.activa) irHorario();
else irLogin();
