import fs from 'node:fs';
import path from 'node:path';

export const sobreConfig = 'content/settings/buscador-sobre.json';

// This is an editorial snapshot, including explicit empty values and deletions.
// The collector continues to own the journal rows, counts and citation data.
export function normalizeSobre(data) {
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  if (!object(data)) throw Error('Sobre el buscador: formato de contenido no válido.');
  const strings = (value, keys) => {
    for (const key of keys) if (value[key] != null && typeof value[key] !== 'string') throw Error(`Sobre el buscador: ${key} debe ser texto.`);
  };
  const booleans = (value, keys) => {
    for (const key of keys) if (value[key] != null && typeof value[key] !== 'boolean') throw Error(`Sobre el buscador: ${key} debe ser un control de mostrar u ocultar.`);
  };
  strings(data, ['navigation_label', 'title', 'eyebrow', 'intro', 'footer_note']);
  if (data.sections != null && !Array.isArray(data.sections)) throw Error('Sobre el buscador: los apartados deben ser una lista.');
  const ids = new Set();
  for (const section of data.sections || []) {
    if (!object(section)) throw Error('Sobre el buscador: apartado no válido.');
    strings(section, ['id', 'title', 'body', 'continuation']);
    booleans(section, ['enabled', 'automatic_enabled']);
    if (section.id) {
      if (!/^[a-z][a-z0-9-]*$/.test(section.id) || ids.has(section.id)) throw Error('Sobre el buscador: identificador repetido o no válido.');
      ids.add(section.id);
    }
  }
  if (data.journals != null) {
    if (!object(data.journals)) throw Error('Sobre el buscador: presentación de revistas no válida.');
    booleans(data.journals, ['show_summary', 'show_table']);
    if (data.journals.columns != null) {
      if (!object(data.journals.columns)) throw Error('Sobre el buscador: encabezados no válidos.');
      strings(data.journals.columns, ['journal', 'institution', 'city', 'years', 'articles', 'doi', 'publindex', 'scopus']);
    }
  }
  return structuredClone({...data, sections: data.sections ?? []});
}

export function syncSobre(editor, site) {
  const source = path.join(editor, sobreConfig);
  const data = normalizeSobre(fs.existsSync(source) ? JSON.parse(fs.readFileSync(source, 'utf8')) : {sections: []});
  const target = path.join(site, sobreConfig);
  const text = JSON.stringify(data, null, 2) + '\n';
  fs.mkdirSync(path.dirname(target), {recursive: true});
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== text) fs.writeFileSync(target, text);
}
