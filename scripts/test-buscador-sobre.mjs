import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {normalizeSobre, sobreConfig, syncSobre} from './buscador-sobre.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'demas-sobre-'));
const editor = path.join(root, 'editor'), site = path.join(root, 'site');
const source = path.join(editor, sobreConfig), target = path.join(site, sobreConfig);
const save = data => fs.writeFileSync(source, JSON.stringify(data));
try {
  fs.mkdirSync(path.dirname(source), {recursive: true});
  const first = {title: 'Sobre el buscador', sections: [{id: 'revistas', title: 'Revistas', body: '<p>Texto completo editable.</p>'}], journals: {show_summary: true}};
  save(first); syncSobre(editor, site);
  assert.deepEqual(JSON.parse(fs.readFileSync(target)), first);
  save({...first, title: '', sections: []}); syncSobre(editor, site);
  assert(!fs.readFileSync(target, 'utf8').includes('Texto completo editable.'));
  save(first); syncSobre(editor, site);
  fs.unlinkSync(source); syncSobre(editor, site);
  assert.deepEqual(JSON.parse(fs.readFileSync(target)), {sections: []}, 'Borrar la fuente no restaura los textos del repositorio del colector');
  save({sections: [{id: 'revistas', body: '', continuation: null, automatic_enabled: false}]}); syncSobre(editor, site);
  assert.equal(JSON.parse(fs.readFileSync(target)).sections[0].automatic_enabled, false);
  const before = fs.readFileSync(target, 'utf8');
  for (const bad of [null, [], {sections: {}}, {sections: [null]}, {sections: [{id: 'a'}, {id: 'a'}]}, {sections: [{body: 4}]}, {journals: {show_table: 'sí'}}]) {
    assert.throws(() => normalizeSobre(bad));
    save(bad); assert.throws(() => syncSobre(editor, site));
    assert.equal(fs.readFileSync(target, 'utf8'), before);
  }
  console.log('Sobre el buscador: texto completo, sustitución, vaciado, bajas, recuperación y validación de Pages comprobados.');
} finally {fs.rmSync(root, {recursive: true, force: true});}
