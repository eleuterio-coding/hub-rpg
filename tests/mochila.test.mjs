import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../criacao-mesa.js',import.meta.url),'utf8');
const trecho=src.slice(src.indexOf('const low='),src.indexOf('function state('));
const mescla=new Function(trecho+';return mescla')();
test('mochila não duplica item que só muda nas maiúsculas',()=>{
 const p={items:[{n:'Cota de malha',eq:true}]};
 mescla(p,['Cota de Malha','Escudo'],[]);
 assert.deepStrictEqual(p.items.map(i=>i.n),['Cota de malha','Escudo']);
});
test('item encontrado entra na mochila e soma a quantidade',()=>{
 const ini=src.indexOf(" if(act==='itemfound'){const n=");const fim=src.indexOf(" if(act==='itemdel')",ini);
 const f=new Function('act','val','arg','p',src.slice(ini,fim));
 const p={items:[{n:'Corda',eq:true}]};f('itemfound','Corda','2',p);f('itemfound','Espada Longa','',p);
 assert.deepStrictEqual(p.items.map(i=>i.n),['Corda ×3','Espada Longa']);
});
