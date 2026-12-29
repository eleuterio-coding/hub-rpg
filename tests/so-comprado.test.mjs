import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../criacao-mesa.js',import.meta.url),'utf8');
const corta=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const acao=new Function('act','val','arg','p','gm','const sincroniza=()=>{},c=null;'+corta(" if(act==='itemadd')"," /* item encontrado")+corta(" if(act==='itemfound'){const n="," if(act==='itemdel')")+corta(" if(act==='itemeq')"," if(act==='notes')"));
test('o que o jogador põe de graça na mochila não entra em uso',()=>{
 const p={items:[]};acao('itemadd','Espada Longa','',p,false);acao('itemfound','Escudo','1',p,false);
 assert.ok(p.items.every(i=>i.achado));
 assert.match(acao('itemeq','',0,p,false),/comprado/);assert.strictEqual(p.items[0].eq,false);
});
test('o Mestre dá e libera itens',()=>{
 const p={items:[]};acao('itemadd','Espada Longa','',p,true);assert.ok(!p.items[0].achado);
 acao('itemfound','Escudo','1',p,false);acao('itemfree','',1,p,true);acao('itemeq','',1,p,false);
 assert.strictEqual(p.items[1].eq,true);
});
test('comprar libera o que estava só achado',()=>{
 const pago=new Function(corta('const low=','function mescla')+corta('function pago(','function state(')+';return pago')();
 const p={items:[{n:'Corda ×2',achado:true},{n:'Lança',achado:true}]};pago(p,['Corda']);
 assert.deepStrictEqual(p.items.map(i=>!!i.achado),[false,true]);
});
