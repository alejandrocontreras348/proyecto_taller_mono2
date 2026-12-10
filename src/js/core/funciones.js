// Banderas de función (Monografía 02, §4.4): una función fuera de alcance puede apagarse sin borrar código.
import { FUNCIONES } from '../data/cambios.js';

export const funcionActiva = id => !!FUNCIONES.find(f => f.id === id)?.activa;
