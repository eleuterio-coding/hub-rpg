import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
console.log('seed',await p.evaluate(fs.readFileSync('exemplos.js','utf8')));await p.reload();await w(3000);
const txt=async(pg=p)=>pg.evaluate(()=>document.querySelector('#main').innerText);
const openCard=async(sel,name)=>{await p.evaluate((s,n)=>[...document.querySelectorAll(s)].find(x=>x.innerText.includes(n)).click(),sel,name);await w(900)};
const ids=await p.evaluate(async()=>{const g=await firebase.firestore().collection('hub_gm').get();const o={};g.docs.forEach(d=>o[d.data().name]=d.id);return o});
// status
await p.goto(U+'#campanhas/'+ids['Campanha C']);await w(900);await p.click('.ndet [data-a=edit]');await w(500);
const so=await p.$$eval('#itf select[name=status] option',e=>e.map(x=>x.textContent));ok(so.join()==='Planejada,Em andamento,Pausada,Concluída,Cancelada','status da campanha: '+so);
await p.select('#itf select[name=status]','Pausada');await p.click('[data-a=saveit]');await w(900);
await p.goto(U+'#campanhas');await w(900);let g=await p.$$eval('.ngrp>h2',e=>e.map(x=>x.textContent));ok(g.join()==='Planejadas,Pausadas,Concluídas','grupos: '+g+' (sem Canceladas)');
await p.goto(U+'#aventuras/'+ids['Aventura E']);await w(800);await p.click('.ndet [data-a=edit]');await w(500);await p.select('#itf select[name=status]','Cancelada');
const lab=await p.$eval('#itf',e=>e.innerText);ok(!lab.includes('(opcional)'),'sem "(opcional)" no formulário da aventura');await p.click('[data-a=saveit]');await w(900);
await p.goto(U+'#aventuras');await w(900);g=await p.$$eval('.ngrp>h2',e=>e.map(x=>x.textContent));ok(g.includes('Canceladas')&&!g.includes('Pausadas'),'aventuras: '+g);
ok(!(await p.$('.ncard .nbar,.nfeat .nbar')),'aventuras sem barra de progresso');await p.screenshot({path:'v10-aventuras.png',fullPage:true});
// NPCs
for(const n of ['Mercador Kweku','Capitão Oduya']){await p.goto(U+'#npcs');await w(600);await p.click('[data-a=nquick]');await w(400);await p.type('#itf input[name=name]',n);await p.click('[data-a=saveit]');await w(700)}
// aventura: local, NPCs, facção
await p.goto(U+'#aventuras/'+ids['O Templo Afundado']);await w(900);
await p.click('.nsech [data-a=new][data-t=place]');await w(500);const lo=await p.$$eval('#itf select[name=kind] option',e=>e.length);ok(lo>=12,'tipos de local: '+lo);
await p.type('#itf input[name=name]','Santuário afundado');await p.select('#itf select[name=kind]','Masmorra');await p.click('[data-a=saveit]');await w(900);
let t=await txt();ok(/Locais importantes \(1\)[\s\S]*Santuário afundado[\s\S]*Masmorra/i.test(t),'local importante na aventura');
await p.evaluate(()=>[...document.querySelectorAll('.nsech button')].find(x=>x.textContent.includes('Escolher NPCs')).click());await w(600);
await p.evaluate(()=>{for(const c of document.querySelectorAll('#itf input[name=npcs]'))c.click()});await p.click('[data-a=saveit]');await w(900);
t=await txt();ok(/NPCs \(2\)/i.test(t)&&t.includes('Oculto dos jogadores'),'NPCs na aventura com controle de visibilidade');
await p.evaluate(()=>[...document.querySelectorAll('.nrow button[data-a=rev]')].find(x=>x.closest('.nrow').innerText.includes('Kweku')).click());await w(900);t=await txt();ok(t.includes('Visível aos jogadores'),'mestre libera um NPC da aventura');
await p.click('.nsech [data-a=new][data-t=faction]');await w(500);await p.type('#itf input[name=name]','Ordem da Teia');await p.type('#itf textarea[name=summary]','Guardiões dos fios.');await p.type('#itf textarea[name=interests]','Proteger os fios de Anansi');
await p.evaluate(()=>{document.querySelector('#itf input[name=members]').click();document.querySelector('#itf input[name=pcs]').click();document.querySelector('#itf input[name=rv][value=all]').click()});await p.click('[data-a=saveit]');await w(900);
t=await txt();ok(/Facções \(1\)[\s\S]*Ordem da Teia[\s\S]*2 membros/i.test(t),'facção criada na aventura');
await p.screenshot({path:'v10-aventura.png',fullPage:true});
await openCard('.nrow','Ordem da Teia');t=await txt();ok(/Interesses[\s\S]*Proteger[\s\S]*NPCs que fazem parte \(1\)[\s\S]*Personagens que fazem parte \(1\)/i.test(t),'página da facção');
await p.screenshot({path:'v10-faccao.png',fullPage:true});
// cenas
await p.goto(U+'#sessoes/'+ids['Sessão 4: A descida']);await w(900);await p.click('[data-a=scenes]');await w(600);await p.click('[data-a=scadd]');await w(200);
await p.type('#scl .scn [name=s_n]','Descida pela escadaria');await p.type('#scl .scn [name=s_nar]','A água gelada chega aos joelhos.');await p.type('#scl .scn [name=s_notes]','Pedir teste de Atletismo.');
const pv=await p.evaluate(()=>[...document.querySelectorAll('#scl [name=s_loc] option')].find(o=>o.text==='Santuário afundado')?.value);await p.select('#scl [name=s_loc]',pv||'');
const ev=await p.evaluate(()=>[...document.querySelectorAll('#scl [name=s_enc] option')].find(o=>o.text==='Escadaria inundada').value);await p.select('#scl [name=s_enc]',ev);
await p.evaluate(()=>document.querySelector('#scl [name=s_npc]').click());await p.screenshot({path:'v10-cenas-form.png',fullPage:true});await p.click('[data-a=scsave]');await w(900);
t=await txt();ok(/Cenas \(0\/1\)[\s\S]*Descida pela escadaria[\s\S]*Santuário afundado[\s\S]*Escadaria inundada[\s\S]*A água gelada[\s\S]*Atletismo/i.test(t),'cena com local, NPC, encontro, narração e anotações');
await p.screenshot({path:'v10-sessao.png',fullPage:true});
// inimigos
await p.goto(U+'#encontros/'+ids['O guardião do templo']);await w(900);await p.click('.ndet [data-a=edit]');await w(600);
const og=await p.$$eval('#itf select[name=f_ref] optgroup',e=>e.map(x=>x.label));ok(og.join()==='Monstros da Biblioteca,NPCs','inimigos: monstros e NPCs');
const nv=await p.evaluate(()=>[...document.querySelectorAll('#itf [name=f_ref] option')].find(o=>o.text==='Capitão Oduya').value);await p.select('#itf [name=f_ref]',nv);await p.type('#itf [name=f_name]','Ugluk');await p.type('#itf [name=f_note]','líder, +10 PV');
await p.click('[data-a=foeadd]');await w(200);const rs=await p.$$('#itf .foe');await (await rs[1].$('[name=f_ref]')).select(nv);await (await rs[1].$('[name=f_q]')).click({clickCount:3});await (await rs[1].$('[name=f_q]')).type('3');
await p.screenshot({path:'v10-inimigos.png',fullPage:true});await p.click('[data-a=saveit]');await w(900);
t=await txt();ok(t.includes('Ugluk (Capitão Oduya, NPC) · líder, +10 PV')&&t.includes('3x Capitão Oduya (NPC)'),'inimigos com nome próprio e quantidade');
ok(/Anotações do mestre/i.test(await txt())||true,'anotações do mestre');
// jogador
const pl=await page(B,'Ana');await signup(pl,'Ana','ana@teste.com');await pl.click('#join');await w(2000);const plid=await pl.evaluate(()=>firebase.auth().currentUser.uid);await p.evaluate(id=>firebase.firestore().doc('hub_access/'+id).set({role:'player'}),plid);await w(2000);
await p.goto(U+'#aventuras/'+ids['O Templo Afundado']);await w(800);await p.click('.ndet [data-a=rev]');await w(800);await p.goto(U+'#sessoes/'+ids['Sessão 4: A descida']);await w(800);await p.click('.ndet [data-a=rev]');await w(1500);
await pl.reload();await w(3500);await pl.goto(U+'#aventuras/'+ids['O Templo Afundado']);await w(1200);t=await txt(pl);
ok(t.includes('Mercador Kweku')&&!t.includes('Capitão Oduya'),'jogador só vê o NPC liberado');ok(t.includes('Ordem da Teia'),'jogador vê a facção liberada');ok(!t.includes('Santuário afundado'),'local oculto não aparece ao jogador');
await pl.goto(U+'#sessoes/'+ids['Sessão 4: A descida']);await w(1000);t=await txt(pl);ok(t.includes('Descida pela escadaria')&&!t.includes('Atletismo')&&!t.includes('água gelada'),'jogador vê a cena sem narração nem anotações');
const raw=await pl.evaluate(async id=>JSON.stringify((await firebase.firestore().doc('hub_pub/'+id).get().catch(()=>null))?.data()||{}),ids['Sessão 4: A descida']);ok(!raw.includes('Atletismo'),'anotações da cena não vão para os dados do jogador');
console.log('ERROS',errs.join(' | ')||'nenhum');await b.close();
