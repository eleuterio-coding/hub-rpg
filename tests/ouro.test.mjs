import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../criacao.js',import.meta.url),'utf8');
test('ouro definido pelo mestre vale sobre o calculado; depois só contam compras, ajustes e moedas',()=>{
 const code=js.match(/const gs=eq\.goldSet[\s\S]*?total:Math\.round\([^\n]*\};/)[0];
 const f=new Function('eq','goldC','goldB','extraW','spent','band',code+'return gold');
 assert.equal(f({goldAdj:10},100,50,0,30,'').total,130);
 const eq={goldSet:{v:400,spent:150}};assert.equal(f(eq,100,50,900,150,'').total,400);assert.equal(f(eq,100,50,900,150,'').adj,0);
 assert.equal(f({...eq,goldAdj:50,goldUse:-20},0,0,0,160,'').total,420);
});
