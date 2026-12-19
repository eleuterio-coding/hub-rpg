import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
const p=await b.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900,deviceScaleFactor:1});p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.firebase-emulator-warning{display:none!important}';document.head.appendChild(st)})});
await p.goto(U);await w(2000);
await p.click('[data-au=signup]');await p.type('input[name=name]','Rafael');await p.type('input[name=email]','mestre@teste.com');await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500);
await p.click('#claim');await w(2500);
await p.goto(U+'#campanhas');await w(1200);
ok(await p.$('.nhd [data-a=new][data-t=campaign]'),'botão Nova campanha no cabeçalho');
console.log('seed',await p.evaluate(fs.readFileSync('exemplos.js','utf8')));await w(2500);await p.reload();await w(3000);
const txt=async()=>p.evaluate(()=>document.querySelector('#main').innerText);
const dateRe=/\b\d{1,2}\/\d{1,2}\b|\b\d{1,2}\s(Jan|Fev|Mar|Abr|Mai|Jun|Jul|Ago|Set|Out|Nov|Dez)\b|\d{1,2}h\b|\d{1,2}:\d{2}/i;
// Campanhas
let t=await txt();
ok(t.includes('A Teia de Anansi')&&t.includes('Cenário: Reinos de Ébano'),'campanha em destaque com cenário');
ok(t.includes('3 aventuras · 5 sessões')&&t.includes('4 jogadores'),'contagens no destaque (plural)');
ok(t.includes('1 aventura · 2 sessões')&&t.includes('0 aventuras · 0 sessões'),'singular/plural nos cartões');
const grps=await p.$$eval('.ngrp>h2',e=>e.map(x=>x.textContent));ok(JSON.stringify(grps)==='["Planejadas","Concluídas"]','grupos só com campanhas: '+grps);
ok(await p.$$eval('.ngrp:nth-of-type(1) .ncard',e=>e.length)===3,'3 cartões por linha em Planejadas');
ok(!dateRe.test(t),'sem datas nos cartões de Campanhas');
await p.screenshot({path:'v5-campanhas.png',fullPage:true});
await p.click('[data-a=nvw][data-v=list]');await w(500);ok(await p.$('.ngrid.lst'),'alternar para lista');await p.screenshot({path:'v5-campanhas-lista.png',fullPage:true});await p.click('[data-a=nvw][data-v=grid]');
await p.select('select[data-f=st]','Concluída');await w(500);t=await txt();ok(t.includes('Campanha E')&&!t.includes('Campanha B'),'filtro de status');await p.select('select[data-f=st]','');await w(300);
// Aventuras
await p.goto(U+'#aventuras');await w(1200);t=await txt();
ok(t.includes('O Templo Afundado')&&!/sess(ão|ões)/i.test(t.replace('Nenhuma sessão','')),'aventuras sem nº de sessões');
const hc=await p.$eval('.nfeat .ncov',e=>e.getBoundingClientRect().height);ok(Math.abs(hc-220)<2,'capa do destaque com 220px (igual a Campanhas): '+hc);
const hcard=await p.$eval('.ncard .ncov',e=>e.getBoundingClientRect().height);ok(Math.abs(hcard-140)<2,'capa dos cartões com 140px: '+hcard);
ok(t.includes('Avulsa'),'aventura sem campanha aparece como Avulsa');
ok(!(await p.$('.nfeat .nbar')),'aventura sem barra de progresso');
ok(!dateRe.test(t),'sem datas em Aventuras');
await p.screenshot({path:'v5-aventuras.png',fullPage:true});
await p.select('select[data-f=camp]','_none');await w(500);t=await txt();ok(t.includes('Aventura C')&&!t.includes('Aventura D'),'filtro Avulsas');await p.select('select[data-f=camp]','');await w(300);
// Sessões
await p.goto(U+'#sessoes');await w(1200);t=await txt();
ok(/Próxima sessão\s*Sessão 4: A descida/i.test(t),'próxima sessão com o nome em destaque');
ok(await p.$('.nnext .ncov'),'capa no lugar da data');
ok(t.includes('2 encontros preparados')&&t.includes('1 encontro')&&t.includes('3 encontros'),'encontros no plural/singular');
const sts=await p.$$eval('.nrow .ntag',e=>e.map(x=>x.textContent));ok(sts.every(x=>/Planejada|Em andamento|Concluída/.test(x))&&sts.includes('Concluída'),'status escrito em todas: '+[...new Set(sts)]);
ok(!dateRe.test(t),'sem data nem hora em Sessões');
await p.click('.nhd [data-a=new]');await w(700);const nt=await p.$$eval('#main input[type=time]',e=>e.length),nd=await p.$$eval('#main input[type=date]',e=>e.length);ok(nt===0&&nd===1,'formulário: sem horário, data mantida');await p.screenshot({path:'v5-form.png'});await p.click('[data-a=close]');await w(400);
await p.screenshot({path:'v5-sessoes.png',fullPage:true});
await p.click('[data-a=nstart]');await w(800);t=await txt();ok(/Sessão em andamento\s*Sessão 4/i.test(t),'Iniciar põe a sessão em andamento');
// mobile
await p.setViewport({width:390,height:844,deviceScaleFactor:1});await p.goto(U+'#campanhas');await w(1200);await p.screenshot({path:'v5-mob.png',fullPage:true});
// jogador (prévia): tudo oculto
await p.setViewport({width:1440,height:900});await p.goto(U+'#campanhas');await w(1000);await p.select('#usel select','j');await w(1000);t=await txt();ok(!t.includes('A Teia de Anansi')&&!(await p.$('.nhd [data-a=new]')),'jogador não vê itens ocultos nem botão de criar');
console.log('ERROS',errs.join(' | ')||'nenhum');await b.close();
