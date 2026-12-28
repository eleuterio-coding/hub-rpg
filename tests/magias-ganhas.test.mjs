import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const sp=(k,name,lv,cls)=>({k,name,f:[],text:lv?`*Level ${lv} Evocation (${cls})*`:`*Evocation Cantrip (${cls})*`});
const PACKS={Magias:[sp('druidcraft','Druidcraft',0,'Druid'),sp('guidance','Guidance',0,'Druid, Cleric'),sp('longstrider','Longstrider',1,'Druid, Ranger'),sp('hunters-mark',"Hunter's Mark",1,'Ranger'),sp('cure-wounds','Cure Wounds',1,'Ranger, Druid, Cleric'),sp('jump','Jump',1,'Ranger, Druid')],
 Talentos:[{k:'x-feat',name:'X',f:[],text:'You learn the Jump spell and can cast it.'}]};
async function load(){const window={};const ctx={window,console,I18N:{en:false,json:async()=>({})},fetch:async()=>({ok:true,json:async()=>({items:[]})}),
 firebase:{firestore:()=>({collection:()=>({where:(_,__,cat)=>({get:async()=>[{data:()=>({i:0,data:JSON.stringify(PACKS[cat]||[])})}]})})})}};
 ctx.window.I18N=ctx.I18N;vm.createContext(ctx);for(const f of['criacao-dados.js','criacao.js'])vm.runInContext(readFileSync(new URL('../'+f,import.meta.url),'utf8'),ctx);
 const CR=window.CR;CR.need(['spells','feats','subclasses','species']);await new Promise(r=>setTimeout(r,20));return CR}
const b=(extra)=>({race:'elf',sub:'wood',levels:[{c:'ranger'},{c:'ranger'},{c:'ranger'}],cc:{},lc:{},bc:{},rc:{},sp:{},...extra});
const pool=(CR,st,g)=>{const taken=CR.spellTaken(st,g),o=CR.spells().o;return Object.keys(o).filter(id=>!taken.has(id)&&CR.spellOk(b(),g,id))};
test('magias de raça e de classe saem das listas de escolha',async()=>{const CR=await load(),st=CR.spellState(b()),g=st.find(x=>x.type==='prep');
 const p=pool(CR,st,g);assert.ok(p.includes('cure-wounds'));assert.ok(!p.includes('longstrider'),'raça');assert.ok(!p.includes('hunters-mark'),'classe')});
test('magia de talento (lida do texto) sai da lista',async()=>{const CR=await load(),ch=b({bc:{feat:{id:'x-feat'}}}),st=CR.spellState(ch);assert.ok(!pool(CR,st,st.find(x=>x.type==='prep')).includes('jump'))});
test('escolha já gravada de magia ganha é descartada, e não repete entre grupos',async()=>{const CR=await load();const st=CR.spellState(b({sp:{'ranger:1:prep':['longstrider','cure-wounds'],'ranger:2:prep':['cure-wounds','jump']}}));
 const all=st.filter(x=>x.type==='prep').flatMap(x=>x.picks);assert.deepEqual([...all].sort(),['cure-wounds','jump'])});
