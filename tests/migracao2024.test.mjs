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
test('Ranger 2024 recebe magias e maestrias no 1º nível, sem inimigo/terreno 2014',async()=>{
 const {CR,D}=creator();await load(CR);
 assert.equal(D.C.ranger.cast.start,1);
 assert.equal(D.C.ranger.cast.prepared[1],2);
 assert.ok(!D.C.ranger.ch.some(x=>['enemy','terrain'].includes(x.t)));
 const a=CR.levelChoices({levels:[{c:'ranger'}],lc:{},cc:{}})[0].L;
 assert.equal(a.find(x=>x.t==='mastery')?.n,2);
 assert.equal(CR.spells().o['hunter-s-mark'].n,"Hunter's Mark");
});
test('12 classes básicas têm subclasse no nível 3 e progressões revisadas',()=>{
 const{CR,D}=creator();for(const k of cls){assert.equal(D.C[k].sub,3,k);assert.ok(D.C[k].f.some(f=>f[0]===1),k)}
 assert.ok(!D.C.artificer);
 for(const[k,n]of Object.entries({barbarian:2,fighter:3,paladin:2,ranger:2,rogue:2})){const m=CR.levelChoices({levels:[{c:k}],lc:{},cc:{}})[0].L.find(x=>x.t==='mastery');assert.equal(m?.n,n,k)}
 assert.equal(CR.levelChoices({levels:[{c:'cleric'}],lc:{},cc:{}})[0].L.find(x=>x.t==='order').values[0],'Protector');
 assert.equal(CR.levelChoices({levels:[{c:'druid'}],lc:{},cc:{}})[0].L.find(x=>x.t==='order').values[0],'Magician');
});
test('raças de 2024 não fornecem bônus raciais fixos; linhagens são selecionáveis',()=>{
 const{D}=creator();
 assert.equal(Object.keys(D.R).length,9);
 for(const r of Object.values(D.R))assert.equal(Object.keys(r.asi||{}).length,0);
 assert.ok(D.R[84].sub.some(x=>x.k==='drow'));
 assert.ok(D.R[87].sub.some(x=>x.k==='forest'));
 assert.ok(D.R[101].sub.some(x=>x.k==='chthonic'));
 assert.equal(D.R[100].feat,1);
});
test('antecedentes, talentos, equipamentos e conjuração 2024 integrados',async()=>{
 const{CR,D}=creator();await load(CR);
 assert.equal(CR.bgs().length,5);
 assert.equal(CR.subclasses('ranger').length,1);
 assert.equal(Object.keys(CR.feats()).length,17);
 assert.equal(Object.keys(CR.spells().o).length,339);
 assert.equal(CR.weapons().length,38);
 assert.equal(CR.armors().length,13);
 assert.equal(D.C.fighter.gold2024,155);
 assert.equal(D.C.ranger.packGold2024[0],7);
 assert.equal(D.C.wizard.cast.prepared[1],4);
 assert.deepEqual(Array.from(D.F['magic-initiate'].spells.lists),['Cleric','Druid','Wizard']);
});
test('2014 é preservado apenas se selecionado explicitamente',()=>{
 const{D}=creator(true);
 assert.equal(D.version,undefined);
 assert.ok(D.C.ranger.ch.some(x=>x.t==='terrain'));
 assert.ok(D.R[83].asi.CON===2);
});
