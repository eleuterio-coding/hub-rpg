import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
console.log('seed',await p.evaluate(fs.readFileSync('exemplos.js','utf8')));
await p.evaluate(async()=>{const db=firebase.firestore();const q=await db.collection('hub_gm').where('name','==','Sessão 3: A chegada').get();await q.docs[0].ref.set({summary:'O grupo chegou ao templo, venceu a emboscada e negociou com os guardas.'},{merge:true})});
await p.goto(U+'#visao');await w(3000);
const txt=async(pg=p)=>pg.evaluate(()=>document.querySelector('#main').innerText);let t=await txt();
ok(/Próxima sessão[\s\S]*Sessão 4: A descida/i.test(t),'Início: próxima sessão');
ok(/Campanha em andamento[\s\S]*A Teia de Anansi[\s\S]*1 aventura concluída de 3/i.test(t),'Início: campanha com progresso');
ok(/Aventura atual[\s\S]*O Templo Afundado[\s\S]*3 sessões concluídas de 5/i.test(t)&&!/\d+%/.test(t),'Início: aventura atual sem barra de porcentagem');
ok(/Resumo da última sessão[\s\S]*Sessão 3: A chegada[\s\S]*venceu a emboscada/i.test(t),'Início: resumo da última sessão');
await p.type('#msgIn','Sábado tem sessão!');await p.click('[data-a=msg]');await w(800);t=await txt();ok(await p.$eval('#msgIn',e=>e.value)==='Sábado tem sessão!'&&(await p.$('[data-a=msgclr]')),'Início: recado publicado');
ok(!/ganchos|agenda|alterações recentes|atalhos/i.test(t),'Início sem os blocos retirados');
await p.screenshot({path:'v8-inicio.png',fullPage:true});
// Personagens lobby
await p.goto(U+'#personagens');await w(900);const cards=await p.$$eval('.lob b',e=>e.map(x=>x.textContent));ok(cards.join()==='Criar Personagem,Criar Personagem Rápido,Editar Personagens,Visualizar Personagens','cartões: '+cards);
await p.screenshot({path:'v8-personagens.png'});
await p.click('[data-a=cquick]');await w(500);await p.type('#chq input[name=name]','Brisa');await p.select('#chq select[name=campaign]','');const avC=await p.evaluate(()=>[...document.querySelectorAll('#chq select[name=adventure] option')].find(o=>o.text==='Aventura C').value);await p.select('#chq select[name=adventure]',avC);await p.click('[data-a=cqsave]');await w(1000);
ok(/#personagens\/ver\//.test(p.url())&&(await txt()).includes('Brisa'),'criar rápido abre a ficha');
await p.goto(U+'#personagens/ver');await w(900);const grps=await p.$$eval('.ngrp>h2',e=>e.map(x=>x.textContent.trim()));ok(grps[0].startsWith('Campanha: A Teia de Anansi')&&grps.some(g=>g.startsWith('Aventura: Aventura C')),'agrupado por campanha, depois aventura: '+grps.join(' | '));
await p.screenshot({path:'v8-ver.png',fullPage:true});
const cr=await p.evaluate(()=>document.querySelector('#crumb').innerText.replace(/\s+/g,' '));ok(cr.includes('Personagens')&&cr.includes('Visualizar Personagens'),'breadcrumb: '+cr);
await p.goto(U+'#personagens/editar');await w(900);ok((await p.$$('.nrow')).length===5,'mestre edita todos (5)');
await p.click('.nrow');await w(600);ok(await p.$('#chf'),'editar abre a ficha para edição');await p.click('[data-a=close]');
// NPCs
await p.goto(U+'#npcs');await w(800);const nc=await p.$$eval('.lob b',e=>e.map(x=>x.textContent));ok(nc.join()==='Criar NPC,Criar NPC Rápido,Editar NPCs,Visualizar NPCs','cartões NPC: '+nc);
await p.click('[data-a=nquick]');await w(500);const qf=await p.$$eval('#itf [name]',e=>[...new Set(e.map(x=>x.name))].filter(n=>!['rv','rvp','img','imgdel'].includes(n)));ok(qf.join()==='name,role,faction,campaign,adventure','NPC rápido só com o essencial: '+qf);
await p.type('#itf input[name=name]','Capitão Oduya');await p.click('[data-a=saveit]');await w(900);
await p.goto(U+'#npcs/ver');await w(900);t=await txt();ok(t.includes('Capitão Oduya'),'NPC aparece em Visualizar');await p.click('.nrow');await w(800);ok(/#npcs\/ver\//.test(p.url())&&(await txt()).includes('Capitão Oduya'),'página do NPC');
await p.screenshot({path:'v8-npc.png'});
// jogador
const pl=await page(B,'Ana');await signup(pl,'Ana','ana@teste.com');await pl.click('#join');await w(2000);
const plid=await pl.evaluate(()=>firebase.auth().currentUser.uid);await p.evaluate(id=>firebase.firestore().doc('hub_access/'+id).set({role:'player'}),plid);await w(2500);await pl.goto(U+'#visao');await pl.reload();await w(3500);
const navP=await pl.$$eval('#nav a',e=>e.map(x=>x.textContent.trim()));ok(!navP.includes('NPCs'),'jogador não vê o menu NPCs');
await pl.goto(U+'#npcs');await w(800);ok(!pl.url().includes('npcs')||!(await txt(pl)).includes('Criar NPC'),'jogador não abre NPCs pelo link');
t=await txt(pl);ok(t.includes('Sábado tem sessão!'),'jogador vê o recado no Início');
await pl.goto(U+'#personagens/ver');await w(900);t=await txt(pl);ok(!t.includes('Kofi')&&!t.includes('Brisa'),'jogador não vê personagens de campanha/aventura oculta');
// mestre libera a campanha
await p.goto(U+'#campanhas');await w(800);await p.evaluate(()=>[...document.querySelectorAll('.nfeat,.ncard')].find(x=>x.innerText.includes('A Teia de Anansi')).click());await w(800);await p.click('.ndet [data-a=rev]');await w(2500);
await pl.goto(U+'#personagens/ver');await w(1500);t=await txt(pl);ok(t.includes('Kofi')&&!t.includes('Brisa'),'jogador vê personagens da campanha liberada');
await pl.goto(U+'#personagens');await w(600);await pl.click('[data-a=cquick]');await w(500);await pl.type('#chq input[name=name]','Lia');await pl.click('[data-a=cqsave]');await w(1200);
await pl.goto(U+'#personagens/editar');await w(900);const ed=await pl.$$eval('.nrow h3',e=>e.map(x=>x.textContent));ok(ed.join()==='Lia','jogador edita só os seus: '+ed);
await pl.goto(U+'#personagens/ver');await w(900);t=await txt(pl);ok(t.includes('Lia')&&t.includes('Kofi'),'jogador vê os seus e os liberados');
await pl.screenshot({path:'v8-jogador.png',fullPage:true});
console.log('ERROS',errs.join(' | ')||'nenhum');await b.close();
