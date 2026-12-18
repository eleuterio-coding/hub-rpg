import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name){const p=await ctx.newPage();await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
console.log('seed',await p.evaluate(fs.readFileSync('exemplos.js','utf8')));
const pl=await page(B,'Ana');await signup(pl,'Ana','ana@teste.com');await pl.click('#join');await w(1500);const plid=await pl.evaluate(()=>firebase.auth().currentUser.uid);
const ids=await p.evaluate(async(plid)=>{const db=firebase.firestore();const g=await db.collection('hub_gm').get();const o={};g.docs.forEach(d=>o[d.data().name]=d.id);
 await db.doc('hub_access/'+plid).set({role:'player'});
 await db.doc('hub_gm/orc').set({type:'npc',name:'Orc saqueador',role:'Vilão',campaign:o['A Teia de Anansi'],stats:{hp:15,ca:13,init:1,FOR:16,DES:12,CON:16,atk:'Machado grande +5 (1d12+3)'},reveal:'none',upd:1});
 await db.doc('hub_gm/ponte').set({type:'encounter',name:'Saqueadores na ponte',etype:'Combate',status:'Planejada',session:o['Sessão 4: A descida'],campaign:o['A Teia de Anansi'],adventure:o['O Templo Afundado'],foes:[{ref:'npc:orc',q:1,name:'Ugluk',note:'chefe do bando, +10 PV'},{ref:'npc:orc',q:4,name:'',note:''}],showHp:false,reveal:'none',upd:1});
 await db.doc('hub_chars/'+plid).set({list:[{id:'zaya',name:'Zaya',campaign:o['A Teia de Anansi'],status:'Ativo',level:3,hp:24,hpMax:24,ca:15,initB:2,FOR:10,DES:16,CON:12,INT:10,SAB:12,CAR:14,upd:1}]});
 return o},plid);
await p.reload();await w(3000);
const txt=async(pg=p)=>pg.evaluate(()=>document.querySelector('#main').innerText.replace(/\s+/g,' '));
await p.goto(U+'#combates');await w(1000);let t=await txt();
ok(/Encontros de combate prontos[\s\S]*Saqueadores na ponte[\s\S]*5 inimigos/i.test(t),'lista de combates prontos');
await p.click('[data-a=cbopen][data-id=ponte]');await w(1200);
ok(await p.evaluate(()=>location.hash)==='#combates/ponte','abre a página do combate');
t=await txt();ok(/Combate em andamento[\s\S]*Rodada\s*1/i.test(t),'topo com rodada');
let crumb=await p.$eval('#crumb',e=>e.innerText);ok(crumb.includes('Combates')&&crumb.includes('Saqueadores'),'breadcrumb: '+crumb.replace(/\s+/g,' '));
await p.click('[data-a=cbfoes]');await w(1000);
let names=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(names.join()==='Orc saqueador 1,Orc saqueador 2,Orc saqueador 3,Orc saqueador 4,Ugluk','inimigos trazidos: '+names);
t=await txt();ok(t.includes('chefe do bando')&&t.includes('15 / 15 PV'),'observação e PV da ficha do NPC');
await p.click('[data-a=cbpcs]');await w(800);t=await txt();ok(/Adicionar personagens/.test(t)&&t.includes('Zaya'),'página de adicionar personagens');
const checked=await p.$$eval('input[name=cbpc]:checked',e=>e.length);ok(checked>=5,'personagens da campanha já marcados: '+checked);
await p.evaluate(()=>{for(const c of document.querySelectorAll('input[name=cbpc]'))c.checked=/Zaya|Kofi/.test(c.parentElement.textContent)});
await p.click('[data-a=cbpcsgo]');await w(1200);names=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(names.length===7&&names.includes('Zaya'),'personagens no combate: '+names.length);
await p.click('[data-a=cbone]');await w(700);await p.select('#cbof [name=k]','ally');await p.type('#cbof [name=n]','Guarda da vila');await p.type('#cbof [name=hp]','11');await p.click('[data-a=cbonego]');await w(1000);
t=await txt();ok(t.includes('Guarda da vila')&&t.includes('Aliado'),'combatente avulso aliado');
await p.click('[data-a=cbinit]');await w(1000);
const inits=await p.$$eval('.cbrow',rs=>rs.map(r=>+r.querySelector('[data-cbi]').value));ok(inits.every((v,i)=>i===0||inits[i-1]>=v),'ordem por iniciativa: '+inits);
// iniciativa de Zaya digitada
const zi=await p.evaluate(()=>[...document.querySelectorAll('.cbrow')].find(r=>r.innerText.includes('Zaya')).querySelector('[data-cbi]').getAttribute('data-cbi'));
await p.click(`[data-cbi="${zi}"]`,{clickCount:3});await p.type(`[data-cbi="${zi}"]`,'30');await p.keyboard.press('Tab');await w(1000);
names=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(names[0]==='Zaya','Zaya com 30 vai para o topo');
const cz=await p.$eval('.cbrow.cur .cbn b',e=>e.textContent);ok(cz==='Zaya','vez de Zaya destacada: '+cz);
// dano em Ugluk
const ug=await p.evaluate(()=>[...document.querySelectorAll('.cbrow')].find(r=>r.querySelector('.cbn b').textContent==='Ugluk').querySelector('[data-a=cbdmg]').dataset.x);
await p.type('#cd-'+ug,'5');await p.click(`[data-a=cbdmg][data-x="${ug}"]`);await w(1000);
t=await p.evaluate(id=>document.querySelector(`[data-a=cbdmg][data-x="${id}"]`).closest('.cbrow').innerText,ug);t=t.replace(/\s+/g,' ');ok(t.includes('10 / 15 PV')&&t.includes('Ferido'),'dano em Ugluk: '+t.replace(/\s+/g,' ').slice(0,80));
// dano em Zaya (PC) vai para a ficha
await p.type('#cd-'+zi,'4');await p.click(`[data-a=cbdmg][data-x="${zi}"]`);await w(1200);
const zhp=await p.evaluate(async id=>(await firebase.firestore().doc('hub_chars/'+id).get()).data().list[0].hp,plid);ok(zhp===20,'dano em personagem atualiza a ficha: '+zhp);
// selecionar e condição
await p.click(`[data-a=cbsel][data-x="${ug}"]`);await w(600);t=await p.$eval('.cbside',e=>e.innerText);ok(t.includes('Ugluk')&&t.includes('Machado grande')&&/FOR[\s\S]*16/.test(t),'painel do combatente com ficha e ataques');
await p.select('#cbCn','Envenenado');await p.type('#cbCr','2');await p.click(`[data-a=cbcadd][data-x="${ug}"]`);await w(900);
t=await txt();ok(t.includes('Envenenado · 2 rodadas'),'condição com duração');
await p.click(`[data-a=cbatk][data-x="${ug}"]`);await w(800);t=await p.$eval('.cblog',e=>e.innerText);ok(/Ugluk atacou: \d+/.test(t),'rolagem de ataque no registro');
// jogador
await pl.reload();await w(3500);await pl.goto(U+'#combates');await w(1200);t=await txt(pl);
ok(t.includes('Saqueadores na ponte')&&t.includes('Ugluk')&&t.includes('Ferido')&&!t.includes('10 / 15'),'jogador vê o inimigo em faixa, sem PV exato');
ok(t.includes('20 / 24 PV'),'jogador vê o PV do próprio personagem');ok(t.includes('Envenenado'),'jogador vê as condições');
ok(!t.includes('Machado')&&!(await pl.$('[data-a=cbdmg]')),'jogador não vê ficha nem controles');
await pl.screenshot({path:'v11-jogador.png',fullPage:true});
// turnos
const n=names.length;for(let i=0;i<n;i++){await p.click('[data-a=cbnext]');await w(500)}
t=await txt();ok(/Rodada\s*2/.test(t)&&t.includes('Envenenado · 1 rodada'),'nova rodada e condição diminui');
for(let i=0;i<n;i++){await p.click('[data-a=cbnext]');await w(400)}
t=await txt();ok(/Rodada\s*3/.test(t)&&!t.includes('Envenenado ·'),'condição termina');
await p.click('[data-a=cbprev]');await w(600);t=await txt();ok(/Rodada\s*2/.test(t),'voltar turno');
await w(1000);t=await txt(pl);ok(/Rodada\s*2/i.test(t),'jogador acompanha a rodada em tempo real: '+t.slice(0,120));
await p.click(`[data-a=cbsel][data-x="${ug}"]`);await w(500);await p.screenshot({path:'v11-combate.png',fullPage:true});
// encerrar
await p.click('[data-a=cbend]');await w(300);await p.click('[data-a=cbend]');await w(1200);t=await txt();ok(t.includes('Combate encerrado'),'combate encerrado');
const st=await p.evaluate(async()=>(await firebase.firestore().doc('hub_gm/ponte').get()).data().status);ok(st==='Concluída','encontro concluído');
await w(1000);t=await txt(pl);ok(t.includes('Nenhum combate em andamento'),'jogador vê que não há combate');
await p.goto(U+'#combates');await w(900);t=await txt();ok(/encerrados[\s\S]*Saqueadores na ponte/i.test(t),'combate na lista de encerrados');
await p.goto(U+'#encontros/ponte');await w(900);ok(!!(await p.$('[data-h="#combates/ponte"]')),'encontro tem link para o combate');
await p.screenshot({path:'v11-lista.png'});
await p.setViewport({width:420,height:900});await p.goto(U+'#combates/ponte');await w(900);await p.screenshot({path:'v11-mob.png',fullPage:true});
console.log('ERROS',errs.join(' | ')||'nenhum');console.log('FALHAS',fails);await b.close();
