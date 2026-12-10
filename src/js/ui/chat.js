import { h, montar, icono } from './dom.js';
import { repos } from '../core/repos.js';
import { validarMensajeChat } from '../core/validadores.js';
import { MAX_CHAT } from '../config/app.js';
import { funcionActiva } from '../core/funciones.js';
import { toast } from './toast.js';

const MAX_GUARDADOS = 200;
const BIENVENIDA = 'Estimados estudiantes, registren sus asistencias a través de esta intranet para evitar alertas automáticas de deserción.';

export function dibujarChat(contenedor, elencoId) {
  if (!funcionActiva('chat')) {
    montar(contenedor, h('p', { class: 'p-4 text-sm text-gray-500' }, 'Función desactivada (ver Gestión de cambios).'));
    return;
  }
  const mensajes = repos.chat.get()[elencoId] || [];
  const lista = h('div', { class: 'flex-1 p-4 space-y-3 overflow-y-auto bg-gray-50/50', role: 'log', 'aria-label': 'Mensajes del chat' },
    h('div', { class: 'flex gap-3' },
      h('div', { class: 'w-8 h-8 rounded-full bg-uni-maroon text-white flex items-center justify-center text-xs font-bold shrink-0', 'aria-hidden': 'true' }, 'D'),
      h('div', { class: 'bg-white border border-gray-200 p-3 rounded-r-xl rounded-bl-xl shadow-sm' },
        h('p', { class: 'text-[10px] font-bold text-gray-400 mb-1' }, 'Director Artístico (mensaje de ejemplo)'), h('p', { class: 'text-xs text-gray-700' }, BIENVENIDA))),
    mensajes.map(m => h('div', { class: 'flex justify-end' },
      h('div', { class: 'bg-uni-maroon text-white p-3 rounded-l-xl rounded-br-xl shadow-sm max-w-[80%]' },
        h('p', { class: 'text-[10px] font-bold opacity-70 mb-1' }, `Tú · ${new Date(m.ts).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`),
        h('p', { class: 'text-xs break-words' }, m.texto)))));

  const entrada = h('input', { type: 'text', id: 'chat-entrada', maxlength: MAX_CHAT, 'aria-label': 'Mensaje para el grupo', placeholder: 'Escribe un mensaje al grupo...', class: 'w-full bg-gray-100 border-none rounded-full pl-4 pr-12 py-2 text-sm text-gray-900 outline-none' });
  const enviar = e => {
    e.preventDefault();
    const v = validarMensajeChat(entrada.value);
    if (!v.ok) { toast(v.error, 'error'); return; }
    repos.chat.update(c => { c[elencoId] = [...(c[elencoId] || []), { texto: v.valor, ts: Date.now() }].slice(-MAX_GUARDADOS); });
    dibujarChat(contenedor, elencoId);
    contenedor.querySelector('#chat-entrada').focus();
  };

  montar(contenedor,
    h('div', { class: 'p-4 border-b border-gray-100 bg-gray-50 rounded-t-2xl' },
      h('h4', { class: 'font-bold text-gray-900' }, icono('fa-solid fa-comments text-uni-maroon', 'mr-2'), 'Sala de chat'),
      h('p', { class: 'text-[10px] text-gray-500' }, 'Chat local (simulación): tus mensajes solo se guardan en este dispositivo.')),
    lista,
    h('form', { class: 'p-3 border-t border-gray-100', onsubmit: enviar, novalidate: true },
      h('div', { class: 'relative' }, entrada,
        h('button', { type: 'submit', class: 'absolute right-3 top-2 text-uni-maroon', 'aria-label': 'Enviar mensaje' }, icono('fa-solid fa-paper-plane')))));
  lista.scrollTop = lista.scrollHeight;
}
