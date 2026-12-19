import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const w=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
// jogador entra com Google (emulador)
const pl=await page(B,'Bia');ok(!!(await pl.$('#gsign')),'botão Entrar com Google na tela de login');await pl.screenshot({path:'goo-login.png'});
const called=await pl.evaluate(async()=>{const A=firebase.auth();let c=0;const o=A.signInWithPopup.bind(A);A.signInWithPopup=async()=>{c++;throw {code:'auth/popup-closed-by-user'}};document.querySelector('#gsign').click();await new Promise(r=>setTimeout(r,300));A.signInWithPopup=o;return c});ok(called===1,'botão chama o login do Google');
await pl.evaluate(async()=>{await firebase.auth().signInWithCredential(firebase.auth.GoogleAuthProvider.credential(JSON.stringify({sub:'bia123',email:'bia@gmail.com',email_verified:true,name:'Bia Google'})))});await w(4000);
const t=await pl.$eval('#main',e=>e.innerText);ok(/Bem-vindo, Bia Google/.test(t),'entrou com Google: '+t.slice(0,80));
await pl.click('#join');await w(1500);
// mestre vê o pedido e o QR
await p.goto(U+'#jogadores');await w(1500);let tx=await p.$eval('#main',e=>e.innerText.replace(/\s+/g,' '));
ok(/Pedidos para entrar \(1\)[\s\S]*Bia Google/i.test(tx),'pedido aparece em Usuários');ok(!!(await p.$('.uqr svg rect, .uqr svg path')),'QR de convite desenhado');ok(tx.includes('http://127.0.0.1:8765/index.html'),'link do convite');
await p.screenshot({path:'goo-usuarios.png',fullPage:true});
await p.click('[data-a=approve]');await w(3500);tx=await p.$eval('#main',e=>e.innerText.replace(/\s+/g,' '));ok(/Jogadores \(1\)[\s\S]*Bia Google/i.test(tx)&&!(await p.$('[data-a=approve]')),'aprovado vira jogador: '+tx.slice(0,400));
await w(1500);const t2=await pl.$eval('#main',e=>e.innerText);ok(!/Aguardando|Bem-vindo/.test(t2),'jogador entra na mesa após aprovação');
await p.click('[data-a=signup][data-v="0"]');await w(800);tx=await p.$eval('#main',e=>e.innerText);ok(/Cadastros fechados/i.test(tx),'fechar cadastros');await p.click('[data-a=signup][data-v="1"]');await w(500);
console.log('ERROS',errs.join('|')||'nenhum');console.log('FALHAS',fails);await b.close();
