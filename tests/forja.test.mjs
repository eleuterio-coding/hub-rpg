// Regressão dos encontros importáveis da Forja da Fúria.
// Execute com: node --test tests/forja.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext, Script} from 'node:vm';

const root=new URL('../',import.meta.url);
const index=readFileSync(new URL('index.html',root),'utf8');
const presetJS=readFileSync(new URL('forja-encontros.js',root),'utf8');
const ctx={window:{}};
runInNewContext(presetJS,ctx);
const p=ctx.window.FORJA_PRESET;

test('scripts carregam com sintaxe JS válida',()=>{
 new Script(presetJS);
 for(const [,body] of index.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
  if(body.trim())new Script(body);
 }
});

test('23 encontros, 7 sessões, 5 confrontos, 6 NPCs, 5 locais',()=>{
 assert.equal(p.sessions.length,7);
 assert.equal(p.encounters.length,23);
 assert.equal(p.encounters.filter(e=>e.etype==='Combate').length,5);
 assert.equal(p.npcs.length,6);
 assert.equal(p.places.length,5);
});

test('IDs internos não duplicam e relações existem',()=>{
 for(const [name,arr] of [['sessões',p.sessions],['encontros',p.encounters],['NPCs',p.npcs],['locais',p.places]]){
  assert.equal(new Set(arr.map(x=>x.key)).size,arr.length,name);
 }
 for(const e of p.encounters){
  assert.ok(p.sessions.some(s=>s.key===e.session),e.key+' sessão ausente');
  assert.ok(p.places.some(s=>s.key===e.place),e.key+' local ausente');
  for(const n of e.npcs||[])assert.ok(p.npcs.some(x=>x.key===n),e.key+' NPC ausente');
  if(e.etype==='Combate'){
   assert.ok(e.foes?.length>0,e.key+' sem inimigos');
   for(const f of e.foes){assert.equal(typeof f.name,'string');assert.ok(f.q>0);assert.match(f.note,/ficha pendente/i)}
  }
 }
});

test('integração só importa pelo mestre, oculta conteúdo e não estima ficha',()=>{
 assert.match(index,/function ffImport\(\)/);
 assert.match(index,/if\(!asGM\(\)\|\|!S\.db\|\|FF_importing\)return/);
 assert.match(index,/reveal:'none'/);
 assert.match(index,/batch\.commit\(\)/);
 assert.match(index,/const pending=e\.sourceId==='forja-da-furia:main'&&!f\.ref/);
 assert.match(index,/f\.list\.some\(x=>x\.pending\)/);
 assert.match(index,/data-a="ffimport"/);
 assert.match(index,/data-a="cbeditgo"/);
});
