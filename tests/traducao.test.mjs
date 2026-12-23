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

test('_traducao_de copia o inglês do item que já está no hub',()=>{
 const cur=I.plan(I.parse(JSON.stringify(en),C).items,[]).lista;
 const t={modulo:C,itens:[{nome:'Acólito',_traducao_de:'Acolyte',texto:'Você se dedicou.',campos:{Categoria:'Comum'}},{nome:'Outro',_traducao_de:'Nada',texto:'x'}]};
 const p=I.plan(I.parse(JSON.stringify(t),C).items,cur);
 assert.equal(p.lista.length,1);assert.equal(p.lista[0].name,'Acólito');assert.deepEqual(p.lista[0].en,{name:'Acolyte',text:'You devoted.',f:[['Categoria','Common']]});assert.equal(p.semOrig.length,1);
});

test('tabela de rolagem: _por acha o original pelo número e mantém o inglês',()=>{
 const B='Bugigangas',cur=I.plan(I.parse('| nome | 1d100 |\n|---|---|\n| A key | 01 |\n| An urn | 00 |',B).items,[]).lista;
 const p=I.plan(I.parse('| nome | 1d100 | Tipo | _por |\n|---|---|---|---|\n| Uma urna | 00 | Bugigangas | 1d100 |\n| Nada | 55 | Bugigangas | 1d100 |',B).items,cur);
 assert.equal(p.lista.length,2);assert.equal(p.mudam[0].name,'Uma urna');assert.equal(p.mudam[0].en.name,'An urn');assert.equal(p.mudam[0].k,'an-urn');assert.equal(p.semOrig.length,1);
});

test('tradução de classe mantém o inglês',()=>{
 const C2='Classes',cur=I.plan(I.parseAll([['a','# Artificer\n\nMasters.']],C2).items,[]).lista;
 const p=I.plan(I.parseAll([['b','# Artífice\n\n**_traducao_de:** Artificer\n\nMestres.']],C2).items,cur);
 assert.equal(p.lista.length,1);assert.equal(p.mudam[0].name,'Artífice');assert.equal(p.mudam[0].en.name,'Artificer');assert.equal(p.mudam[0].en.text,'Masters.');
});
