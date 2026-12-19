import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const w=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900,deviceScaleFactor:2});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael Eleutério','mestre@teste.com');await p.click('#claim');await w(2500);
const hs=await p.$$eval('.tbr>*:not([hidden])',e=>e.map(x=>{const r=x.getBoundingClientRect();return Math.round(r.height)+'@'+Math.round(r.top+r.height/2)}));ok(new Set(hs).size===1,'mesma altura e alinhados: '+hs);
await p.screenshot({path:'top-gm.png',clip:{x:700,y:0,width:740,height:70}});
await p.click('#usel [data-pv=j]');await w(500);ok(await p.$eval('#usel [data-pv=j]',e=>e.classList.contains('on')),'alterna para ver como jogador');await p.screenshot({path:'top-gm-j.png',clip:{x:700,y:0,width:740,height:70}});await p.click('#usel [data-pv=m]');await w(400);
await p.click('#me');await w(600);const t=await p.$eval('#main',e=>e.innerText);ok(/Meu perfil[\s\S]*Sair da conta/.test(t)&&!(await p.$('.menu')),'perfil abre como página');await p.screenshot({path:'top-perfil.png'});
const pl=await page(B,'Ana');await signup(pl,'Ana','ana@teste.com');await pl.click('#join');await w(1500);const plid=await pl.evaluate(()=>firebase.auth().currentUser.uid);await p.evaluate(id=>firebase.firestore().doc('hub_access/'+id).set({role:'player'}),plid);await w(3000);
const hs2=await pl.$$eval('.tbr>*:not([hidden])',e=>e.map(x=>Math.round(x.getBoundingClientRect().height)));ok(new Set(hs2).size===1,'jogador alinhado: '+hs2);await pl.screenshot({path:'top-pl.png',clip:{x:700,y:0,width:740,height:70}});
await p.setViewport({width:420,height:800,deviceScaleFactor:2});await p.goto(U+'#campanhas');await w(1200);await p.screenshot({path:'top-mob.png',clip:{x:0,y:0,width:420,height:420}});
console.log('ERROS',errs.join('|')||'nenhum','FALHAS',fails);await b.close();
