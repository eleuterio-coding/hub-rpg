import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const w=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];
async function pg(email){const p=await (await b.createBrowserContext()).newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1672,height:941});p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.append(st)})});
await p.goto(U);await w(1500);await p.type('input[name=email]',email);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(3000);return p}
const gm=await pg('mestre@teste.com');await gm.goto(U+'#config');await w(1500);
await (await gm.$('input[data-slot="ban.personagens"]')).uploadFile('/tmp/rt/b.png');await w(3000);
await (await gm.$('input[data-slot="side"]')).uploadFile('/tmp/rt/a.png');await w(3000);
await (await gm.$('input[data-slot="cat.Armas"]')).uploadFile('/tmp/rt/c.png');await w(3000);
await gm.screenshot({path:'/tmp/rt/t-config.png'});
const pl=await pg('ana@teste.com');await pl.goto(U+'#personagens');await w(2500);
console.log('banner jogador:',await pl.$eval('#banner',e=>!e.hidden&&!!e.querySelector('img[src]')),'lateral:',await pl.$eval('#sideart',e=>!!e.querySelector('img[src]')));
await pl.goto(U+'#biblioteca');await w(2000);console.log('categoria com imagem:',await pl.$eval('.lt[data-v=Armas]',e=>!!e.querySelector('img[src]')));
await pl.goto(U+'#config');await w(1000);console.log('jogador em config cai em:',await pl.$eval('#crumb',e=>e.textContent));
await gm.goto(U+'#config');await w(1000);await gm.click('[data-a=slotdel][data-v="ban.personagens"]');await gm.click('[data-a=slotdel][data-v="side"]');await w(600);await gm.click('[data-a=slotdel][data-v="cat.Armas"]');await w(1500);
console.log('erros:',errs.join('|')||'nenhum');await b.close();
