// Regras de 2024 (dnd2024.wikidot.com) na Biblioteca em inglês: o texto fica no Firestore (hub_rules) e só a mesa lê.
// Roda com o emulador (auth 9099, firestore 8085) e o site em 127.0.0.1:8765 (config.js com emulator:true).
// Usa uma amostra pequena (SAMPLE=caminho do JSON {mod: módulo}); o texto real nunca vai para o repositório.
import puppeteer from 'puppeteer-core';import fs from 'fs';
const SAMPLE=JSON.parse(fs.readFileSync(process.env.SAMPLE||'/tmp/w24s/sample.json','utf8'));
// uma magia de World of Warcraft e outra de Unearthed Arcana na amostra: não podem aparecer
SAMPLE.spells.entries.push({id:'wow-test',name:'Frostbolt Teste',src:'World of Warcraft',md:'x',lvl:'1st',lv:1,school:'Evocation',cls:['Wizard']},{id:'ua-test',name:'Raio Teste',src:'Unearthed Arcana 2026',md:'x',lvl:'1st',lv:1,school:'Evocation',cls:['Wizard']},{id:'au-test',name:'Lampejo Teste',src:'Arcana Unleashed - Deadfall',md:'x',lvl:'1st',lv:1,school:'Evocation',cls:['Wizard']});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
const txt=p=>p.$eval('#main',e=>e.innerText);
const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await w(2500);
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','mestre@r24.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500);await p.click('#claim');await w(2500);
// antes da importação: continua o arquivo antigo de regras/en
await p.goto(U+'#biblioteca/Magias');await w(5000);let t=await txt(p);
ok(/Acid Splash/.test(t)&&!/dnd2024/.test(t),'sem módulo no Firestore, Magias usa regras/en como antes');
// importação (mesmo formato do importador): pedaços de até 300 mil caracteres
const n=await p.evaluate(async O=>{const db=firebase.firestore();let c=0;for(const[mod,j]of Object.entries(O)){const s=JSON.stringify(j);const parts=[];for(let i=0;i<s.length;i+=300000)parts.push(s.slice(i,i+300000));
 for(let i=0;i<parts.length;i++){await db.collection('hub_rules').doc(mod+'__'+i).set({mod,n:i,of:parts.length,data:parts[i],at:Date.now()});c++}}return c},SAMPLE);
ok(n>=16,'mestre grava os módulos em hub_rules ('+n+' documentos)');
await p.goto(U+'#visao');await p.reload();await w(3000);
await p.goto(U+'#biblioteca/Magias');await w(5000);t=await txt(p);
ok(/Fireball/.test(t)&&/Wish/.test(t)&&/Player's Handbook/.test(t),'Magias vêm do Firestore (2024): Fireball, Wish, livro');
ok(/dnd2024\.wikidot\.com/.test(t),'nota da fonte no fim');
ok(!/Frostbolt Teste|Raio Teste|Lampejo Teste|Warcraft|Unearthed|Arcana Unleashed/.test(t),'nada de World of Warcraft, Unearthed Arcana nem Arcana Unleashed');
await p.goto(U+'#biblioteca/Magias/'+encodeURIComponent('magias~fireball'));await w(2500);t=await txt(p);
ok(/8d6 Fire damage/.test(t)&&/45 m/.test(t)&&/6-meter-radius|6 m/.test(t)&&!/feet/.test(t),'página da magia com texto completo em metros');
ok(/Level/.test(t)&&/Evocation/.test(t),'fatos da magia (nível, escola)');
await p.goto(U+'#biblioteca/Classes');await w(4000);t=await txt(p);ok(/Wizard/.test(t)&&/Sidekick|sidekick/i.test(t),'Classes: mago de 2024 e os ajudantes antigos continuam');
await p.goto(U+'#biblioteca/Classes/'+encodeURIComponent('classes~wizard'));await w(2500);
ok(await p.$$eval('#main table',x=>x.length)>=2,'tabelas da classe viram tabelas');t=await txt(p);ok(/Arcane Recovery/.test(t)&&/Core Wizard Traits/.test(t),'texto da classe completo');
await p.goto(U+'#biblioteca/Armas');await w(3500);t=await txt(p);ok(/Longsword/.test(t)&&/Mastery/.test(t),'Armas de 2024 com maestria');
await p.goto(U+'#biblioteca/'+encodeURIComponent('Maestrias de Arma'));await w(3000);t=await txt(p);ok(/Topple/.test(t)&&/Graze/.test(t),'Maestrias vêm da página de armas');
await p.goto(U+'#biblioteca/'+encodeURIComponent('Regras da Casa'));await w(4000);t=await txt(p);ok(/Conjunto|Set/.test(t),'Regras da Casa continuam como estão');
await p.goto(U+'#biblioteca/Monstros');await w(6000);t=await txt(p);ok(t.length>500&&!/dnd2024/.test(t),'Monstros continuam do arquivo antigo');
await p.goto(U+'#biblioteca');await w(2000);t=await txt(p);ok(/Spells\s+426 items/.test(t)&&/Species\s+26 items/.test(t),'cartões com as contagens de 2024');
// visitante sem aprovação não lê
const c2=await b.createBrowserContext();const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(U);await w(2500);
const deny=await q.evaluate(async()=>{try{await firebase.auth().createUserWithEmailAndPassword('vis@r24.com','segredo123');await firebase.firestore().doc('hub_rules/spells__0').get();return'leu'}catch(e){return e.code}});
ok(deny==='permission-denied','quem não entrou na mesa não lê hub_rules');
const wr=await q.evaluate(async()=>{try{await firebase.firestore().doc('hub_rules/x__0').set({mod:'x',data:'a'});return'gravou'}catch(e){return e.code}});ok(wr==='permission-denied','só o mestre grava');
// português não muda
await p.evaluate(()=>localStorage.setItem('rpg.lang','pt'));await p.goto(U+'#biblioteca/Magias');await p.reload();await w(6000);t=await txt(p);ok(!/Fireball/.test(t)&&/Abrir|Amizade|Círculo/.test(t),'em português continua regras/pt');
ok(!/\(UA\)|Unearthed|Desenterrad/i.test(t),'em português também sem Unearthed Arcana');
await p.goto(U+'#biblioteca/Talentos');await w(5000);t=await txt(p);ok(!/Unearthed|\(UA\)|Desenterrad/i.test(t)&&/Publicados|talento/i.test(t),'Talentos raciais sem o grupo de Unearthed Arcana');
console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await b.close();process.exit(fails?1:0);
