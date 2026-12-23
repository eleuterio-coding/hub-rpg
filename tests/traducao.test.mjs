import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
globalThis.window=globalThis;new Function(fs.readFileSync(new URL('../importar.js',import.meta.url),'utf8'))();
const I=window.IMP,C='Antecedentes';
const en={modulo:C,itens:[{nome:'Acolyte',texto:'You devoted.',campos:{Categoria:'Common'}}]};
const pt={modulo:C,itens:[{nome:'Acólito',texto:'Você se dedicou.',campos:{Categoria:'Comum'},en:{nome:'Acolyte',texto:'You devoted.',campos:{Categoria:'Common'}}}]};
test('tradução atualiza o mesmo item e o original em inglês não a apaga',()=>{
 let cur=I.plan(I.parse(JSON.stringify(en),C).items,[]).lista;cur[0].rv='all';
 const p=I.plan(I.parse(JSON.stringify(pt),C).items,cur);
 assert.equal(p.lista.length,1);assert.equal(p.mudam.length,1);assert.equal(p.lista[0].name,'Acólito');assert.equal(p.lista[0].rv,'all');assert.equal(p.lista[0].en.name,'Acolyte');
 const q=I.plan(I.parse(JSON.stringify(en),C).items,p.lista);
 assert.equal(q.lista.length,1);assert.equal(q.lista[0].name,'Acólito');assert.equal(q.iguais.length,1);
});
