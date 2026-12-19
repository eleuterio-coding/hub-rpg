// Checagem de migração D&D 2024 / SRD 5.2.1. Execute: node --test tests/migracao2024.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const data=n=>JSON.parse(read('regras/2024/'+n+'.json'));
const cls=['barbarian','bard','cleric','druid','fighter','monk','paladin','ranger','rogue','sorcerer','warlock','wizard'];
function creator(legacy=false){
 const window={},localStorage={getItem:()=>legacy?'2014':null};
 const fetch=async path=>({ok:fs.existsSync(new URL(path,root)),json:async()=>JSON.parse(read(path))});
 const I18N={en:false,loc:'pt-BR',json:async()=>({})};
 const ctx={window,localStorage,fetch,I18N,console};
 for(const p of ['criacao-dados.js','criacao-2024.js','criacao.js'])runInNewContext(read(p),ctx,{filename:p});
 return {CR:window.CR,D:window.CRD};
}
async function load(CR){
 CR.need(['classes','racas','subclasses','antecedentes','talentos','magias','armas','armaduras-e-escudos','equipamentos-e-aventura']);
 await new Promise(resolve=>setImmediate(resolve));
}
test('SRD com 16 fontes 2024 estruturadas e atribuição CC BY',()=>{
 const names=['antecedentes','armaduras-e-escudos','armas','bugigangas','classes','comercio-e-despesas','equipamentos-e-aventura','ferramentas','idiomas','itens-magicos','maestrias-de-armas','magias','montarias-de-veiculos','racas','subclasses','talentos'];
 for(const n of names){const j=data(n);assert.equal(j.edition,'2024',n);assert.equal(j.license,'CC BY 4.0');assert.ok(j.attribution?.includes('Wizards of the Coast'));assert.ok(j.entries.length>0,n)}
 assert.equal(data('classes').entries.length,12);
 assert.equal(data('magias').entries.length,339);
 assert.equal(data('armas').entries.length,38);
 assert.equal(data('racas').entries.length,9);
});
// A criação de personagem de 2024 (PHB 2024 + Artífice de Eberron, regras em hub_rules) é testada em tests/criacao.test.mjs.
