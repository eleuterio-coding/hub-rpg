import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';
const errs=[];
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1200,height:850});p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(name+' console: '+m.text())});await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.append(st)})});await p.goto(U);return p}
const w=ms=>new Promise(r=>setTimeout(r,ms));
const click=async(p,sel)=>{await p.waitForSelector(sel,{visible:true,timeout:8000});await p.click(sel)};
async function signup(p,name,email){await click(p,'[data-au=signup]');await p.type('input[name=name]',name);await p.type('input[name=email]',email);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const gm=await page(A,'GM');await w(1500);await signup(gm,'Rafael','mestre@teste.com');
await click(gm,'#claim');await w(2500);
await click(gm,'[data-a=new][data-t=campaign]');await gm.type('input[name=name]','A Coroa Partida');await gm.type('textarea[name=summary]','Um reino dividido após a morte do rei.');await gm.type('textarea[name=secret]','O rei não morreu.');await gm.click('[data-a=saveit]');await w(1500);
await gm.goto(U+'#campanhas');await w(1500);await click(gm,'[data-a=rev]');await w(1000);
const pl=await page(B,'Jogador');await w(1500);await signup(pl,'Ana','ana@teste.com');
await click(pl,'#join');await w(2000);
const plText1=await pl.evaluate(()=>document.body.innerText);
await gm.goto(U+'#jogadores');await w(2500);
await click(gm,'[data-a=approve]');await w(3000);
await gm.goto(U+'#aventuras');await w(1500);await click(gm,'[data-a=new][data-t=adventure]');await gm.type('input[name=name]','Aventura 1 · O Cerco');await gm.select('select[name=status]','Em andamento');await gm.$eval('input[name=rv][value=all]',e=>{e.scrollIntoView({block:'center'});e.click()});await (await gm.$('#imgIn')).uploadFile('/tmp/rt/b.png');await gm.click('[data-a=saveit]');await w(3000);
await gm.goto(U+'#sessoes');await w(1500);await click(gm,'[data-a=new][data-t=session]');await gm.type('input[name=name]','Sessão 1 · Nos Portões');await gm.select('select[name=status]','Em andamento');await gm.$eval('input[name=rv][value=all]',e=>{e.scrollIntoView({block:'center'});e.click()});await gm.click('[data-a=saveit]');await w(2000);
// NPC secreto + NPC liberado
await gm.goto(U+'#npcs');await w(2000);
await click(gm,'[data-a=new][data-t=npc]');await gm.type('input[name=name]','Mordrek');await gm.type('textarea[name=secret]','É o assassino');await (await gm.$('#imgIn')).uploadFile('/tmp/rt/a.png');await gm.click('[data-a=saveit]');await w(3000);
await click(gm,'[data-a=new][data-t=npc]');await gm.type('input[name=name]','Brina, a taverneira');await gm.type('textarea[name=summary]','Sabe de tudo que acontece na cidade.');await gm.type('textarea[name=secret]','Espiã da rainha');await (await gm.$('#imgIn')).uploadFile('/tmp/rt/b.png');
await gm.click('input[name=rv][value=some]');await gm.click('input[name=rvp]');await gm.click('[data-a=saveit]');await w(3500);
// combate
await gm.goto(U+'#encontros');await w(1500);
await click(gm,'[data-a=new][data-t=encounter]');await gm.type('input[name=name]','Emboscada na estrada');await gm.select('select[name=session]',await gm.$eval('select[name=session] option:nth-child(2)',o=>o.value));await gm.click('[data-a=saveit]');await w(3000);
await click(gm,'[data-a=openenc]');await w(800);
await gm.select('#addN',await gm.$eval('#addN option:nth-child(2)',o=>o.value));await gm.click('[data-a=addnpc]');await w(800);
await click(gm,'[data-a=rollall]');await w(800);await click(gm,'[data-a=start]');await w(2500);
await pl.goto(U+'#visao');await w(3000);
// jogador cria ficha e rola
await pl.goto(U+'#personagens');await w(2000);await click(pl,'[data-a=newc]');await pl.type('input[name=name]','Kael');await pl.type('input[name=concept]','Elfo ranger');await (await pl.$('#imgIn')).uploadFile('/tmp/rt/c.png');await pl.click('[data-a=savec]');await w(3500);
await click(pl,'.pc');await w(800);await click(pl,'.at[data-k=DES]');await w(800);await pl.keyboard.press('Escape');await w(1500);
await pl.goto(U+'#npcs');await w(2500);
const plNpc=await pl.evaluate(()=>document.querySelector('main').innerText);
const plImgs=await pl.evaluate(()=>[...document.querySelectorAll('main img')].map(i=>(i.alt||'?')+':'+(i.src?'carregou '+Math.round(i.src.length/1024)+'KB':'sem src')));
const plHidden=await pl.evaluate(async()=>{const s=await firebase.firestore().collection('hub_img').where('allow','==','none').get().then(()=>'LEU!').catch(e=>e.code);return s});
const plSnap=await pl.evaluate(async()=>{try{await firebase.firestore().collection('hub_gm').get();return 'LEU hub_gm!'}catch(e){return e.code}});
await pl.screenshot({path:'/tmp/rt/player-npcs.png'});
await pl.goto(U+'#visao');await w(2500);await pl.screenshot({path:'/tmp/rt/player.png'});
for(const t of ['visao','campanhas','aventuras','sessoes','personagens','npcs','biblioteca','jogadores']){await gm.goto(U+'#'+t);await w(1500);await gm.screenshot({path:'/tmp/rt/gm-'+t+'.png'})}
await gm.goto(U+'#encontros');await w(1500);await click(gm,'[data-a=openenc]');await w(1000);await gm.screenshot({path:'/tmp/rt/gm-enc.png',fullPage:true});
console.log('PENDENTE VIU:',plText1.includes('Aguardando')?'aguardando aprovação':plText1.slice(0,200));
console.log('NPCs DO JOGADOR:',plNpc.replace(/\n+/g,' | '));
console.log('JOGADOR LENDO hub_gm DIRETO:',plSnap);
console.log('IMAGENS NA TELA DO JOGADOR (NPCs):',plImgs.join(', '));console.log('JOGADOR LENDO IMAGENS OCULTAS:',plHidden);
console.log('ERROS:',errs.join('\n')||'nenhum');
await b.close();
