// Recomeço da Biblioteca (2026-12-22): só Regras da Casa, Maldições e Equipamentos de Aventura têm conteúdo; a criação guarda a estrutura, sem regras.
// Execute com: node --test tests/recomeco.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
const root=new URL('../',import.meta.url);const rd=f=>readFileSync(new URL(f,root),'utf8');
const json=JSON.parse;const DOC={addEventListener(){}};
const ctx=createContext({window:{},document:DOC,console,location:{hash:''},localStorage:{getItem:()=>'pt'}});
ctx.I18N=ctx.window.I18N={en:false,json:async()=>({}),t:s=>s};
for(const f of['regras.js','criacao-dados.js','criacao.js'])runInContext(rd(f),ctx);
const{RG,CR,CRD}=ctx.window;

test('só há os arquivos dos sete módulos com conteúdo',()=>{
 assert.deepEqual(readdirSync(new URL('regras/pt/',root)).sort(),['despesas.json','equipamentos-de-aventura.json','ferramentas.json','idiomas.json','maldicoes.json','regras-da-casa.json','regras-srd.json']);
 assert.deepEqual(readdirSync(new URL('regras/en/',root)).sort(),['adventuring-gear.json','curses.json','expenses.json','house-rules.json','languages.json','srd-rules.json','tools.json']);
 assert.deepEqual(readdirSync(new URL('regras/',root)).sort(),['README.md','en','pt']);
});
test('Regras da Casa e Maldições abrem em português e em inglês',()=>{
 for(const[a,f,n]of[['regras-da-casa','pt/regras-da-casa',12],['regras-da-casa','en/house-rules',12]])assert.equal(RG._A[a](json(rd(`regras/${f}.json`))).entries.length,n,f);
 for(const f of['pt/maldicoes','en/curses'])assert.equal((RG._A.maldicoes(json(rd(`regras/${f}.json`))).secs[0].html.match(/<tr>/g)||[]).length,21,f);
});
test('Equipamentos de Aventura: mesmo texto em inglês nas duas versões, em metros',()=>{
 const c=createContext({window:{},localStorage:{getItem:()=>'pt'}});runInContext(rd('i18n.js'),c);
 const pt=rd('regras/pt/equipamentos-de-aventura.json');assert.equal(JSON.parse(rd('regras/en/adventuring-gear.json')).items.length,JSON.parse(pt).items.length);
 const e=RG._A['equipamentos-de-aventura'](json(pt)).entries;assert.equal(e.length,RG.count('Equipamentos de Aventura'));
 assert.equal(new Set(e.map(x=>x.id)).size,e.length);assert.ok(e.every(x=>x.name&&x.weight&&x.cost&&x.fn));
});
test('os 21 cartões continuam, sem Encantos e Bênçãos',()=>{
 const m=rd('index.html').match(/const LIBCATS=(\[\[.*?\]\]);/)[1];const c=Array.from(runInContext(m,ctx),x=>x[0]);
 assert.equal(c.length,21);assert.ok(!c.includes('Encantos')&&!c.includes('Bênçãos'));
 assert.deepEqual([...c.filter(k=>RG.count(k))].sort(),['Comércio e Despesas','Equipamentos de Aventura','Ferramentas','Idiomas','Maldições','Regras','Regras da Casa']);
});
test('a criação não tem regras, só a estrutura, e não trava por causa disso',()=>{
 for(const k of['C','SUB','R','B','F','SPELLS'])assert.equal(Object.keys(CRD[k]).length,0,k);
 for(const k of['WEAP','ARM','GEAR','LANGS','DRAGONS'])assert.equal(CRD[k].length,0,k);
 const b={v:CR.V,g:'f',name:'Lyra',levels:[{c:''},{c:''},{c:''}],base:{FOR:12,DES:14,CON:12,INT:12,SAB:12,CAR:10}};
 assert.equal(Object.keys(CR.pending(b)).length,0);const d=CR.derive(b);assert.equal(d.lvl,3);assert.equal(d.ac,12);assert.equal(d.hp,10);
 assert.ok(CR.pending({...b,base:{...b.base,FOR:18}}).atributos,'a Regra da Casa 06 continua valendo');
});
test('a estrutura calcula de novo quando as tabelas são preenchidas',()=>{
 CRD.C.teste={n:['Teste','Teste','Teste'],en:'Test',hd:8,sv:['FOR','CON'],arm:'L',wpn:['simples'],sk:[1,['atle']],prim:'FOR',sub:3,mc:{req:[['FOR',13]]},eq:{A:{items:[],gp:5}},f:[[1,'Algo','texto']]};
 const b={v:CR.V,g:'m',levels:[{c:'teste'},{c:'teste',hpMode:'avg'}],cc:{teste:{sk:['atle'],pack:'A'}},lc:{},base:{FOR:12,DES:12,CON:12,INT:12,SAB:12,CAR:12}};
 const d=CR.derive(b);assert.equal(d.hp,8+1+5+1);assert.equal(d.skills.find(s=>s.k==='atle').v,3);assert.equal(Object.keys(CR.pending(b)).length,0);delete CRD.C.teste;
});
