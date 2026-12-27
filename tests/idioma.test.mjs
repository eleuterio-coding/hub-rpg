// Idioma das regras: o site é sempre em português; só a Biblioteca e a criação de personagens e NPCs mudam, com português como padrão.
// Roda com o emulador (auth 9099, firestore 8085) e o site servido em 127.0.0.1:8765 (config.js com emulator:true).
import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await w(2500);
ok(await p.evaluate(()=>document.documentElement.lang==='pt-BR'&&I18N.lang==='pt'),'sem escolha, as regras e a página ficam em português');
await p.evaluate(()=>localStorage.setItem('rpg.lang','en'));await p.reload();await w(2500);
const login=await p.$eval('#auth',e=>e.innerText);ok(/Esqueci a senha/.test(login)&&!/Sign in/.test(login),'tela de entrada em português');
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','mestre@idioma.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500);await p.click('#claim');await w(2500);
const menu=await p.$eval('nav, #side, aside',e=>e.innerText).catch(()=>'');ok(/Campanhas/.test(menu)&&/Configurações/.test(menu)&&!/Campaigns/.test(menu),'menu sempre em português');
await p.goto(U+'#campanhas');await w(1200);ok(/Nova campanha/.test(await p.$eval('#main',e=>e.innerText)),'páginas fora da Biblioteca em português');
// Biblioteca com as regras em inglês: só o texto das regras muda
await p.goto(U+'#biblioteca/Magias');await w(1500);const mg=await p.$eval('#main',e=>e.innerText);
ok(/Magias/.test(mg)&&/Nenhum conteúdo nesta categoria ainda/.test(mg),'Biblioteca em inglês mantém títulos e telas em português');ok(await p.$('#main [data-lang=pt]'),'seletor no alto da Biblioteca');
ok(await p.evaluate(()=>I18N.metric('Range: 30 feet, a 15-foot cone, 20/60 ft., 2 lb., 1 mile')==='Range: 9 m, a 4.5-meter cone, 6/18 m, 0.907 kg, 1.609 km'),'conversão para o sistema métrico');
// Configurações: troca para português
await p.goto(U+'#config');await w(1500);const cf=await p.$eval('#main',e=>e.innerText);ok(/Idioma das regras/i.test(cf)&&/English/.test(cf)&&/Português/.test(cf)&&/Tamanho da fonte/i.test(cf),'Configurações em português com o seletor');
await p.click('#main [data-lang=pt]');await w(4000);
ok(await p.evaluate(()=>localStorage.getItem('rpg.lang')==='pt'),'trocou para português e guardou no aparelho');
const m2=await p.$eval('nav, #side, aside',e=>e.innerText).catch(()=>'');await p.goto(U+'#biblioteca/Magias');await w(1500);const mp=await p.$eval('#main',e=>e.innerText);ok(/Nenhum conteúdo nesta categoria ainda/.test(mp),'módulo vazio avisa em português');
await p.click('#main [data-lang=en]');await w(4000);ok(await p.evaluate(()=>I18N.lang==='en'),'volta para inglês pelo seletor da Biblioteca');
console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await b.close();process.exit(fails?1:0);
