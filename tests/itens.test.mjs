import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const window={CR:{magic:()=>[{id:'cloak-of-protection',n:'Manto de Proteção',kind:''},{id:'ring-of-protection',n:'Anel de Proteção',kind:''},{id:'gauntlets-of-ogre-power',n:'Manoplas de Força do Ogro',kind:''}]}};
vm.runInContext(readFileSync(new URL('../itens.js',import.meta.url),'utf8'),vm.createContext({window,console}));
const fx=b=>window.CR.magicFx(b);
test('manto comprado veste sozinho e soma CA e salvaguardas',()=>{const e=fx({eq:{magic:[{k:'cloak-of-protection',n:'Manto de Proteção'}]}});
 assert.equal(e.espacos.shoulders,'Manto de Proteção');assert.equal(e.ac[0][0],1);assert.equal(e.save,1)});
test('espaço deixado vazio pelo jogador não conta',()=>{const e=fx({eq:{body:{shoulders:''},magic:[{k:'cloak-of-protection',n:'Manto de Proteção'}]}});assert.equal(e.ac.length,0);assert.equal(e.save,0)});
test('item escrito no inventário e força fixa',()=>{const e=fx({eq:{inv:['Manoplas de Força do Ogro','Corda','Anel de Proteção']}});assert.equal(e.fixa.FOR,19);assert.equal(e.espacos.ring1,'Anel de Proteção');assert.equal(e.lista.length,2)});
test('arma e escudo mágicos pela raridade',()=>{const e=fx({eq:{magic:[{k:'shield-1-2-or-3',n:'Escudo +1, +2 ou +3 (Muito Raro)'},{k:'wand-of-the-war-mage-1-2-or-3',n:'Varinha (Raro)'}]}});assert.equal(e.escudos[0].bonus,3);assert.equal(e.magiaAtk,2)});
test('itens.js carrega depois de criacao.js (que recria window.CR)',()=>{const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.ok(h.indexOf('src="itens.js')>h.indexOf('src="criacao.js'))});
test('só conta o que o personagem tem consigo',()=>{
 window.CR.weapons=()=>[{id:'longsword',n:'Espada Longa',pt:'Espada Longa',en:'Longsword'},{id:'javelin',n:'Azagaia',pt:'Azagaia',en:'Javelin'}];
 window.CR.armors=()=>[{id:'splint',n:'Cota de Talas',pt:'Cota de Talas',en:'Splint Armor'}];
 window.CR.eqList=b=>[...((b.eq||{}).buy||[]),...((b.eq||{}).magic||[])].map(x=>x.n);
 const b={eq:{weapons:['longsword'],buy:[{n:'Cota de Talas'}],magic:[{k:'cloak-of-protection',n:'Manto de Proteção'}]}};
 let p=window.CR.posse(b);assert.ok(p.a.has('splint'));assert.ok(!p.w.has('longsword'));
 /* o que veio da criação vale mesmo apagado do inventário; o achado na aventura soma */
 b.eq.seen=['Cota de Talas','Manto de Proteção'];b.eq.inv=['Azagaia ×6'];
 p=window.CR.posse(b);assert.ok(p.a.has('splint'));assert.ok(p.w.has('javelin'));assert.equal(fx(b).ac.length,1)});
test('restrição de classe: item que o personagem não pode usar não conta',()=>{
 const C=window.CR;C.clsMap=b=>({ord:b.cl});C.subOf=()=>'';C.profsOf=()=>({arm:new Set(['L'])});C.eqList=b=>((b.eq||{}).magic||[]).map(x=>x.n);
 const mago={id:'hat-of-wizardry',res:'Mago',kind:''};assert.equal(C.magicPode({cl:['paladin'],eq:{}},mago),false);assert.equal(C.magicPode({cl:['wizard'],eq:{}},mago),true);
 assert.equal(C.magicPode({cl:['fighter'],eq:{}},{id:'x',res:'Conjurador',kind:''}),false);
 assert.equal(C.magicPode({cl:['fighter'],eq:{}},{id:'shield-of-the-cavalier',kind:'a'}),false);
 assert.equal(C.magicPode({cl:['fighter'],race:'dwarf',eq:{}},{id:'whelm',res:'Anão ou criatura que use um Cinturão do Povo Anão',kind:'w'}),true)});
test('item apagado e recomprado na criação volta ao inventário',()=>{
 const w={CR:{eqList:b=>b.eq.buy.map(x=>x.n),derive:()=>({})}};const src=readFileSync(new URL('../criacao-mesa.js',import.meta.url),'utf8');
 const sinc=src.match(/function sincroniza\(c\)\{.*\}/)[0],fn=src.match(/CR\.acertaMochila=function[\s\S]*?sincroniza\(c\)\};/)[0];
 const mesc=src.slice(src.indexOf('const low='),src.indexOf('function state('));
 vm.runInContext(mesc+sinc+';'+fn,vm.createContext({CR:w.CR,acertaMoedas:()=>{}}));
 const c={b:{eq:{buy:[{n:'Mochila'}]}},play:{items:[],seen:['Mochila']}};
 w.CR.acertaMochila(c,{eq:{buy:[]}});assert.equal(c.play.items.map(i=>i.n).join(),'Mochila')});
