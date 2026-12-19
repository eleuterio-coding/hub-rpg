// Idioma: inglês é o padrão (telas, Biblioteca com regras/en em metros, criação de personagem) e o seletor em Configurações troca para português.
// Roda com o emulador (auth 9099, firestore 8085) e o site servido em 127.0.0.1:8765 (config.js com emulator:true).
import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await w(2500);
ok(await p.evaluate(()=>document.documentElement.lang==='en'&&I18N.lang==='en'),'sem escolha, o idioma é inglês');
const login=await p.$eval('#auth',e=>e.innerText);ok(/Sign in/.test(login)&&/Forgot password/.test(login)&&!/Esqueci/.test(login),'tela de entrada em inglês');
ok(await p.$('[data-lang=pt]'),'troca de idioma já na tela de entrada');
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','mestre@idioma.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500);await p.click('#claim');await w(2500);
const menu=await p.$eval('nav, #side, aside',e=>e.innerText).catch(()=>'');ok(/Campaigns/.test(menu)&&/Settings/.test(menu)&&!/Campanhas/.test(menu),'menu em inglês');
// Biblioteca com regras em inglês e medidas em metros
await p.goto(U+'#biblioteca/Magias');await w(6000);const mg=await p.$eval('#main',e=>e.innerText);
ok(/Acid Splash/.test(mg)&&/\b18 m\b/.test(mg)&&!/\bfeet\b/i.test(mg),'Magias vêm de regras/en, com alcance em metros');
ok(await p.evaluate(()=>I18N.metric('Range: 30 feet, a 15-foot cone, 20/60 ft., 2 lb., 1 mile')==='Range: 9 m, a 4.5-meter cone, 6/18 m, 0.907 kg, 1.609 km'),'conversão para o sistema métrico');
// criação em inglês
await p.goto(U+'#personagens/criar');await w(5000);
const step=async s=>{await p.click(`#crw [data-cr=step][data-v=${s}]`);await w(500)};
const clickTxt=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('#crw .cw-chip')].find(x=>x.textContent.trim().startsWith(t));if(e)e.click();return!!e},t);
await p.type('#crw [data-f=name]','Lyra Vensari');await p.click('#crw [data-p=g][data-v=f]');await w(300);
await step('raca');await p.click('#crw [data-cr=race][data-v="84"]');await w(400);await p.click('#crw [data-p=sub][data-v=high]');await w(400);ok(await clickTxt('Draconic'),'idiomas com nome em inglês (Draconic)');await w(300);
await step('classe');await p.click('#crw [data-cr=cls0][data-v=wizard]');await w(400);ok(await clickTxt('Arcana'),'perícias em inglês (Arcana)');await w(250);await clickTxt('History');await w(250);
const cls=await p.$eval('#crw',e=>e.innerText);ok(/Arcane Recovery/.test(cls),'características da classe em inglês');
const feat=await p.evaluate(()=>{const t=[...document.querySelectorAll('#crw details, #crw .cw-ft')].map(e=>e.innerText).join(' ');return t.length});
await step('antecedente');await p.click('#crw [data-cr=bg][data-v=acolyte]');await w(400);ok(await clickTxt('Dwarvish'),'idioma Anão aparece como Dwarvish');await w(250);await clickTxt('Giant');await w(250);
await step('resumo');const sum=await p.$eval('#crw .cw-sum',e=>e.innerText);ok(/High Elf · Wizard · Acolyte/.test(sum),'resumo em inglês: '+sum.replace(/\n/g,' ').slice(0,80));
const cr=await p.$eval('#crw',e=>e.innerText);const ptw=(cr.match(/[^\n]*[ãõçâêíóú][^\n]*/g)||[]);ok(!ptw.length,'resumo da criação sem português: '+ptw.slice(0,6).join(' | '));
// Configurações: troca para português
await p.goto(U+'#config');await w(1500);const cf=await p.$eval('#main',e=>e.innerText);ok(/language/i.test(cf)&&/English/.test(cf)&&/Português/.test(cf),'Configurações têm o seletor de idioma');
await p.click('#main [data-lang=pt]');await w(4000);
ok(await p.evaluate(()=>document.documentElement.lang==='pt-BR'&&localStorage.getItem('rpg.lang')==='pt'),'trocou para português e guardou no aparelho');
const m2=await p.$eval('nav, #side, aside',e=>e.innerText).catch(()=>'');ok(/Campanhas/.test(m2)&&/Configurações/.test(m2),'menu em português');
await p.goto(U+'#biblioteca/Magias');await w(6000);const mp=await p.$eval('#main',e=>e.innerText);ok(/Amizade|Abrir|Círculo/.test(mp)&&!/Acid Splash/.test(mp),'Magias voltam para regras/pt');
await p.goto(U+'#config');await w(1500);await p.click('#main [data-lang=en]');await w(4000);ok(await p.evaluate(()=>I18N.lang==='en'),'volta para inglês');
console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await b.close();process.exit(fails?1:0);
