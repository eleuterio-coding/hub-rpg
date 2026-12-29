import test from 'node:test';
import assert from 'node:assert';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const comStatus=new Function(src.match(/const comStatus=.*?return n\};/)[0]+';return comStatus')();
test('mudar o status do encontro acerta as marcas de concluído e ao vivo',()=>{
 const a=comStatus({active:true,fight:{on:true,list:[1]}},'Concluída');
 assert.deepEqual([a.status,a.done,a.active,a.fight.on,a.fight.list],['Concluída',true,false,false,[1]]);
 const b=comStatus({done:true},'Planejada');assert.deepEqual([b.done,b.active],[false,false])});
