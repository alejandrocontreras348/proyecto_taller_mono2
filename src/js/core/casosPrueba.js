// 10 casos preparados de adecuación funcional (Monografía 02, §4.1).
// Se ejecutan en node --test y también desde la pestaña «Calidad» de la aplicación.
import { ELENCOS } from '../data/elencos.js';
import { evaluarElenco } from './horario.js';

export const CASOS_CRUCE = Object.freeze([
  { id: 1, descripcion: 'Sin clases ni selección: Teatro queda libre', elenco: 2, bloques: [], seleccion: [], esperado: 'libre' },
  { id: 2, descripcion: 'Clase Martes 18:00–20:00 coincide con Teatro (Mar 18–20)', elenco: 2, bloques: ['Martes-18:00'], seleccion: [], esperado: 'cruce-clases' },
  { id: 3, descripcion: 'Clase Miércoles 20:00–22:00 se superpone con Danzas Altiplánicas (Mié 18–21)', elenco: 1, bloques: ['Miércoles-20:00'], seleccion: [], esperado: 'cruce-clases' },
  { id: 4, descripcion: 'Clase Miércoles 14:00–16:00 termina cuando empieza el Coro (16:00): borde, sin cruce', elenco: 3, bloques: ['Miércoles-14:00'], seleccion: [], esperado: 'libre' },
  { id: 5, descripcion: 'Clase Lunes 16:00–18:00 coincide con el Coro (Lun 16–18)', elenco: 3, bloques: ['Lunes-16:00'], seleccion: [], esperado: 'cruce-clases' },
  { id: 6, descripcion: 'Con Teatro elegido, Orquesta (Mar/Jue 16–18) es contigua, no cruza', elenco: 8, bloques: [], seleccion: [2], esperado: 'libre' },
  { id: 7, descripcion: 'Con Teatro elegido, Zampoñas cruza el jueves 18–20', elenco: 6, bloques: [], seleccion: [2], esperado: 'cruce-elenco' },
  { id: 8, descripcion: 'Con Danzas Altiplánicas elegido, Anime cruza el viernes 18–20', elenco: 5, bloques: [], seleccion: [1], esperado: 'cruce-elenco' },
  { id: 9, descripcion: 'Clase Sábado 18:00–20:00 y Tuna (Sáb 20–22): contiguos, libre', elenco: 4, bloques: ['Sábado-18:00'], seleccion: [], esperado: 'libre' },
  { id: 10, descripcion: 'Un elenco ya elegido y compatible se muestra como seleccionado', elenco: 3, bloques: [], seleccion: [3], esperado: 'seleccionado' }
]);

export function ejecutarCasos(casos = CASOS_CRUCE, catalogo = ELENCOS) {
  const resultados = casos.map(c => {
    const e = catalogo.find(x => x.id === c.elenco);
    const { estado } = evaluarElenco(e, { bloques: c.bloques, seleccionados: c.seleccion, catalogo });
    return { ...c, obtenido: estado, ok: estado === c.esperado };
  });
  const aprobados = resultados.filter(r => r.ok).length;
  return { resultados, aprobados, total: resultados.length, porcentaje: Math.round((aprobados / resultados.length) * 100) };
}
