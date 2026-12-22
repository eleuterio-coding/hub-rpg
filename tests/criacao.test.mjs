// Criação passo a passo nas regras de 2024 (PHB 2024 + Artífice de Eberron), com as Regras da Casa por cima.
// Roda com o emulador (auth 9099, firestore 8085) e o site servido em 127.0.0.1:8765 (config.js com emulator:true).
// As regras vêm de uma amostra sintética (tests/w24-sample.mjs) gravada em hub_rules; o texto real nunca vai para o repositório.
import puppeteer from 'puppeteer-core';import fs from 'fs';import{SAMPLE}from'./w24-sample.mjs';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name,lang){const p=await ctx.newPage();await p.evaluateOnNewDocument(l=>localStorage.setItem('rpg.lang',l),lang||'pt');await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));if(process.env.DBG)p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text(),m.location().url||'')});await p.goto(U);await w(2500);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const pend=p=>p.evaluate(()=>Object.fromEntries(Object.entries(CR.pending(CR.st().b)).filter(([,v])=>v.length)));
const step=async(p,s)=>{await p.click(`#crw [data-cr=step][data-v=${s}]`);await w(450)};
const chip=async(p,path,v)=>{await p.click(`#crw [data-p="${path}"][data-v="${v}"]`);await w(300)};
const pick=async(p,s,v)=>{await p.select(`#crw [data-f="${s}"]`,v);await w(350)};
const txt=p=>p.$eval('#main',e=>e.innerText);
async function fillSpells(p){for(let i=0;i<60;i++){const g=await p.evaluate(()=>{const g=CR.derive(CR.st().b).spells.find(x=>x.open&&!x.done);return g&&g.key});if(!g)return true;
 const r=await p.evaluate(g=>{const e=[...document.querySelectorAll('#crw [data-cr=spadd]')].find(x=>x.dataset.g===g);if(e)e.click();return!!e},g);if(!r)return false;await w(250)}return false}
async function base(p,o){await step(p,'atributos');for(const[k,n]of Object.entries(o)){await p.$eval(`#crw [data-f="base.${k}"]`,(e,n)=>{e.value=n;e.dispatchEvent(new Event('change',{bubbles:true}))},n);await w(200)}}

const A=await br.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@c24.com');await p.click('#claim');await w(2500);
const n=await p.evaluate(async O=>{const db=firebase.firestore();let c=0;for(const[mod,j]of Object.entries(O)){const s=JSON.stringify(j);await db.collection('hub_rules').doc(mod+'__0').set({mod,n:0,of:1,data:s,at:Date.now()});c++}return c},SAMPLE);
ok(n===7,'amostra sintética gravada em hub_rules');

// ---------- maga alta elfa, nível 3 ----------
await p.goto(U+'#personagens/criar');await w(4000);ok(await p.$('#crw .cw-nav'),'menu fixo de passos');
ok((await p.$$eval('#crw .cw-st span',e=>e.map(x=>x.textContent))).includes('Espécie'),'passo Espécie (2024) no lugar de Raça');
await p.type('#crw [data-f=name]','Lyra Vensari');await chip(p,'g','f');await pick(p,'_lvl','3');
await step(p,'raca');const cards=await p.$$eval('#crw [data-cr=race]',e=>e.map(x=>x.dataset.v));ok(cards.includes('warforged')&&!cards.includes('orc-x'),'espécies só do PHB e de Eberron: '+cards.join(','));
await p.click('#crw [data-cr=race][data-v=elf]');await w(400);ok(!/\+2/.test(await txt(p)),'espécie sem aumento de atributo');
await chip(p,'sub','high');await chip(p,'rc.sk','perc');await chip(p,'rc.lang','Elvish');await chip(p,'rc.lang','Dwarvish');await pick(p,'rc.spAb','INT');
ok(!(await pend(p)).raca,'espécie completa');
await step(p,'classe');const cls=await p.$$eval('#crw [data-cr=cls0]',e=>e.map(x=>x.dataset.v));ok(cls.includes('artificer')&&cls.length===5,'classes da amostra, com o Artífice: '+cls.join(','));
await p.click('#crw [data-cr=cls0][data-v=wizard]');await w(400);await chip(p,'cc.wizard.sk','arca');await chip(p,'cc.wizard.sk','hist');
ok(/Recuperação arcana/.test(await txt(p))&&!/Ability Score Improvement|Melhoria de atributo/.test(await p.$eval('#crw .cw-feats',e=>e.innerText)),'características em português, sem a melhoria de atributo da classe');
await step(p,'antecedente');await p.click('#crw [data-cr=bg][data-v=acolyte]');await w(400);
ok(await p.evaluate(()=>CR.st().b.bc.feat.id==='magic-initiate'&&CR.st().b.bc.feat.list==='Cleric'),'talento de origem sugerido pelo antecedente (Magic Initiate, Cleric)');
const opts=await p.$$eval('#crw [data-f="bc.asiP.A"] option',e=>e.map(x=>x.value));ok(opts.join()===',INT,SAB,CAR','Regra 08: só os três atributos do antecedente');
await pick(p,'bc.asiP.A','INT');await pick(p,'bc.asiP.B','SAB');await pick(p,'bc.feat.spAb','SAB');
const feats=await p.$$eval('#crw [data-f="bc.feat.id"] option',e=>e.map(x=>x.value));ok(feats.includes('alert')&&!feats.includes('war-caster')&&!feats.includes('feat-ua'),'só talentos de origem das fontes escolhidas');
await base(p,{FOR:10,DES:12,CON:14,INT:16,SAB:10,CAR:10});ok(!(await pend(p)).atributos,'Regra 06: soma 72');
await step(p,'evolucao');ok(!(await p.$('#crw [data-f="cc.wizard.sub"]')),'nível 3 fechado até os anteriores estarem completos');
await pick(p,'lc.0.feat.id','alert');await chip(p,'lc.1.expert','arca');await chip(p,'levels.1.hpMode','avg');
const lv3=await p.$$eval('#crw [data-f="lc.2.feat.id"] option',e=>e.filter(x=>!x.disabled).map(x=>x.value));ok(!lv3.includes('war-caster')&&lv3.includes('tough')&&!lv3.includes('boon-of-skill'),'nível 3: talentos de nível 4+ e dádivas épicas bloqueados');
await pick(p,'cc.wizard.sub','wizard-evoker');await pick(p,'lc.2.feat.id','tough');await chip(p,'levels.2.hpMode','avg');
ok(!(await pend(p)).evolucao,'evolução completa: '+JSON.stringify((await pend(p)).evolucao||''));
await step(p,'magias');const gs=await p.evaluate(()=>CR.derive(CR.st().b).spells.map(g=>[g.key,g.n,g.open]));
ok(gs.some(g=>g[0]==='wizard:1:book'&&g[1]===6)&&gs.some(g=>g[0]==='wizard:3:book'&&!g[2]),'grimório: 6 no nível 1, níveis seguintes fechados');
ok(gs.some(g=>g[0]==='bc.feat:cant'&&g[1]===2),'Magic Initiate: 2 truques de clérigo');
ok(await fillSpells(p),'todas as magias escolhidas na ordem');
const prep=await p.evaluate(()=>{const b=CR.st().b;const book=new Set(Object.entries(b.sp).filter(([k])=>k.endsWith(':book')).flatMap(([,v])=>v));return Object.entries(b.sp).filter(([k])=>/^wizard:\d:prep$/.test(k)).flatMap(([,v])=>v).every(id=>book.has(id))});ok(prep,'magias preparadas do mago saem do grimório');
const n2=await p.evaluate(()=>{const b=CR.st().b;const g=CR.derive(b).spells.find(x=>x.key==='wizard:3:book');const g1=CR.derive(b).spells.find(x=>x.key==='wizard:1:book');return CR.spellOk(b,g,'scorching-ray')&&!CR.spellOk(b,g1,'scorching-ray')});ok(n2,'no nível 3 o grimório já aceita 2º círculo');
await step(p,'equipamento');await chip(p,'cc.wizard.pack','A');await chip(p,'bc.pack','B');
ok(!Object.keys(await pend(p)).length,'sem pendências: '+JSON.stringify(await pend(p)));
const d=await p.evaluate(()=>{const d=CR.derive(CR.st().b);return{hp:d.hp,int:d.ab.INT,sab:d.ab.SAB,init:d.init,ac:d.ac,gold:d.gold.total,arca:d.skills.find(s=>s.k==='arca').v}});
ok(d.hp===26&&d.int===18&&d.sab===11,'PV 26 (Tough), INT 18, SAB 11: '+JSON.stringify(d));
ok(d.init===3,'Alert 2024 soma a proficiência à iniciativa');ok(d.arca===8,'Especialização em Arcanismo (Scholar): +8');
ok(d.gold===5+50+Math.round(75*.95),'ouro: classe A 5 + antecedente B 50 + riqueza do nível 3 (faixa Modesta) = '+d.gold);
await step(p,'resumo');const sum=await p.$eval('#crw .cw-sum',e=>e.innerText);ok(/Alta elfa · Maga · Acólita/.test(sum),'termos no feminino: '+sum.replace(/\n/g,' '));
await p.click('#crw [data-cr=save]');await w(3000);ok(/#personagens\/ver\//.test(await p.evaluate(()=>location.hash)),'salvou e abriu a ficha');await w(2500);
let t=await txt(p);if(process.env.DBG)console.log(t.slice(0,1500));ok(/PV máximos\s*26/.test(t)&&/Inteligência\s*18/.test(t),'ficha: PV 26 e INT 18');ok(/Magic Initiate/.test(t)&&/Evoker/.test(t),'ficha com talentos e subclasse de 2024');
const c=await p.evaluate(async()=>{const s=await firebase.firestore().doc('hub_chars/'+firebase.auth().currentUser.uid).get();return s.data().list[0]});ok(c.b&&c.b.v===2&&c.hpMax===26&&c.cls==='Maga'&&c.race==='Alta elfa','personagem gravado com a construção v2');
fs.mkdirSync('/tmp/crdl',{recursive:true});for(const f of fs.readdirSync('/tmp/crdl'))fs.unlinkSync('/tmp/crdl/'+f);
const cdp=await p.createCDPSession();await cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/crdl',browserContextId:A.id});await p.click('[data-a=crpdf]');await w(6000);ok(fs.readdirSync('/tmp/crdl').some(f=>f.endsWith('.pdf')),'PDF exportado');

// ---------- guerreiro NPC: estilo de luta, maestria, CA ----------
await p.goto(U+'#npcs/criar');await w(3500);await p.type('#crw [data-f=name]','Sargento');await chip(p,'g','m');
await step(p,'raca');await p.click('#crw [data-cr=race][data-v=human]');await w(300);await chip(p,'rc.size','M');await chip(p,'rc.sk','perc');await chip(p,'rc.lang','Orc');await chip(p,'rc.lang','Giant');await pick(p,'rc.feat.id','tough');
await step(p,'classe');await p.click('#crw [data-cr=cls0][data-v=fighter]');await w(300);await chip(p,'cc.fighter.sk','hist');await chip(p,'cc.fighter.sk','inti');
await step(p,'antecedente');await p.click('#crw [data-cr=bg][data-v=soldier]');await w(300);
ok(/Você já tem/.test(await txt(p)),'perícia repetida (Intimidação) pede outra no lugar');await chip(p,'bc.rep','sobr');await chip(p,'bc.tools','Dice');await pick(p,'bc.asiP.A','FOR');await pick(p,'bc.asiP.B','CON');
await base(p,{FOR:16,DES:12,CON:14,INT:10,SAB:10,CAR:10});
await step(p,'evolucao');const sty=await p.$$eval('#crw [data-p="lc.0.style"]',e=>e.map(x=>x.dataset.v));ok(sty.includes('defense')&&sty.includes('archery'),'estilo de luta = talentos de estilo de luta');
await chip(p,'lc.0.style','defense');for(const x of['greatsword','longsword','javelin'])await chip(p,'lc.0.mastery',x);await pick(p,'lc.0.feat.id','alert');
await step(p,'equipamento');await chip(p,'cc.fighter.pack','A');await chip(p,'bc.pack','A');
const f=await p.evaluate(()=>{const d=CR.derive(CR.st().b);return{ac:d.ac,hp:d.hp,atk:d.atk.map(a=>a.n+':'+a.mastery).join(','),pend:CR.pending(CR.st().b)}});
ok(f.ac===17,'cota de malha 16 + Defense 1 = CA 17 ('+f.ac+')');ok(f.hp===10+2+2,'PV 10 + CON 2 + Tough 2 = '+f.hp);ok(/Greatsword:Graze/.test(f.atk)||/Espada grande:Raspão/.test(f.atk),'ataques mostram a maestria: '+f.atk);
ok(!Object.keys(f.pend).filter(k=>f.pend[k].length).length,'NPC sem pendências: '+JSON.stringify(f.pend));
await step(p,'resumo');await p.click('#crw [data-cr=save]');await w(3000);ok(/#npcs\/ver\//.test(await p.evaluate(()=>location.hash)),'NPC salvo');

// ---------- bruxo nível 2: invocações e Pact of the Tome ----------
await p.goto(U+'#personagens/criar');await w(3000);await p.evaluate(()=>{const b=CR.st().b;Object.assign(b,{name:'Kael',g:'n',race:'dwarf',rc:{lang:['Elvish','Orc']},levels:[{c:'warlock'},{c:'warlock'}],cc:{warlock:{sk:['arca','enga']}}});CR.redraw()});
await step(p,'evolucao');const inv=await p.$$eval('#crw [data-p="lc.0.invoc"]',e=>e.map(x=>x.dataset.v+(x.disabled?'-':'')));ok(inv.includes('pact-of-the-tome')&&!inv.some(x=>x.startsWith('health-funnel')),'invocações só do PHB: '+inv.join(','));
await chip(p,'lc.0.invoc','pact-of-the-tome');await step(p,'magias');ok(await p.evaluate(()=>CR.derive(CR.st().b).spells.some(g=>g.key==='warlock:1:tomec'&&g.n===3)),'Pact of the Tome dá 3 truques de qualquer lista');
const rit=await p.evaluate(()=>{const g=CR.derive(CR.st().b).spells.find(x=>x.key==='warlock:1:tomer');return Object.keys(CR.spells().o).filter(id=>CR.spellOk(CR.st().b,g,id)).sort().join(',')});ok(rit==='comprehend-languages,find-familiar','rituais de 1º círculo de qualquer lista: '+rit);
await step(p,'resumo');ok(/Anãe/.test(await p.$eval('#crw .cw-sum',e=>e.innerText)),'gênero Outro: Anãe');
await p.click('#crw [data-cr=cancel]');await w(800);

// ---------- multiclasse e marca do dragão ----------
const mc=await p.evaluate(()=>{const b={v:2,g:'m',base:{FOR:10,DES:12,CON:14,INT:12,SAB:12,CAR:12},levels:[{c:'wizard'},{c:'cleric'}],bg:'house-cannith-heir',bc:{feat:{id:'mark-of-making'}},rc:{},cc:{},lc:{}};const t=CR.timeline(b)[1];const a=CR.mcBlock(b,t);b.base.INT=13;b.base.SAB=13;b.base.FOR=8;b.base.CAR=12;const c2=CR.mcBlock(b,t);return[a,c2,CR.featBlock(b,'mark-of-making',0,'rc.feat')]});
ok(/pede/.test(mc[0])&&mc[1]==='','multiclasse pede 13 nos atributos ('+mc[0]+')');ok(/marca do dragão/.test(mc[2]),'só um talento de marca do dragão');

// ---------- ficha antiga (2014) ----------
await p.evaluate(async()=>{const uid=firebase.auth().currentUser.uid;const r=firebase.firestore().doc('hub_chars/'+uid);const d=(await r.get()).data();d.list.push({id:'old1',name:'Velho',race:'Elfo',cls:'Mago',level:1,hpMax:8,ca:12,b:{v:1,race:84,levels:[{c:'wizard'}],det:{story:'Antiga história'}}});await r.set(d)});
const uid=await p.evaluate(()=>firebase.auth().currentUser.uid);await p.goto(U+'#personagens/ver/'+uid+'~old1');await w(2500);t=await txt(p);
ok(/Refazer nas regras de 2024/.test(t)&&!/Exportar PDF/.test(t),'ficha antiga mostra os dados e oferece refazer em 2024');
await p.goto(U+'#personagens/criar/'+uid+'~old1');await w(2500);ok(/regras de 2014/.test(await txt(p)),'editar a ficha antiga explica a mudança');
await p.click('#crw [data-cr=redo]');await w(1500);ok(await p.evaluate(()=>CR.st().b.v===2&&CR.st().b.name==='Velho'&&CR.st().b.det.story==='Antiga história'),'refazer guarda nome e história');
await p.click('#crw [data-cr=cancel]');await w(800);

// ---------- inglês: nomes das regras em inglês ----------
const E=await br.createBrowserContext();const pe=await E.newPage();await pe.setViewport({width:1440,height:900});pe.on('pageerror',e=>errs.push('EN: '+e.message));
await pe.goto(U);await w(2000);await pe.evaluate(()=>localStorage.setItem('rpg.lang','en'));await pe.goto(U);await w(1500);await signup(pe,'Ana','ana@c24.com');await pe.click('#join');await w(1500);
await p.goto(U+'#jogadores');await w(2000);await p.evaluate(()=>{const b=[...document.querySelectorAll('#main button')].find(x=>/Aprovar/.test(x.textContent));if(b)b.click()});await w(2500);
await pe.goto(U+'#personagens/criar');await w(4500);await pe.evaluate(()=>{Object.assign(CR.st().b,{g:'f',race:'elf',sub:'high',levels:[{c:'wizard'}],bg:'acolyte',bc:{feat:{id:'magic-initiate',list:'Cleric'}}});CR.redraw()});await w(800);
const left=[];for(const s of['inicio','raca','classe','antecedente','atributos','evolucao','magias','equipamento','detalhes','resumo']){const el=await pe.$(`#crw [data-cr=step][data-v=${s}]`);if(!el)continue;await el.click();await w(500);
 left.push(...await pe.$$eval('#crw',r=>{const out=[];const wk=document.createTreeWalker(r[0],NodeFilter.SHOW_TEXT);let n;while((n=wk.nextNode())){const v=n.nodeValue.trim();if(v&&/[ãõçáéíóúâêô]|\b(escolha|você|nível|não|com|sem|para|dos?|das?|em|até|de)\b/i.test(v)&&!n.parentElement.closest('.rgmd,[data-noi18n]'))out.push(v)}return out}))}
const uniq=[...new Set(left)];fs.writeFileSync('/tmp/cr-en-left.json',JSON.stringify(uniq,null,1));
ok(uniq.length===0,'tela em inglês sem texto em português ('+uniq.length+' trechos; lista em /tmp/cr-en-left.json)');
const en=await pe.evaluate(()=>{const d=CR.derive(CR.st().b);return[d.raceN,d.clsTxt,d.bgN].join(' · ')});ok(en==='High Elf · Wizard · Acolyte','nomes em inglês: '+en);

console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await br.close();process.exit(fails?1:0);
