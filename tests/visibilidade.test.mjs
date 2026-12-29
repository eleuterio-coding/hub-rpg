import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
const window={};new Function('window',fs.readFileSync(new URL('../visibilidade.js',import.meta.url),'utf8'))(window);
const V=window.VIS;
const gm={c1:{type:'campaign'},c2:{type:'campaign'},a1:{type:'adventure',campaign:'c1'},s1:{type:'session',adventure:'a1'},av:{type:'adventure'}};
const chars={ana:{list:[{id:'x',campaign:'c1'}]},bia:{list:[{id:'y',campaign:'c2'}]},caio:{list:[{id:'z',adventure:'av'}]},duda:{list:[{id:'w'}]}};
const P=['ana','bia','caio','duda','edu'];
const ve=(id,it)=>V.publico(gm,chars,P,id,{...it,reveal:'all'});
test('campanha, aventura, sessão e encontro só para quem participa',()=>{
 assert.deepStrictEqual(ve('c1',gm.c1),['ana']);
 assert.deepStrictEqual(ve('a1',gm.a1),['ana']);
 assert.deepStrictEqual(ve('s1',gm.s1),['ana']);
 assert.deepStrictEqual(ve('e',{type:'encounter',session:'s1'}),['ana']);
 assert.deepStrictEqual(ve('n',{type:'npc',campaign:'c2'}),['bia']);
});
test('aventura sem campanha e itens sem vínculo',()=>{
 assert.deepStrictEqual(ve('av',gm.av),['caio']);
 assert.deepStrictEqual(ve('n',{type:'npc'}),[]);
});
test('facção: quem tem personagem nela',()=>assert.deepStrictEqual(ve('f',{type:'faction',pcs:['duda~w']}),['duda']));
test('oculto não vai a ninguém; escolhidos e biblioteca seguem como antes',()=>{
 assert.deepStrictEqual(V.publico(gm,chars,P,'c1',gm.c1),[]);
 assert.deepStrictEqual(V.publico(gm,chars,P,'c1',{type:'campaign',reveal:['edu']}),['edu']);
 assert.strictEqual(ve('l',{type:'lib'}),'all');
});
