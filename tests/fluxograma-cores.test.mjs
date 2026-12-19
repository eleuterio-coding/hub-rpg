import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
const p=await b.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});
await p.goto(U);await w(2000);
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','mestre@teste.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500);
await p.click('#claim').catch(()=>{});await w(2500);
await p.evaluate(fs.readFileSync('exemplos.js','utf8'));await w(2500);await p.reload();await w(3000);
const txt=async()=>p.evaluate(()=>document.querySelector('#main').innerText);
// Início
await p.goto(U+'#visao');await w(1200);let t=await txt();ok(!(await p.$('#main .nbar, #main .nprog')),'Início sem barras de porcentagem');ok(!/Sessão em andamento/.test(t),'Início sem "Sessão em andamento"');
// fluxogramas
const ids=await p.evaluate(()=>{const g=window.__S?null:null;return null});
for(const [tab,sel] of [['campanhas','campaign'],['aventuras','adventure'],['sessoes','session'],['encontros','encounter']]){
 await p.goto(U+'#'+tab);await w(1200);
 const h=await p.evaluate(()=>{const e=[...document.querySelectorAll('#main [data-a=nopen],#main [data-a=det],#main a[href*="/"]')].map(x=>x.dataset.h||x.getAttribute('href')).filter(Boolean);return e[0]});
 await p.goto(U+h);await w(1200);t=await txt();ok(/Fluxograma/.test(t),tab+': seção Fluxograma em '+h);
 await p.screenshot({path:'flow-'+tab+'-simples.png',fullPage:true});
 await p.click('[data-a=flowv][data-v=mapa]');await w(700);ok(await p.$('.fmind')||/ainda não/.test(await txt()),tab+': mapa mental');await p.screenshot({path:'flow-'+tab+'-mapa.png',fullPage:true});
 const lk=await p.$('.fmind a.fnode.l1, .fmind a.fnode.l2');if(lk){const hh=await p.evaluate(e=>e.getAttribute('href'),lk);await p.click('.fmind a.fnode.l1, .fmind a.fnode.l2');await w(900);ok(p.url().includes(hh),tab+': nó abre a página '+hh)}
 await p.goto(U+h);await w(800);await p.click('[data-a=flowv][data-v=simples]');await w(400);
}
// cores
await p.goto(U+'#config');await w(1000);const n=await p.$$eval('[data-a=pref][data-k=accent]',e=>e.length);ok(n===12,'12 cores de destaque: '+n);
await p.click('[data-a=pref][data-k=accent][data-v=vermelho]');await w(800);const bg=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);ok(bg!=='rgb(8, 14, 21)','fundo muda com a cor: '+bg);await p.goto(U+'#campanhas');await w(1000);await p.screenshot({path:'cor-vermelho.png'});
await p.goto(U+'#config');await w(800);await p.click('[data-a=pref][data-k=accent][data-v=verde]');await w(600);await p.goto(U+'#visao');await w(1000);await p.screenshot({path:'cor-verde.png'});
await p.goto(U+'#config');await w(800);await p.click('[data-a=pref][data-k=accent][data-v=azul]');await w(600);const bg2=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);ok(bg2==='rgb(8, 14, 21)','azul volta ao fundo original: '+bg2);
// perfil
await p.click('#me');await w(800);t=await txt();ok(await p.$('#avIn')&&await p.$('#nmIn'),'mestre: perfil com nome e avatar');
console.log('erros',errs);await b.close();
