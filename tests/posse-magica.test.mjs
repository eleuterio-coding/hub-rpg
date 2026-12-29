import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('item mágico dá a posse da arma ou armadura de base',()=>{
 const js=fs.readFileSync(new URL('../itens.js',import.meta.url),'utf8');
 const corpo=js.slice(js.indexOf('function posse(b)'),js.indexOf('CR.posse=posse'));
 const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const CR={weapons:()=>[{id:'longbow',n:'Arco Longo'}],armors:()=>[{id:'chain-mail',n:'Cota de Malha'}],magic:()=>[{n:'Arma +1',kind:'w',fixed:''},{n:'Armadura +1',kind:'a',fixed:''}]};
 const nomes=['Arma +1 (Arco Longo, Incomum)','Armadura +1 (Cota de Malha, Raro)'];
 const posse=new Function('CR','consigo','norm','chave','singular','semQtd','semSufixo',corpo+'return posse')(CR,()=>nomes,norm,n=>norm(n),k=>k,n=>n.replace(/ ×\d+$/,''),n=>norm(n.replace(/\s*\(.*\)/,'')));
 const r=posse({});assert.ok(r.w.has('longbow'));assert.ok(r.a.has('chain-mail'));
});
