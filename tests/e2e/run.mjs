// Levanta el servidor estático, ejecuta la prueba de humo y lo apaga. Uso: npm run e2e
import { spawn } from 'node:child_process';

const PORT = process.env.PORT || '5199';
const servidor = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const prueba = spawn(process.execPath, ['tests/e2e/smoke.mjs'], { env: { ...process.env, BASE: `http://localhost:${PORT}` }, stdio: 'inherit' });
prueba.on('exit', codigo => { servidor.kill(); process.exit(codigo ?? 1); });
