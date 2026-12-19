import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const w=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext(),A2=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
console.log('seed',await p.evaluate(fs.readFileSync('exemplos.js','utf8')));await p.reload();await w(3000);
await p.goto(U+'#config');await w(1000);let t=await p.$eval('#main',e=>e.innerText.replace(/\s+/g,' '));
ok(/Tamanho da fonte[\s\S]*Pequeno[\s\S]*Médio[\s\S]*Grande[\s\S]*Layout[\s\S]*Confortável[\s\S]*Compacto[\s\S]*Menu lateral[\s\S]*Completo[\s\S]*Só ícones[\s\S]*Cor de destaque[\s\S]*Azul[\s\S]*Âmbar/i.test(t),'página com os 4 ajustes');
await p.screenshot({path:'cfg-padrao.png',fullPage:true});
const fsz=async()=>p.evaluate(()=>getComputedStyle(document.querySelector('main')).zoom);
await p.click('[data-a=pref][data-k=font][data-v=g]');await w(500);ok(+(await fsz())>1.1,'fonte grande: zoom '+await fsz());
await p.click('[data-a=pref][data-k=font][data-v=p]');await w(500);ok(+(await fsz())<1,'fonte pequena');
await p.click('[data-a=pref][data-k=dens][data-v=cmp]');await w(500);ok(await p.evaluate(()=>document.body.classList.contains('cmp')),'layout compacto');
await p.click('[data-a=pref][data-k=menu][data-v=mini]');await w(500);const aw=await p.$eval('aside',e=>e.getBoundingClientRect().width);ok(aw<100,'menu só ícones: '+aw);
const vis=await p.$$eval('#nav a span',e=>e.filter(x=>x.offsetParent).length);ok(vis===0,'nomes do menu escondidos');
await p.click('[data-a=pref][data-k=accent][data-v=roxo]');await w(800);const bl=await p.evaluate(()=>getComputedStyle(document.querySelector('.cfo.on')).borderColor);ok(bl.includes('124, 92, 255'),'cor de destaque roxa: '+bl);
await p.goto(U+'#campanhas');await w(1000);await p.screenshot({path:'cfg-roxo.png'});
const saved=await p.evaluate(async()=>(await firebase.firestore().doc('hub_prefs/'+firebase.auth().currentUser.uid).get()).data());ok(JSON.stringify(saved)===JSON.stringify({font:'p',dens:'cmp',menu:'mini',accent:'roxo'}),'salvo por pessoa: '+JSON.stringify(saved));
// outro aparelho do mestre
const p2=await page(A2,'GM2');await p2.type('input[name=email]','mestre@teste.com');await p2.type('input[name=pass]','segredo123');await p2.click('#auth button[type=submit]');await w(4000);
ok(await p2.evaluate(()=>document.body.classList.contains('mini')&&document.body.classList.contains('cmp')),'ajustes seguem a pessoa em outro aparelho');
// jogador não é afetado e acessa a página
const pl=await page(B,'Ana');await signup(pl,'Ana','ana@teste.com');await pl.click('#join');await w(1200);const ana=await pl.evaluate(()=>firebase.auth().currentUser.uid);await p.evaluate(id=>firebase.firestore().doc('hub_access/'+id).set({role:'player'}),ana);await w(3000);
ok(await pl.evaluate(()=>!document.body.classList.contains('mini')),'jogador com o padrão');
await pl.goto(U+'#config');await w(1000);t=await pl.$eval('#main',e=>e.innerText);ok(/tamanho da fonte/i.test(t),'jogador acessa Configurações: '+(await pl.evaluate(()=>location.hash))+' '+t.slice(0,120));
const deny=await pl.evaluate(async uid=>{try{await firebase.firestore().doc('hub_prefs/'+uid).get();return 'leu'}catch(e){return e.code}},await p.evaluate(()=>firebase.auth().currentUser.uid));ok(deny==='permission-denied','jogador não lê ajustes do mestre');
await pl.click('[data-a=pref][data-k=font][data-v=g]');await w(1000);const pv=await pl.evaluate(async()=>(await firebase.firestore().doc('hub_prefs/'+firebase.auth().currentUser.uid).get()).data());ok(pv&&pv.font==='g','jogador salva o próprio ajuste');
await p.click('[data-a=pref][data-k=font][data-v=m]').catch(()=>{});await p.goto(U+'#config');await w(800);await p.click('[data-a=prefreset]');await w(800);ok(await p.evaluate(()=>!document.body.classList.contains('mini')&&!document.body.classList.contains('cmp')),'voltar ao padrão');
await p.setViewport({width:420,height:900});await w(500);await p.screenshot({path:'cfg-mob.png',fullPage:true});
console.log('ERROS',errs.join('|')||'nenhum');console.log('FALHAS',fails);await b.close();
