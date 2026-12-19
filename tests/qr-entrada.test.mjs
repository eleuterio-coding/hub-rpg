import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const errs=[];const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
const p=await b.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1440,height:900,deviceScaleFactor:2});await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});
await p.goto('http://127.0.0.1:8765/index.html');await w(2500);
ok(!!(await p.$('.gate .gqr .uqr svg')),'QR na tela de entrar');await p.screenshot({path:'gq-login.png'});
await p.click('[data-au=signup]');await w(500);ok(!!(await p.$('.gate .gqr .uqr svg')),'QR na tela de criar conta');await p.screenshot({path:'gq-signup.png'});
await p.click('[data-au=login]');await w(300);await p.click('[data-au=reset]');await w(300);ok(!(await p.$('.gqr')),'sem QR em recuperar senha');
await p.setViewport({width:400,height:800});await p.click('[data-au=login]');await w(300);ok(await p.$eval('.gqr',e=>getComputedStyle(e).display==='none'),'escondido no celular');
console.log('ERROS',errs.join('|')||'nenhum','FALHAS',fails);await b.close();
