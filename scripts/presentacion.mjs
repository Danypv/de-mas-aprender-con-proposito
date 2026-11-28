import fs from 'node:fs';
import path from 'node:path';

export const presentacionConfig = 'content/settings/presentacion.json';
const block = /<!-- PRESENTACION_START -->[\s\S]*?<!-- PRESENTACION_END -->/;
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const read = file => fs.readFileSync(file, 'utf8');
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); if (!fs.existsSync(file) || read(file) !== text) fs.writeFileSync(file, text); };

export function normalizePresentacion(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || (data.text != null && typeof data.text !== 'string')) throw Error('Presentación: escribe un texto o deja el campo vacío.');
  return { text: (data.text ?? '').trim().replace(/\s+/gu, ' ') };
}

// This dedicated Pages setting publishes on every save. An empty field or a
// deleted source clears the public value instead of restoring a legacy copy.
export function syncPresentacion(editor, site) {
  const source = path.join(editor, presentacionConfig);
  const data = normalizePresentacion(fs.existsSync(source) ? JSON.parse(read(source)) : { text: '' });
  write(path.join(site, presentacionConfig), JSON.stringify(data, null, 2) + '\n');
}

function html(data) {
  return `<!-- PRESENTACION_START -->${data.text ? '\n        <p class="presentacion">' + escape(data.text) + '</p>\n        ' : '\n        '}<!-- PRESENTACION_END -->`;
}

export function buildPresentacion(root = process.cwd()) {
  const file = path.join(root, presentacionConfig);
  if (!fs.existsSync(file)) return false;
  const home = path.join(root, 'index.html'), before = read(home);
  if (!block.test(before)) throw Error('Presentación: falta su espacio en la portada.');
  const after = before.replace(block, () => html(normalizePresentacion(JSON.parse(read(file)))));
  write(home, after);
  return before !== after;
}

export function checkPresentacion(root = process.cwd()) {
  const file = path.join(root, presentacionConfig);
  if (!fs.existsSync(file)) return;
  const expected = html(normalizePresentacion(JSON.parse(read(file))));
  const home = read(path.join(root, 'index.html'));
  if (home.match(block)?.[0] !== expected || (home.match(/<!-- PRESENTACION_START -->/g) || []).length !== 1) throw Error('Presentación: el texto de Pages y la portada no coinciden.');
}
