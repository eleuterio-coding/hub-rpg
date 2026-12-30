import {test} from 'node:test';import assert from 'node:assert';import {createRequire} from 'node:module';
globalThis.window={};const R=createRequire(import.meta.url)('../anel.js');
const spells={mm:{id:'mm',n:'Mísseis Mágicos',c:1},fb:{id:'fb',n:'Bola de Fogo',c:3}};
const d={slots:{sl:[2,0,1]},spc:[{dc:15,atk:7}],magic:{espacos:{}}};
const novo=()=>({slots:{},items:[{n:'Anel de Armazenamento de Magias',eq:true}]});
test('guarda até 5 círculos e gasta o espaço de quem guarda',()=>{const p=novo(),c={name:'Ana'};
 assert.match(R.guardar(c,d,p,{id:'fb',slot:true},spells),/guardada/);assert.deepEqual(p.ring[0],{id:'fb',n:'Bola de Fogo',lv:3,who:'Ana',dc:15,atk:7});assert.equal(p.slots[3],1);
 assert.match(R.guardar(c,d,p,{id:'fb',slot:false},spells),/Não cabe/);assert.match(R.guardar(c,d,p,{id:'mm',lv:2,who:'Lia',dc:13,atk:'5'},spells),/guardada/);assert.equal(R.usados(p),5)});
test('sem o anel comprado não guarda; sem espaço livre não guarda',()=>{
 assert.match(R.guardar({},d,{slots:{},items:[{n:'Anel de Armazenamento de Magias',achado:true}]},{id:'mm'},spells),/não tem/);
 const p=novo();p.slots={1:2};assert.match(R.guardar({},d,p,{id:'mm',slot:true},spells),/Sem espaço/);assert.equal(p.ring,undefined)});
test('bruxo gasta o espaço de pacto; sem nome, vale a própria CD',()=>{const b={slots:{sl:[],pact:{n:2,c:3}},spc:[{dc:14,atk:6}]},p=novo();
 R.guardar({name:'Bru'},b,p,{id:'fb',slot:true},spells);assert.equal(p.slots.pact,1);assert.equal(p.ring[0].dc,14);
 const q=novo();R.guardar({name:'Bru'},b,q,{id:'mm',slot:false},spells);assert.equal(q.ring[0].atk,6)});
