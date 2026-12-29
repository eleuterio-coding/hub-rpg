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
 const f=new Function('act','val','arg','p','gm',src.slice(ini,fim));
 const p={items:[{n:'Corda',eq:true}]};f('itemfound','Corda','2',p);f('itemfound','Espada Longa','',p);
 assert.deepStrictEqual(p.items.map(i=>i.n),['Corda ×3','Espada Longa']);
});
test('moedas acompanham o saldo depois de compra e de devolução',()=>{
 const t=src.slice(src.indexOf('const emPC='),src.indexOf('const low='));
 const {acertaMoedas}=new Function(t.replace(/\/\*[^]*?\*\//g,'')+';return{acertaMoedas}')();
 const p={coins:{pl:2,po:712,pp:0,pc:0}};acertaMoedas(p,52.5);assert.deepStrictEqual(p.coins,{pl:2,po:32,pp:5,pc:0});
 acertaMoedas(p,-3);assert.deepStrictEqual(p.coins,{pl:0,po:0,pp:0,pc:0});
});
test('segunda unidade comprada de um item que já veio da classe aparece na mochila',()=>{
 const p={items:[{n:'Lança',eq:true}]};mescla(p,['Lança','Lança'],['Lança']);
 assert.deepStrictEqual(p.items.map(i=>i.n),['Lança','Lança']);
});
test('mudar só a quantidade mantém o item equipado',()=>{
 const p={items:[{n:'Azagaia ×4',eq:true}]};mescla(p,['Azagaia ×6'],['Azagaia ×4']);
 assert.deepStrictEqual(p.items,[{n:'Azagaia ×6',eq:true}]);
});
