import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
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
let names=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(names.join()==='Ugluk,Orc saqueador 1,Orc saqueador 2,Orc saqueador 3,Orc saqueador 4','inimigos trazidos: '+names);
t=await txt();ok(t.includes('chefe do bando')&&t.includes('15 / 15 PV'),'observação e PV da ficha do NPC');
await p.click('[data-a=cbpcs]');await w(800);t=await txt();ok(/Adicionar personagens/.test(t)&&t.includes('Zaya'),'página de adicionar personagens');
const checked=await p.$$eval('input[name=cbpc]:checked',e=>e.length);ok(checked>=5,'personagens da campanha já marcados: '+checked);
await p.evaluate(()=>{for(const c of document.querySelectorAll('input[name=cbpc]'))c.checked=/Zaya|Kofi/.test(c.parentElement.textContent)});
await p.click('[data-a=cbpcsgo]');await w(1200);names=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(names.length===7&&names.includes('Zaya'),'personagens no combate: '+names.length);
await p.click('[data-a=cbone]');await w(700);await p.select('#cbof [name=k]','ally');await p.type('#cbof [name=n]','Guarda da vila');await p.type('#cbof [name=hp]','11');await p.click('[data-a=cbonego]');await w(1000);
t=await txt();ok(t.includes('Guarda da vila')&&t.includes('Aliado'),'combatente avulso aliado');
ok(!(await p.$('[data-a=cbinit]')),'sem botão de rolar iniciativa');ok(!(await txt()).includes('Registro do combate')&&!/registro do combate/i.test(await txt()),'sem registro do combate');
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
await p.click(`[data-a=cbatk][data-x="${ug}"]`);await w(600);t=await p.$eval('#toast',e=>e.textContent);ok(/Ugluk: ataque → \d+/.test(t),'rolagem de ataque mostrada');
// arrastar e soltar: move o último para o 2º lugar
let before=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));
const hs=await p.$$('.cbdrag');const last=await hs[hs.length-1].boundingBox();const r1=await (await p.$$('.cbrow'))[1].boundingBox();
await p.mouse.move(last.x+last.width/2,last.y+last.height/2);await p.mouse.down();for(let k=1;k<=12;k++){await p.mouse.move(last.x+last.width/2,last.y+(r1.y+8-last.y)*k/12);await w(30)}await p.mouse.up();await w(1200);
let after=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(after[1]===before[before.length-1]&&after[0]===before[0],'arrastar muda a ordem: '+after.join(','));
const saved=await p.evaluate(async()=>(await firebase.firestore().doc('hub_gm/ponte').get()).data().fight.list.map(x=>x.n));ok(saved[1]===after[1],'ordem salva');
await p.focus('.cbrow:nth-child(2) .cbdrag');await p.keyboard.press('ArrowUp');await w(1200);after=await p.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(after[0]===before[before.length-1],'setas do teclado mudam a ordem');
names=after;
// jogador
await pl.reload();await w(3500);await pl.goto(U+'#combates');await w(1200);t=await txt(pl);
const pn=await pl.$$eval('.cbrow .cbn b',e=>e.map(x=>x.textContent));ok(pn.join()===names.join(),'jogador vê a mesma ordem');ok(t.includes('Saqueadores na ponte')&&t.includes('Ugluk')&&t.includes('Ferido')&&!t.includes('10 / 15'),'jogador vê o inimigo em faixa, sem PV exato');
ok(t.includes('20 / 24 PV'),'jogador vê o PV do próprio personagem');ok(t.includes('Envenenado'),'jogador vê as condições');
ok(!t.includes('Machado')&&!(await pl.$('[data-a=cbdmg]')),'jogador não vê ficha nem controles');
await pl.screenshot({path:'v11-jogador.png',fullPage:true});
// turnos
const n=names.length;for(let i=0;i<n;i++){await p.click('[data-a=cbnext]');await w(500)}
t=await txt();ok(/Rodada\s*2/i.test(t)&&t.includes('Envenenado · 1 rodada'),'nova rodada e condição diminui');
for(let i=0;i<n;i++){await p.click('[data-a=cbnext]');await w(400)}
t=await txt();ok(/Rodada\s*3/i.test(t)&&!t.includes('Envenenado ·'),'condição termina');
await p.click('[data-a=cbprev]');await w(600);t=await txt();ok(/Rodada\s*2/i.test(t),'voltar turno');
ok(new RegExp('Turnos\\s*'+(2*n),'i').test(t),'contador de turnos ('+(2*n)+')');
await w(1000);t=await txt(pl);ok(/Rodada\s*2/i.test(t),'jogador acompanha a rodada em tempo real: '+t.slice(0,120));
await p.click(`[data-a=cbsel][data-x="${ug}"]`);await w(500);await p.screenshot({path:'v11-combate.png',fullPage:true});
// resetar
await p.click('[data-a=cbreset]');await w(300);await p.click('[data-a=cbreset]');await w(1200);t=await txt();
ok(/Rodada 1/i.test(t)&&!t.includes('10 / 15')&&!t.includes('Envenenado ·'),'resetar: rodada 1, PV cheio, sem condições');
ok((await p.$$eval('.cbrow',e=>e.length))===names.length,'resetar mantém os combatentes');
// encerrar
await p.click('[data-a=cbend]');await w(300);await p.click('[data-a=cbend]');await w(1200);t=await txt();ok(/combate encerrado/i.test(t),'combate encerrado');
const st=await p.evaluate(async()=>(await firebase.firestore().doc('hub_gm/ponte').get()).data().status);ok(st==='Concluída','encontro concluído');
await w(1000);t=await txt(pl);ok(t.includes('Nenhum combate em andamento'),'jogador vê que não há combate');
await p.goto(U+'#combates');await w(900);t=await txt();ok(/encerrados[\s\S]*Saqueadores na ponte/i.test(t),'combate na lista de encerrados');
await p.goto(U+'#encontros/ponte');await w(900);ok(!!(await p.$('[data-h="#combates/ponte"]')),'encontro tem link para o combate');
await p.screenshot({path:'v11-lista.png'});
await p.goto(U+'#combates/ponte');await w(900);await p.click('[data-a=cbdel]');await w(300);await p.click('[data-a=cbdel]');await w(1200);
ok(await p.evaluate(()=>location.hash)==='#combates','excluir volta para a lista');const ex=await p.evaluate(async()=>(await firebase.firestore().doc('hub_gm/ponte').get()).data());ok(ex&&!ex.fight&&ex.name==='Saqueadores na ponte','excluir apaga só o combate, o encontro fica');
t=await txt();ok(/prontos[\s\S]*Saqueadores na ponte/i.test(t)||!t.includes('Encerrados'),'encontro sai dos encerrados');
await p.setViewport({width:420,height:900});await p.goto(U+'#combates/ponte');await w(900);await p.screenshot({path:'v11-mob.png',fullPage:true});
console.log('ERROS',errs.join(' | ')||'nenhum');console.log('FALHAS',fails);await b.close();
