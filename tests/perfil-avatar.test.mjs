import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const w=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
const pa=await page(B,'Ana');await signup(pa,'Ana','ana@teste.com');await pa.click('#join');await w(1200);const ana=await pa.evaluate(()=>firebase.auth().currentUser.uid);
await p.evaluate(async a=>{await firebase.firestore().doc('hub_access/'+a).set({role:'player'})},ana);await w(2500);await pa.reload();await w(3500);
// jogador: perfil
await pa.click('#me');await w(800);ok(!(await pa.$('#nmIn')),'jogador não tem campo de nome');ok(/Só o mestre pode mudar/.test(await pa.evaluate(()=>document.querySelector('#main').innerText)),'aviso de nome travado');
const deny=await pa.evaluate(async a=>{try{await firebase.firestore().doc('hub_names/'+a).set({name:'Outro'});return 'gravou'}catch(e){return e.code}},ana);ok(deny==='permission-denied','regra bloqueia jogador mudar o nome: '+deny);
const inp=await pa.$('#avIn');await inp.uploadFile('/tmp/rt/av.png');await pa.click('[data-a=saveav]');await w(3000);
ok(await pa.$('#me .tok.av img[src]'),'jogador salvou avatar (aparece no topo)');
// mestre muda nome e avatar
await p.goto(U+'#jogadores/'+ana);await w(1500);ok(await p.$('#main .tok.av img'),'mestre vê avatar do jogador');
await p.click('#pnmIn',{clickCount:3});await p.type('#pnmIn','Ana Clara');await p.click('[data-a=pname]');await w(1500);
await pa.reload();await w(3500);ok(/Ana Clara/.test(await pa.evaluate(()=>document.querySelector('#me').innerText)),'nome mudado pelo mestre chega ao jogador');
ok(await pa.$('#me .tok.av img[src]'),'avatar continua depois da troca de nome');
await p.click('[data-a=delav]');await w(1500);await pa.reload();await w(3500);ok(!(await pa.$('#me .tok.av')),'mestre removeu o avatar');
await pa.screenshot({path:'perf-jog.png'});console.log('erros',errs);await b.close();
