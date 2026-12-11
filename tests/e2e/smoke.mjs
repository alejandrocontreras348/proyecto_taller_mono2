// Prueba de humo de extremo a extremo (requiere Playwright y el servidor: `npm start`).
//   BASE=http://localhost:5173 node tests/e2e/smoke.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {
  console.error('Falta Playwright. Instálalo una vez con:\n  npm install\n  npm run e2e:setup');
  process.exit(1);
}

const BASE = process.env.BASE || 'http://localhost:5173';
const SHOTS = process.env.SHOTS; // carpeta opcional para capturas
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1360, height: 900 } })).newPage();
const errores = [];
page.on('pageerror', e => errores.push(`pageerror: ${e.message}`));
page.on('console', m => { if (m.type() === 'error') errores.push(`console: ${m.text()}`); });
page.on('dialog', d => d.accept());
const foto = async n => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${n}.png` }); };
const visible = sel => page.locator(sel).isVisible();

await page.goto(BASE);
assert.ok(await visible('#view-login'));

// Login: validaciones
await page.fill('#emailInput', 'ana@gmail.com'); await page.fill('#passwordInput', '123456');
await page.click('#loginForm button[type=submit]');
assert.match(await page.textContent('#loginError'), /@uni\.pe/);
await page.fill('#emailInput', 'ana@uni.pe');
await page.click('#loginForm button[type=submit]');
assert.match(await page.textContent('#loginError'), /aviso de uso/);
await foto('01-login');
await page.check('#consentimiento');
await page.click('#loginForm button[type=submit]');
assert.ok(await visible('#view-horario'));

// Horario y cruces
await page.click('[aria-label^="Martes de 18:00"]');
assert.equal(await page.textContent('#bloques-count'), '1');
await foto('02-horario');
await page.click('#btnAnalizar');
assert.equal(await page.getAttribute('#card-2', 'data-estado'), 'cruce-clases');
assert.equal(await page.getAttribute('#card-6', 'data-estado'), 'libre');
await page.click('#card-3 button');            // Coro (Lun/Mié 16–18)
assert.equal(await page.getAttribute('#card-3', 'data-estado'), 'seleccionado');
await page.click('#card-8 button');            // Orquesta (Mar/Jue 16–18): sin cruce con el coro
assert.equal(await page.getAttribute('#card-8', 'data-estado'), 'seleccionado');
assert.equal(await page.textContent('#selected-count'), '2');
await foto('03-seleccion');
await page.click('#btnConfirmar');
assert.ok(await visible('#view-intranet'));
await page.waitForSelector('#card-asistencia');
await foto('04-mis-elencos');

// Asistencia (día de ensayo del Coro) y validación de día
await page.click('#pill-3');
await page.fill('#as-fecha', '2026-12-09'); // miércoles
await page.selectOption('#as-estado', 'asistio');
await page.click('#card-asistencia button[type=submit]');
assert.match(await page.textContent('#card-asistencia'), /100 %/);
await page.fill('#as-fecha', '2026-12-08'); // martes: el Coro no ensaya
await page.click('#card-asistencia button[type=submit]');
assert.match(await page.textContent('#toasts'), /ensaya/);

// Justificación + chat (sin interpretar HTML)
await page.fill('#ju-fecha', '2026-12-07'); // lunes
await page.fill('#justificacion-textarea', 'Tuve examen parcial de Cálculo');
await page.click('#card-justificacion button[type=submit]');
assert.match(await page.textContent('#card-justificacion'), /examen parcial/);
await page.fill('#chat-entrada', '<img src=x onerror=window.__xss=1>');
await page.press('#chat-entrada', 'Enter');
assert.match(await page.textContent('#card-chat'), /<img src=x/);
assert.equal(await page.evaluate(() => window.__xss), undefined);

// Persistencia tras recargar
await page.reload();
assert.ok(await visible('#view-intranet'));
await page.click('#nav-mielenco');
await page.click('#pill-3');
assert.match(await page.textContent('#card-asistencia'), /100 %/);

// Pestañas de gestión
for (const [id, texto] of [['calidad', /10 de 10 casos/], ['interesados', /Directivas de los 8 elencos/], ['integracion', /0 contradicciones/], ['cambios', /Registro de cambios \(7/], ['beneficios', /Plan de gestión de beneficios/], ['privacidad', /Qué hay guardado/]]) {
  await page.click(`#nav-${id}`);
  assert.match(await page.textContent(`#tab-${id}`), texto, id);
  await foto(`05-${id}`);
}

// Cambios: nueva solicitud
await page.click('#nav-cambios');
await page.fill('#cb-titulo', 'Agregar módulo de agenda cultural');
await page.fill('#cb-desc', 'Pedido por la directiva del elenco piloto');
await page.click('#tab-cambios form button[type=submit]');
assert.match(await page.textContent('#tab-cambios'), /C8/);

// Prueba de usabilidad completa
await page.click('#nav-calidad');
await page.getByRole('button', { name: 'Iniciar prueba' }).click();
assert.ok(await visible('#panel-usabilidad'));
await page.click('#btnEditarHorario');
await page.click('[aria-label^="Lunes de 08:00"]');
await page.click('#btnAnalizar');
await page.click('#btnConfirmar');
await page.click('#nav-mielenco');
await page.click('#pill-8'); // la Orquesta ensaya los jueves
await page.fill('#as-fecha', '2026-12-10');
await page.selectOption('#as-estado', 'tardanza');
await page.click('#card-asistencia button[type=submit]');
assert.match(await page.textContent('#panel-usabilidad'), /Tu opinión/);
await page.click('#panel-usabilidad [aria-label="5 de 5"]');
await page.getByRole('button', { name: 'Guardar', exact: true }).click();
await page.click('#nav-calidad');
assert.match(await page.textContent('#tab-calidad'), /1 probador/);
await foto('06-calidad-con-prueba');

assert.deepEqual(errores.filter(e => !/favicon/.test(e)), []);
await browser.close();
console.log('E2E OK');
