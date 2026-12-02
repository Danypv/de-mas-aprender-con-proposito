import fs from 'node:fs';
import path from 'node:path';
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function readLab(root){const p=path.join(root,'content/settings/lab.json');if(!fs.existsSync(p))return null;const data=JSON.parse(fs.readFileSync(p,'utf8'));data.projects??=[];return data;}
export function syncLab(editor,site){
 const source=path.join(editor,'content/settings/lab.json'),target=path.join(site,'content/settings/lab.json');
 if(!fs.existsSync(source)){if(fs.existsSync(target))fs.writeFileSync(target,JSON.stringify({...readLab(site),projects:[]}));return;}
 const data=readLab(editor);validate(data);
 for(const p of data.projects){if(!p.image)continue;const rel=p.image.slice(1),from=path.join(editor,rel),to=path.join(site,rel);if(fs.existsSync(from)){fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}else if(!fs.existsSync(to))throw Error('DE+Lab: imagen inexistente '+p.image);}
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,JSON.stringify(data,null,2)+'\n');
}
function validate(data){
 if(!Array.isArray(data.projects))throw Error('DE+Lab: falta la lista de proyectos');
 const ids=new Set();for(const p of data.projects){if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)||ids.has(p.id))throw Error('DE+Lab: identificador inválido o repetido');ids.add(p.id);
 if(p.url && !/^\/lab\/(?:[a-z0-9-]+\/)*$/.test(p.url))throw Error('DE+Lab: usar una ruta interna de /lab/');
 if(p.image && !/^\/assets\/imagenes\/(?:[a-zA-Z0-9_+.-]+\/)*[a-zA-Z0-9_+.-]+$/.test(p.image))throw Error('DE+Lab: imagen fuera de la carpeta autorizada');
 if(p.image && !p.image_alt?.trim())throw Error('DE+Lab: describe la imagen');
 if(p.id==='ciencia-en-la-ciudad' && p.url!=='/lab/ciencia-en-la-ciudad/')throw Error('Conserva la dirección oficial de Ciencia en la ciudad');
 }}
export function buildLab(root){const data=readLab(root);if(!data)return;validate(data);
 const file=path.join(root,'lab/index.html');let html=fs.readFileSync(file,'utf8');
 const cards=data.projects.filter(p=>p.enabled!==false).map(p=>{
 const id=p.id==='ciencia-en-la-ciudad'?'ciencia':p.id;
 let picture=p.image?`<img src="${escape(p.image)}" alt="${escape(p.image_alt)}" loading="lazy" decoding="async">`:'';
 // Keep the approved responsive photograph when this original is selected.
 if(p.image==='/assets/imagenes/lab/ciencia-en-la-ciudad-800.webp')picture="<picture><source type=\"image/webp\" srcset=\"/assets/imagenes/lab/ciencia-en-la-ciudad-400.webp 400w, /assets/imagenes/lab/ciencia-en-la-ciudad-800.webp 800w, /assets/imagenes/lab/ciencia-en-la-ciudad-1254.webp 1254w\" sizes=\"(max-width: 650px) calc(100vw - 40px), (max-width: 850px) calc(100vw - 56px), (max-width: 1276px) calc((100vw - 96px) / 2), 590px\"><img src=\"/assets/imagenes/lab/ciencia-en-la-ciudad-800.webp\" alt=\"Vista del centro de Medellín, con edificios históricos y una plaza arbolada, enmarcada en amarillo y acompañada de una lupa.\" width=\"1254\" height=\"1254\" loading=\"lazy\" decoding=\"async\"></picture>";
 const available=p.url && fs.existsSync(path.join(root,p.url.slice(1),'index.html'));
 const action=available?`<a class="lab-boton lab-boton-negro" href="${escape(p.url)}">${escape(p.button||'Explorar el proyecto')}</a>`:(p.url?`<button class="lab-boton lab-boton-negro" type="button" disabled aria-describedby="${id}-estado">${escape(p.button||'Explorar el proyecto')}</button>`:'');
 return `<article class="lab-proyecto" aria-labelledby="${id}-titulo"><div class="lab-proyecto-visual lab-proyecto-visual--foto"><div class="lab-visual-cabecera"><span>${escape(p.category)}</span><span class="lab-distintivo" id="${id}-estado">${escape(p.status)}</span></div>${picture}</div><div class="lab-proyecto-texto"><p class="lab-etiqueta">${escape(p.label)}</p><h3 id="${id}-titulo">${escape(p.title).replace('\n','<br>')}</h3><p class="lab-proyecto-apertura">${escape(p.opening)}</p><p>${escape(p.description)}</p>${action}</div></article>`;
 }).join('\n');
 // Managed markers remain even after deleting the final project.
 if(!html.includes('<!-- lab-projects:start -->'))html=html.replace(/\s*<article class="lab-proyecto"[\s\S]*?<\/article>/g,'').replace(/(\s*<\/div>\s*<\/section>\s*<section class="lab-acerca")/,'\n<!-- lab-projects:start --><!-- lab-projects:end -->$1');
 html=html.replace(/<!-- lab-projects:start -->[\s\S]*?<!-- lab-projects:end -->/,`<!-- lab-projects:start -->${cards}<!-- lab-projects:end -->`);
 html=html.replace(/(<h1 id="lab-titulo">)[\s\S]*?(<\/h1>)/,`$1${escape(data.hero_start)} <span>${escape(data.hero_accent)}</span>$2`);
 const names=data.projects.filter(p=>p.enabled!==false).map(p=>String(p.title||'').replace(/\s+/g,' ').trim()).filter(Boolean);
 const description='El laboratorio de desarrollos de DE+.'+(names.length?' Conoce '+names.join(', ')+'.':'');
 html=html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,(_,a,b)=>a+escape(description)+b);
 const pageTitle='DE+Lab · '+(data.hero_start||'')+' '+(data.hero_accent||'');
 html=html.replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(pageTitle)}</title>`).replace(/(<meta property="og:title" content=")[^"]*(")/,`$1${escape(pageTitle)}$2`);
 fs.writeFileSync(file,html);
}

export function pruneLabImages(root){
 const directory=path.join(root,'assets/imagenes/lab');if(!fs.existsSync(directory))return;
 let references=JSON.stringify(readLab(root)||{});
 const scan=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())scan(file);else if(file.endsWith('.html'))references+=fs.readFileSync(file,'utf8');}};
 for(const dir of ['blog','ensayos','lab','lecturas','podcast','videos'])scan(path.join(root,dir));
 references+=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const name of fs.readdirSync(directory)){const file=path.join(directory,name);if(fs.statSync(file).isFile()&&!references.includes('/assets/imagenes/lab/'+name))fs.unlinkSync(file);}
}
