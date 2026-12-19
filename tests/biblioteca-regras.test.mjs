import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
const p=await b.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900,deviceScaleFactor:1});p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});
await p.goto(U);await w(2000);
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','mestre@teste.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500);
await p.click('#claim').catch(()=>{});await w(2500);
const txt=async()=>p.evaluate(()=>document.querySelector('#main').innerText);
const shot=async n=>p.screenshot({path:'bib-'+n+'.png',fullPage:false});
await p.goto(U+'#biblioteca');await w(1200);let t=await txt();
for(const c of ['Bênçãos','Encantos','Maldições','Regras da Casa'])ok(t.includes(c),'categoria nova: '+c);
ok(t.includes('574 itens')||/Magias\s*574 itens/.test(t),'contagem de Magias');await shot('index');
const cats=['Antecedentes','Armaduras','Armas','Bugigangas','Classes','Comércio e Despesas','Equipamentos de Aventura','Ferramentas','Idiomas','Itens Mágicos','Maestrias de Arma','Magias','Monstros','Montarias e Veículos','Raças','Regras','Subclasses','Talentos','Bênçãos','Encantos','Maldições','Regras da Casa'];
for(const c of cats){await p.goto(U+'#biblioteca/'+encodeURIComponent(c));await w(1800);t=await txt();
 ok(!(await p.$('#main .rgload'))&&!/Não consegui/.test(t)&&t.length>300,c+' carregou ('+t.length+' chars, '+(await p.$$eval('#main table.rgt',e=>e.length))+' tabelas)');await shot(c.replace(/\W+/g,'_'));
 const a=await p.$('#main a.rgcard, #main .rgt a');if(a){const hh=await p.evaluate(e=>e.getAttribute('href'),a);await p.goto(U+hh);await w(900);const et=await txt();ok(et.length>100&&!/não encontrado/i.test(et),'  entrada abre: '+hh.slice(0,60));await shot(c.replace(/\W+/g,'_')+'-ent')}}
// busca e filtro em Magias
await p.goto(U+'#biblioteca/Magias');await w(1500);await p.type('#main [data-q]','bola de fogo');await w(600);t=await txt();ok(/bola de fogo/i.test(t),'busca de magia');
await p.evaluate(()=>{const i=document.querySelector('#main [data-q]');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))});await w(500);
await p.select('#main select[data-rgf=lvlT]','3º círculo');await w(600);t=await txt();ok(!/Truque/.test(t.split('Comp.')[1]||''),'filtro de círculo');await shot('Magias-filtro');
await p.goto(U+'#biblioteca/Monstros');await w(1500);const m=await p.$eval('#main .rgt a',e=>e.getAttribute('href'));await p.goto(U+m);await w(900);ok(await p.$('.rgabil'),'ficha do monstro com atributos');await p.screenshot({path:'bib-monstro.png',fullPage:true});
ok(await p.evaluate(()=>document.querySelector('#crumb').innerText.split(/\s+/).length>=4),'breadcrumb da entrada: '+await p.evaluate(()=>document.querySelector('#crumb').innerText));
console.log('erros',errs);await b.close();
