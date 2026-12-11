# UNI Cultura Horarios

Planificador de horarios y seguimiento de talleres de los elencos del CCUNI (UNI).
Proyecto del curso *Taller de Efectividad Personal*.

- **Base:** la aplicación HTML de la Monografía 01 del Grupo 8 (<https://horario-ccuni.vercel.app/>), que estaba en un solo archivo.
- **Optimización:** se implementan en JavaScript los cinco aspectos PMBOK de la Monografía 02 del Grupo 4
  (calidad, interesados, integración, cambios, sostenibilidad y beneficios) y se corrigen las inconsistencias que esa monografía detecta (§2.4).

JavaScript puro (módulos ES), sin paso de compilación y sin dependencias de ejecución. Tailwind y Font Awesome están **incluidos en `vendor/`**, así que funciona sin internet.

## Ejecutar

```bash
npm start        # servidor estático en http://localhost:5173 (requiere Node 20+)
npm test         # 37 pruebas unitarias (node:test), sin dependencias
npm install && npm run e2e:setup   # una sola vez: instala Playwright y Chromium
npm run e2e      # prueba de extremo a extremo (levanta y apaga el servidor sola)
```

Despliegue: es un sitio estático; en Vercel basta importar el repositorio (sin comando de build, directorio raíz).

## Flujo del estudiante

`Login (consentimiento) → Horario de clases → Selección de talleres → Intranet`

1. Marca bloques de 2 h (08:00–22:00, lunes a sábado); el horario **se guarda** (antes se perdía al recargar).
2. Los talleres se evalúan por **superposición real de intervalos** (antes comparaba bloques fijos de 2 h): cruce con clases, cruce con otro taller elegido, libre o elegido. Los casos de borde (un taller que empieza cuando termina tu clase) no son cruce.
3. En *Mis elencos*: horario semanal con tus clases en gris, **registro de asistencia y avance** por elenco, justificaciones con historial y chat local por elenco.

## Qué se implementó de la Monografía 02

| Monografía 02 | Dónde está | Qué hace |
|---|---|---|
| §4.1 Calidad | pestaña **Calidad** · `ui/gestion/calidad.js`, `core/casosPrueba.js`, `ui/usabilidad.js`, `core/metricas.js` | Tabla de atributos con criterio de aceptación y **resultado medido**: 10 casos de cruces (100 %), prueba de usabilidad integrada (eficacia, eficiencia, satisfacción, errores), auditoría de datos y verificación del documento. |
| §4.2 Interesados | pestaña **Interesados** · `ui/gestion/interesados.js` | Registro de los 8 interesados con poder/interés editables, estrategia recalculada, matriz 2×2, involucramiento actual→deseado, validación, elenco piloto y registro de comunicaciones. |
| §4.3 Integración | pestaña **Integración** · `config/lineaBase.js`, `core/consistencia.js` | **Línea base única** de cifras, acta de constitución generada desde ella, 9 reglas de consistencia (una por inconsistencia de §2.4), seguimiento de la EDT (17 paquetes) y lecciones aprendidas. |
| §4.4 Cambios | pestaña **Cambios** · `data/cambios.js`, `ui/gestion/cambios.js` | Procedimiento, registro con C1–C4 retrospectivos y C5–C7 de esta versión, análisis de impacto, estados, nuevas solicitudes y banderas de función (`FUNCIONES`) ligadas a su cambio. |
| §4.5 Sostenibilidad y beneficios | pestaña **Beneficios y sostenibilidad** · `ui/gestion/beneficios.js` | Plan de beneficios con indicadores **calculados por la app** (asistencia, horarios validados, días de uso), línea base real de deserción, frentes técnico/institucional/legal/económico con responsables y calculadora de costo. |
| Ley 29733 / datos mínimos | pestaña **Privacidad y datos** · `data/privacidad.js` | Aviso y consentimiento, inventario de lo guardado, **exportar** y **eliminar** datos. No se guarda correo ni contraseña. |

### Inconsistencias de la Monografía 01 (§2.4) y su corrección en el producto

| N.º | Inconsistencia | Corrección |
|---|---|---|
| 1–4 | Equipo, presupuesto, metas de muestra, plazo | Un solo valor en `config/lineaBase.js`; la regla correspondiente de `core/consistencia.js` falla si se contradicen. |
| 5 | «Producto ficticio» frente a app desplegada | Cambio C2 registrado; los horarios se marcan como *datos de ejemplo* hasta validarlos (`datosReales`). |
| 6 | «Inscribirse» frente a «sin inscripción real» | La interfaz habla de *selección* y avisa que es una simulación (cambio C5); la justificación y el chat se rotulan como locales. |
| 7–9 | Referencias internas, textos pendientes, gráficos sin interpretar | La regla 9 detecta «[por completar]» y «a confirmar» en los datos del proyecto (punto 8). Los puntos 7 y 9 son del documento escrito, no del software. |

## Estructura

```
index.html                 estructura de las 4 vistas (login, horario, selección, intranet)
src/css/styles.css         estilos propios
src/js/
  main.js                  arranque y flujo entre vistas
  config/                  app.js (constantes) · lineaBase.js (fuente única de cifras)
  data/                    elencos, interesados, cambios, calidad, beneficios, privacidad
  core/                    lógica pura, sin DOM: horario, validadores, métricas, consistencia,
                           casosPrueba, almacenamiento, repos (persistencia), eventos
  ui/                      una pantalla o tarjeta por archivo; ui/gestion/ = pestañas PMBOK
assets/img/                imágenes de marcador (npm run imagenes); sustitúyelas por los logos oficiales
vendor/                    Tailwind y Font Awesome locales
tests/unit, tests/e2e      pruebas
scripts/                   servidor estático y generador de imágenes
```

Decisiones de diseño: `core/` no toca el DOM (se prueba en Node); la UI construye nodos con `textContent` (los mensajes del usuario nunca se interpretan como HTML); todo el estado persistido pasa por `core/repos.js` con espacio de nombres `ccuni:v2:` y valores por defecto; si `localStorage` falla, la app sigue en memoria y avisa.

## Datos y límites conocidos

- Los horarios de los elencos, las publicaciones del muro y el mensaje del director son **de ejemplo**: no hay horarios oficiales ni servidor.
- Todo se guarda en el navegador del dispositivo. Por eso la prueba de usabilidad permite **exportar/importar** resultados para consolidar probadores de distintos dispositivos, y «usuarios activos al mes» solo cuenta días de uso locales.
- Los niveles de poder/interés y las partidas de presupuesto (S/ 20 + 10 + 20 = tope S/ 50) son estimaciones editables en `data/` y `config/lineaBase.js`, no datos oficiales.
- Chat, justificaciones y login son simulaciones locales (cambio C3 «aprobada con condiciones»).
