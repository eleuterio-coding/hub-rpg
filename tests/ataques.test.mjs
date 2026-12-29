import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const window={};vm.runInContext(readFileSync(new URL('../ataques.js',import.meta.url),'utf8'),vm.createContext({window,console}));
const A=window.CR.atkCalc;
test('média e Atacante Selvagem',()=>{assert.equal(A.media(1,8),4.5);assert.equal(A.mediaSelvagem(1,8),5.8125);
 assert.equal(A.dano([{n:1,f:8,weapon:1},{n:1,f:6},{n:2,f:6}],5,{savage:1}),5.8125+3.5+7+5);assert.equal(A.dano([{n:1,f:8}],5,{crit:1}),14);assert.equal(A.expr([{n:1,f:8},{n:2,f:6}],5,true),'2d8+4d6+5');
 assert.equal(A.maximo([{n:1,f:8},{n:2,f:6}],5),25);assert.equal(A.maximo([{n:1,f:8},{n:2,f:6}],5,true),45)});
test('chance de acerto, vantagem e Precisão Élfica',()=>{assert.equal(A.chance(9,15,0).p,.75);assert.equal(A.chance(9,15,1,2).p,.9375);assert.equal(A.chance(9,15,1,3).p,.984375);assert.equal(A.chance(0,40,0).p,.05);
 assert.equal(A.chance(9,15,0).c,.05);assert.equal(A.chance(9,15,0,2,19).c,.1);assert.ok(Math.abs(A.chance(9,15,1,3).c-.142625)<1e-9)});
test('leitura de magias de dano',()=>{
 const hail=A.lerMagia('The target and each creature within 5 feet of it makes a Dexterity saving throw, taking 1d10 Piercing damage on a failed save or half as much damage on a successful one.\n**Using a Higher-Level Spell Slot.** The damage increases by 1d10 for each spell slot level above 1.');
 assert.equal(hail.save,'DES');assert.ok(hail.metade);assert.equal(A.dadosMagia(hail,1,3,9).n,3);
 const bolt=A.lerMagia('Make a ranged spell attack. On a hit, the target takes 1d10 Fire damage.\n**Cantrip Upgrade.** The damage increases by 1d10 when you reach levels 5 (2d10), 11 (3d10), and 17 (4d10).');
 assert.ok(bolt.ataque);assert.equal(A.dadosMagia(bolt,0,1,11).n,3);assert.equal(A.lerMagia('You restore 2d8 Hit Points.'),null)});

test('wiki da ficha: trechos da classe e laço dos termos sobre cópia',()=>{const src=readFileSync(new URL('../wiki.js',import.meta.url),'utf8');
 assert.ok(src.includes('for(const e of list.slice())'));
 const module={exports:{}};vm.runInContext(src,vm.createContext({module,window:{},console}));const{partes,buildIndex,find}=module.exports;
 const p=partes('Classes','Patrulheiro','#c','### Nível 1: Inimigo Favorito\ntexto\n\n***Golpe Terrível.*** x');const nomes=p.map(x=>x.name);
 for(const n of['Patrulheiro','Patrulheira','Inimigo Favorito','Golpe Terrível'])assert.ok(nomes.includes(n),n);
 assert.equal(find('Inimigo favorito',buildIndex(p),true,true)[0].e.href,'#c§Inimigo%20Favorito')});
