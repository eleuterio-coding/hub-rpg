import test from 'node:test';
import assert from 'node:assert';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../criacao.js',import.meta.url),'utf8');
const trecho=src.slice(src.indexOf('const ESCOLAS='),src.indexOf('/* preço de um item mágico'));
const CR={spells:()=>({o:{a:{id:'a',n:'Alarme',c:1,school:'Abjuration'},b:{id:'b',n:'Bola de Fogo',c:3,school:'Evocation'},i:{id:'i',n:'Invisibilidade',c:2,school:'Illusion'},d:{id:'d',n:'Desejo',c:9,school:'Illusion'}}})};
const vinculo=new Function('CR','enText',trecho+';return vinculo')(CR,x=>x.text);
test('item enfeitiçado só oferece as escolas do texto, até o 8º círculo',()=>{
 const m={vinc:vinculo({k:'enspelled-armor',text:'Bound to the armor. It must belong to the Abjuration or Illusion school. More.'})};
 assert.deepEqual(m.vinc,['Abjuration','Illusion']);
 assert.deepEqual(CR.magiasDoItem(m).map(s=>s.id),['a','i']);
 assert.equal(CR.magiasDoItem({vinc:vinculo({k:'enspelled-staff',text:'A spell is bound.'})}).length,3);
 assert.equal(vinculo({k:'ring-of-protection',text:''}),null);
 assert.deepEqual([0,1,2,3,4,5,6,8].map(CR.raridadeDaMagia),[1,1,2,2,3,3,4,4])});
