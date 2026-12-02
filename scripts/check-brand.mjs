import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

export function checkBrand(root){
  let count=0;
  const visit=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isDirectory())visit(file);
    else if(entry.name.endsWith('.html')){
      const html=fs.readFileSync(file,'utf8');
      assert(!/https?:\/\/danypv\.github\.io\//i.test(html),`${file}: usa una dirección pública de somosdemas.com`);
      for(const match of html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g)){
        assert(match[1].startsWith('https://somosdemas.com/'),`${file}: dominio canónico ajeno a DE+`);
      }
      count++;
    }
  }};
  for(const dir of ['blog','ensayos','lab','lecturas','podcast','videos'])visit(path.join(root,dir));
  for(const name of ['index.html','404.html']){
    const html=fs.readFileSync(path.join(root,name),'utf8');
    assert(!/https?:\/\/danypv\.github\.io\//i.test(html),`${name}: dirección fuera de DE+`);
  }
  const css=fs.readFileSync(path.join(root,'assets/lab.css'),'utf8');
  for(const token of ['Montserrat','Roboto','#ffb600'])assert(css.includes(token),`DE+Lab: falta ${token}`);
  return count;
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(`Marca y direcciones verificadas en ${checkBrand(path.resolve(process.argv[2]||'.'))} páginas.`);
