import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('nome "Peça +N" identifica o item, a base e a raridade',()=>{
 const js=fs.readFileSync(new URL('../itens.js',import.meta.url),'utf8');
 const code=js.slice(js.indexOf('const maisN='),js.indexOf('/* números que entram'));
 const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const f=new Function('CR','norm',code+'return maisN')({weapons:()=>[{id:'longbow',n:'Arco Longo'}],armors:()=>[{id:'chain-mail',n:'Cota de Malha',k:'H'}]},norm);
 assert.deepEqual(f('Arco Longo +1'),{k:'weapon-1-2-or-3',base:'longbow',r:1});
 assert.deepEqual(f('Cota de Malha +2 ×2'),{k:'armor-1-2-or-3',base:'chain-mail',r:3});
 assert.equal(f('Escudo +3').r,3);assert.equal(f('Arco Longo'),null);
});
