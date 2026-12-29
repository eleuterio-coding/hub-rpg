import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../criacao-ui.js',import.meta.url),'utf8');
test('itens sem id (arquivos em inglês) ganham id próprio na loja',()=>{const s=readFileSync(new URL('../criacao.js',import.meta.url),'utf8');assert.ok(!/add\('[ef]-'\+x\.id,/.test(s))});
test('busca da loja põe o que começa com as letras na frente',()=>{
 const az=(a,f)=>a.slice().sort((x,y)=>f(x).localeCompare(f(y)));const norm=s=>String(s).toLowerCase();
 const fn=new Function('az','norm','return '+ui.match(/const buscaLoja=([\s\S]*?)\};\nCR\.buscaLoja/)[1]+'}')(az,norm);
 const cat=['Acid','Backpack','Ball Bearings','Abacus'].map(n=>({n,grp:'Adventuring gear'}));
 assert.deepEqual(fn(cat,'ba').map(x=>x.n),['Backpack','Ball Bearings','Abacus']);assert.equal(fn(cat,'a')[0].n,'Abacus');assert.equal(fn(cat,'gear').length,4)});
test('a loja mostra cada item uma vez e a arma vale sobre a cópia da lista geral',()=>{const m=ui.match(/const unicos=(.*);\n/)[1];const norm=s=>s.toLowerCase();
 const r=new Function('cat','norm','return '+m)([{k:'w:mace',n:'Maça'},{k:'g:w-mace',n:'Maça'}],norm);assert.deepEqual(r.map(x=>x.k),['w:mace'])});
