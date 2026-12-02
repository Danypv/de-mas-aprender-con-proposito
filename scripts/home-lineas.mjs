import fs from 'node:fs';
import path from 'node:path';
import {versionedAsset} from './latest-covers.mjs';

export const lineasConfig = 'content/settings/lineas.json';
export const marcasLineas = {
  lab: {name: 'DE+Lab', suffix: 'LAB', url: '/lab/'},
  empresas: {name: 'DE+Empresas', suffix: 'EMPRESAS', url: '/empresas/'},
  campus: {name: 'DE+Campus', suffix: 'CAMPUS', url: '/campus/'},
};
const block = /<!-- LINEAS_HOME_START -->[\s\S]*?<!-- LINEAS_HOME_END -->/;
const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const titular = text => text.split(/\r?\n/).map(part => part.trim()).filter(Boolean).map((part,index) => `<span${index ? ' class="linea-deplus-remate"' : ''}>${escape(part)}</span>`).join('\n');

export function normalizeLineas(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Líneas de DE+: configuración no válida.');
  if (data.enabled != null && typeof data.enabled !== 'boolean') throw Error('Líneas de DE+: usa el control de visibilidad.');
  if (data.lines != null && !Array.isArray(data.lines)) throw Error('Líneas de DE+: se esperaba una lista.');
  const seen = new Set();
  const lines = (data.lines ?? []).map(line => {
    if (!line || !Object.hasOwn(marcasLineas, line.id) || seen.has(line.id)) throw Error('Líneas de DE+: selecciona una línea de marca sin repetirla.');
    seen.add(line.id);
    if (line.enabled != null && typeof line.enabled !== 'boolean') throw Error('Líneas de DE+: visibilidad no válida.');
    for (const key of ['text','button']) if (line[key] != null && typeof line[key] !== 'string') throw Error('Líneas de DE+: escribe texto o deja el campo vacío.');
    return {id: line.id, enabled: line.enabled !== false, text: (line.text ?? '').trim(), button: (line.button ?? '').trim()};
  });
  return {enabled: data.enabled !== false, lines};
}

export function readLineas(root) {
  const file = path.join(root, lineasConfig);
  return fs.existsSync(file) ? normalizeLineas(JSON.parse(fs.readFileSync(file,'utf8'))) : {enabled: false, lines: []};
}

export function visibleLineas(root) {
  const data = readLineas(root);
  if (!data.enabled) return [];
  return data.lines.filter(line => line.enabled).map(line => {
    const brand = marcasLineas[line.id];
    if (!fs.existsSync(path.join(root, brand.url.slice(1), 'index.html'))) throw Error(`${brand.name}: prepara su página antes de activar la franja.`);
    return {...line, ...brand};
  });
}

export function syncLineas(editor, site) {
  const source = path.join(editor, lineasConfig);
  const data = normalizeLineas(fs.existsSync(source) ? JSON.parse(fs.readFileSync(source,'utf8')) : {enabled: false, lines: []});
  const target = path.join(site, lineasConfig);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, JSON.stringify(data,null,2)+'\n');
}

export function updateHomeLineas(home, root) {
  const lines = visibleLineas(root);
  if (!block.test(home)) {
    if (!lines.length) return home;
    if (!home.includes('<!-- BLOG_HOME_START -->')) throw Error('Líneas de DE+: falta el espacio antes del Blog.');
    home = home.replace('<!-- BLOG_HOME_START -->','<!-- LINEAS_HOME_START --><!-- LINEAS_HOME_END -->\n\n    <!-- BLOG_HOME_START -->');
  }
  const cards = lines.map(line => `<section class="linea-deplus" id="deplus-${line.id}" aria-labelledby="deplus-${line.id}-titulo"><h2 class="linea-deplus-marca" id="deplus-${line.id}-titulo" aria-label="${line.name}"><img src="/assets/marca/isotipo-blanco-amarillo.svg" alt="" aria-hidden="true" width="84" height="66" loading="lazy" decoding="async"><span>${line.suffix}</span></h2>${line.text ? `<p class="linea-deplus-texto">${titular(line.text)}</p>` : ''}${line.button ? `<a class="linea-deplus-boton" href="${line.url}">${escape(line.button)}</a>` : ''}</section>`).join('\n');
  const html = lines.length ? `<section class="lineas-deplus" id="lineas-deplus" aria-label="Explora DE+" data-lineas="${lines.length}"><div class="contenedor lineas-deplus-lista">${cards}</div></section>` : '';
  home = home.replace(block, () => `<!-- LINEAS_HOME_START -->\n${html}\n<!-- LINEAS_HOME_END -->`);
  const resource = /<link rel="stylesheet" href="\/assets\/lineas\.css(?:\?[^\"]*)?">/;
  if (lines.length) {
    const link = `<link rel="stylesheet" href="${versionedAsset(root,'/assets/lineas.css') || '/assets/lineas.css'}">`;
    home = resource.test(home) ? home.replace(resource,link) : home.replace('</head>',`  ${link}\n</head>`);
  } else home = home.replace(resource,'');
  return home;
}

export function buildHomeLineas(root) {
  const file = path.join(root,'index.html');
  fs.writeFileSync(file, updateHomeLineas(fs.readFileSync(file,'utf8'),root));
}

export function checkHomeLineas(root) {
  const home = fs.readFileSync(path.join(root,'index.html'),'utf8');
  if (updateHomeLineas(home,root) !== home) throw Error('Líneas de DE+: la portada no coincide con la edición de Pages.');
  if (visibleLineas(root).length && !(home.indexOf('<!-- LATEST_END -->') < home.indexOf('<!-- LINEAS_HOME_START -->') && home.indexOf('<!-- LINEAS_HOME_END -->') < home.indexOf('<!-- BLOG_HOME_START -->'))) throw Error('Líneas de DE+: conserva su ubicación entre Novedades y Blog.');
}
