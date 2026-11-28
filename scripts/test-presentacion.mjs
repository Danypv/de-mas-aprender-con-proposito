import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildPresentacion, checkPresentacion, normalizePresentacion, presentacionConfig, syncPresentacion } from './presentacion.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'demas-presentacion-'));
const editor = path.join(root, 'editor'), site = path.join(root, 'site');
const original = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const outside = text => text.replace(/<!-- PRESENTACION_START -->[\s\S]*?<!-- PRESENTACION_END -->/, '');
const home = () => fs.readFileSync(path.join(site, 'index.html'), 'utf8');
const source = path.join(editor, presentacionConfig);
const save = data => fs.writeFileSync(source, JSON.stringify(data));
const publish = () => { syncPresentacion(editor, site); buildPresentacion(site); checkPresentacion(site); };
try {
  fs.mkdirSync(path.dirname(source), { recursive: true });
  fs.mkdirSync(site);
  fs.writeFileSync(path.join(site, 'index.html'), original);
  assert.equal(buildPresentacion(site), false, 'Un sitio sin configuración conserva su portada');
  save({ text: ' Primera frase desde Pages. ' }); publish();
  assert(home().includes('<p class="presentacion">Primera frase desde Pages.</p>'));
  assert.equal(outside(home()), outside(original), 'Solo se sustituye el párrafo; imágenes, titular, botones y estilos se conservan');
  save({ text: 'Otra frase con & y <script>alert("prueba")</script>.' }); publish();
  assert(!home().includes('Primera frase desde Pages.'));
  assert(home().includes('&amp; y &lt;script&gt;'));
  assert(!home().includes('<script>alert("prueba")'));
  assert.equal(buildPresentacion(site), false, 'La generación repetida no introduce cambios');
  for (const empty of [{ text: '' }, { text: ' \n ' }, { text: null }, {}]) {
    save(empty); publish();
    assert(!home().includes('<p class="presentacion">'), 'Vaciar el campo elimina el párrafo y su margen');
    assert(!home().includes('Otra frase'));
    assert.equal(outside(home()), outside(original));
  }
  save({ text: 'Frase recuperada' }); publish();
  fs.unlinkSync(source); publish();
  assert(!home().includes('Frase recuperada'), 'Borrar el archivo de Pages retira el texto sin restaurar una copia antigua');
  assert.equal(JSON.parse(fs.readFileSync(path.join(site, presentacionConfig))).text, '');
  save({ text: { invalid: true } });
  const before = home();
  assert.throws(() => publish()); assert.equal(home(), before, 'Datos inválidos no sustituyen la versión publicada');
  for (const invalid of [null, [], 3, { text: 4 }]) assert.throws(() => normalizePresentacion(invalid));
  assert.deepEqual(normalizePresentacion({ text: ' Dos\n líneas ' }), { text: 'Dos líneas' });
  console.log('Presentación: edición, sustitución, vaciado, eliminación, recuperación, escape seguro y conservación del resto de la portada comprobados.');
} finally { fs.rmSync(root, { recursive: true, force: true }); }
