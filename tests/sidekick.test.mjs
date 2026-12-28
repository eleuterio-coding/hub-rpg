import test from 'node:test';import assert from 'node:assert';import {createRequire} from 'node:module';
const K=createRequire(import.meta.url)('../sidekick.js');
const t='| FOR | DES | CON | INT | SAB | CAR |\n|---|---|---|---|---|---|\n| 13 | 12 | 12 | 10 | 11 | 10 |\n\n**Idiomas:** um idioma qualquer (geralmente Comum)';
test('guarda: atributos, PV no máximo, proficiência e ND',()=>{
 assert.equal(K.parseAttrs(t).CON,12);assert.deepEqual(K.parsePV('11 (2d8+2)'),{avg:11,n:2,die:8,bonus:2});
 assert.equal(K.hpAt(K.parsePV('11 (2d8+2)'),12,1),18);assert.equal(K.hpAt(K.parsePV('11 (2d8+2)'),12,4),45);
 assert.equal(K.prof(5),3);assert.equal(K.crNum('1/8'),.125);assert.ok(K.crNum('1')>.5);assert.ok(K.speaks(t));assert.ok(!K.speaks('**Idiomas:** —'));assert.ok(!K.speaks('**Idiomas:** entende Comum mas não fala'))});
test('nível médio ignora sidekicks',()=>{const pc={campaign:'c',level:4};assert.equal(K.avgLevel([pc,{campaign:'c',level:6},{campaign:'c',level:20,sk:{}}],pc),5)});
