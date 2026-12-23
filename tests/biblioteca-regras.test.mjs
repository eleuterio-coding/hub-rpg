// Biblioteca depois do recomeço: 21 cartões, só Regras da Casa, Maldições e Equipamentos de Aventura com conteúdo, sem Encantos e Bênçãos.
// Roda com o emulador (auth 9099, firestore 8085) e o site servido em 127.0.0.1:8765 (config.js com emulator:true).
import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
const p=await(await b.createBrowserContext()).newPage();await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.setItem('rpg.lang','pt'));await p.reload();await p.waitForSelector('[data-au=signup]',{visible:true});
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','bib@teste.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');
await p.waitForSelector('#claim',{visible:true});await p.click('#claim');await w(1500);
const go=async h=>{await p.goto(U+h);await w(300);await p.waitForFunction(()=>document.querySelector('#main')&&!document.querySelector('#main .rgload'));return p.$eval('#main',e=>e.innerText)};
for(const lang of['pt','en']){
 await p.evaluate(l=>localStorage.setItem('rpg.lang',l),lang);await p.reload();await w(1200);
 const idx=await go('#biblioteca');const cards=await p.$$eval('#main .lcat',e=>e.map(x=>[decodeURIComponent(x.getAttribute('href').split('/')[1]),x.querySelector('small').textContent]));
 ok(cards.length===21&&!cards.some(c=>/Encantos|Bênçãos/.test(c[0])),lang+': 21 cartões, sem Encantos e Bênçãos');
 ok(cards.filter(c=>!/^0 /.test(c[1])).map(c=>c[0]).join()==='Comércio e Despesas,Equipamentos de Aventura,Ferramentas,Idiomas,Maldições,Regras,Regras da Casa',lang+': só os sete módulos têm itens');
 const nm=cards.map(c=>c[0]);ok(nm.join()===[...nm].sort((a,b)=>a.localeCompare(b,'pt')).join(),lang+': cartões em ordem alfabética');ok(/Regras, itens, criaturas/.test(idx)&&/Magias/.test(idx)&&/0 itens/.test(idx)&&!/Spells|items/.test(idx),lang+': layout e títulos em português');
 ok(!/2014|2024|SRD/.test(idx),lang+': sem seletor de edição');if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/biblioteca-${lang}.png`});
 for(const[c]of cards){const t=await go('#biblioteca/'+encodeURIComponent(c));const cheio=/Comércio|Ferramentas|Equipamentos de Aventura|Idiomas|Maldições|^Regras$|Regras da Casa/.test(c);
  if(!cheio)ok(/Nenhum conteúdo nesta categoria ainda/.test(t),`${lang}: ${c} vazio`);
  else{ok(t.length>1000||c==='Regras da Casa'&&(await p.$$('#main .rgt a')).length===11,`${lang}: ${c} com conteúdo`);
   if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${c==='Maldições'?'maldicoes':c==='Regras da Casa'?'casa':'equipamentos'}-${lang}.png`})}}
 await go('#biblioteca/Regras%20da%20Casa');const hs=await p.$$eval('#main .rgt a',e=>e.map(x=>x.getAttribute('href')));
 for(const h of hs){const t=await go(h);ok(t.length>400&&!/não encontrado|not found/i.test(t),`${lang}: abre ${decodeURIComponent(h).slice(-20)} (${t.length})`)}}
console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await b.close();process.exit(fails||errs.length?1:0);
