import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
import assert from 'node:assert/strict';
import {buildLab,syncLab} from './lab.mjs';
const tmp=fs.mkdtempSync('/tmp/demas-lab-');
try{
 fs.cpSync(path.join(source,'lab'),path.join(tmp,'lab'),{recursive:true});fs.cpSync(path.join(source,'content'),path.join(tmp,'content'),{recursive:true});
 const file=path.join(tmp,'content/settings/lab.json');const config=JSON.parse(fs.readFileSync(file));
 config.projects[0].title='Proyecto temporal';fs.writeFileSync(file,JSON.stringify(config));buildLab(tmp);
 assert(fs.readFileSync(path.join(tmp,'lab/index.html'),'utf8').includes('Proyecto temporal'));
 config.projects=[];fs.writeFileSync(file,JSON.stringify(config));buildLab(tmp);
 assert(!fs.readFileSync(path.join(tmp,'lab/index.html'),'utf8').includes('Proyecto temporal'));
 config.projects=[{id:'nuevo',title:'Nuevo desarrollo',enabled:true}];fs.writeFileSync(file,JSON.stringify(config));buildLab(tmp);
 assert(fs.readFileSync(path.join(tmp,'lab/index.html'),'utf8').includes('Nuevo desarrollo'));
 const editor=path.join(tmp,'editor');fs.mkdirSync(editor);syncLab(editor,tmp);buildLab(tmp);
 assert(!fs.readFileSync(path.join(tmp,'lab/index.html'),'utf8').includes('Nuevo desarrollo'));
 console.log('DE+Lab: altas, cambios, bajas y retirada del archivo de edición comprobados.');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
