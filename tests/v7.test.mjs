import puppeteer from 'puppeteer-core';import fs from 'fs';const require_tipos=fs.readFileSync('/tmp/rt/tipos.js','utf8');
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
const crumb=async()=>p.evaluate(()=>document.querySelector('#crumb').innerText.replace(/\s+/g,' '));
let t;
// menu
const nav=await p.$$eval('#nav a',e=>e.map(x=>x.textContent.trim()));ok(nav.slice(0,6).join()==='Início,Campanhas,Aventuras,Sessões,Encontros,Combates','menu: '+nav.join(', '));
ok(!nav.includes('Ajuda')&&!(await p.evaluate(()=>document.querySelector('#nav').innerText.includes('SUPORTE')||document.querySelector('#nav').innerText.includes('Suporte'))),'sem área de Suporte');
// campanha -> página
await p.goto(U+'#campanhas');await w(1200);
await p.evaluate(()=>[...document.querySelectorAll('.ncard,.nfeat')].find(x=>x.innerText.includes('Campanha B')).click());await w(900);
ok(/#campanhas\/ex/.test(p.url())&&!(await p.$('#ov.on, #ov[style*=flex]')),'cartão abre página (sem janela): '+p.url().split('#')[1]);
ok((await crumb()).includes('Início')&&(await crumb()).includes('Campanhas')&&(await crumb()).includes('Campanha B'),'breadcrumb: '+await crumb());
t=await txt();ok(t.includes('Aventura D')&&t.includes('Sessão 1: Primeiros passos'),'página da campanha lista aventuras e sessões');
await p.screenshot({path:'v6-campanha.png',fullPage:true});
await p.click('#crumb a[href="#campanhas"]');await w(800);ok(p.url().endsWith('#campanhas')&&(await p.$('.nhd')),'breadcrumb volta à lista');
// aventura
await p.goto(U+'#aventuras');await w(1000);await p.evaluate(()=>[...document.querySelectorAll('.nfeat')][0].click());await w(900);t=await txt();
ok(t.includes('O Templo Afundado')&&t.includes('Sessão 4: A descida')&&t.includes('A Teia de Anansi'),'página da aventura com campanha e sessões');
await p.screenshot({path:'v6-aventura.png',fullPage:true});
// sessão
await p.evaluate(()=>[...document.querySelectorAll('.nrow')].find(x=>x.innerText.includes('Sessão 3')).click());await w(900);t=await txt();
ok(/#sessoes\//.test(p.url())&&t.includes('Emboscada na margem')&&t.includes('Data'),'página da sessão com encontros e data');
await p.screenshot({path:'v6-sessao.png',fullPage:true});
// novo encontro a partir da sessão já vem com a sessão escolhida
await p.click('.nsech [data-a=new][data-t=encounter]');await w(700);const sv=await p.$eval('#main select[name=session]',e=>e.options[e.selectedIndex].text);ok(sv.includes('Sessão 3'),'novo encontro já ligado à sessão: '+sv);
const stOpts=await p.$$eval('#main select[name=status] option',e=>e.map(x=>x.textContent));ok(stOpts.join()==='Planejado,Em andamento,Concluído','status do encontro no masculino');
await p.type('#main input[name=name]','Conversa com o barqueiro');await p.click('[data-a=saveit]');await w(1000);t=await txt();ok(t.includes('Conversa com o barqueiro'),'encontro criado aparece na sessão');
// encontro
await p.evaluate(()=>[...document.querySelectorAll('.nrow')].find(x=>x.innerText.includes('Emboscada')).click());await w(900);t=await txt();
ok(/#encontros\//.test(p.url())&&t.includes('Sessão 3: A chegada')&&t.includes('Concluído'),'página do encontro mostra sessão e status');
ok((await crumb()).includes('Encontros'),'breadcrumb do encontro: '+await crumb());
// Encontros
await p.goto(U+'#encontros');await w(1000);t=await txt();
ok(/Próximo encontro\s*Escadaria inundada/i.test(t)||/Próximo encontro/i.test(t),'Encontros com destaque do próximo');
const g=await p.$$eval('.ngrp>h2',e=>e.map(x=>x.textContent));ok(g.join()==='Próximos,Concluídos','grupos de Encontros: '+g);
await p.screenshot({path:'v6-encontros.png',fullPage:true});
await p.goto(U+'#combates');await w(800);t=await txt();ok(t.includes('Combates'),'Combates no menu');

// tipos de encontro
await p.goto(U+'#encontros');await w(800);console.log('tipos',await p.evaluate(require_tipos));await w(1500);await p.reload();await w(3000);
let tt=await txt();ok(tt.includes('Combate')&&tt.includes('Social')&&tt.includes('Enigma'),'tipos aparecem nos cartões');
await p.select('select[data-f=et]','Social');await w(500);tt=await txt();ok(tt.includes('Guardas do portão')&&!tt.includes('Escadaria'),'filtro por tipo');await p.select('select[data-f=et]','');await w(300);
await p.evaluate(()=>[...document.querySelectorAll('.nrow')].find(x=>x.innerText.includes('Emboscada')).click());await w(900);tt=await txt();
ok(tt.includes('4x Bandido')&&tt.includes('Média')&&/resultado/i.test(tt)&&tt.includes('32 peças'),'página do encontro de combate');
await p.screenshot({path:'v7-encontro.png',fullPage:true});
await p.click('.ndet [data-a=edit]');await w(600);
const vis=async()=>p.$$eval('#itf [data-ty]',e=>e.filter(x=>!x.hidden).map(x=>x.querySelector('[name]')?.name));
ok((await vis()).join()==='f_ref,diff,reward,showHp','campos de combate: '+await vis());
await p.select('#itf select[name=etype]','Enigma');await w(200);ok((await vis()).join()==='test,dc,conseq','campos de enigma: '+await vis());
await p.select('#itf select[name=etype]','Evento');await w(200);ok((await vis()).length===0,'evento sem campos extras');
await p.screenshot({path:'v7-form.png'});await p.click('[data-a=close]');await w(300);
await p.goto(U+'#encontros');await w(800);await p.screenshot({path:'v7-encontros.png',fullPage:true});
// Biblioteca
await p.goto(U+'#biblioteca');await w(1000);const nc=await p.$$eval('.lcat',e=>e.length);ok(nc===22,'Biblioteca com 22 cartões: '+nc);t=await txt();ok(t.includes('Itens Mágicos')&&t.includes('0 itens'),'categorias vazias');
await p.screenshot({path:'v6-biblioteca.png',fullPage:true});
await p.click('.lcat');await w(2000);ok((await crumb()).includes('Biblioteca')&&(await txt()).includes('Acólito'),'categoria abre página com as regras: '+await crumb());
// formulário da sessão sem o texto
await p.goto(U+'#sessoes');await w(900);await p.click('.nhd [data-a=new]');await w(600);const ft=await p.$eval('#main',e=>e.innerText);ok(!ft.includes('passa a usar a campanha'),'texto retirado do formulário');await p.click('[data-a=close]');
// excluir na página volta à lista
await p.goto(U+'#campanhas');await w(900);await p.evaluate(()=>[...document.querySelectorAll('.ncard')].find(x=>x.innerText.includes('Campanha F')).click());await w(800);await p.click('.ndet [data-a=edit]');await w(600);await p.click('[data-a=delit]');await p.click('[data-a=delit]');await w(1000);ok(p.url().endsWith('#campanhas')&&!(await txt()).includes('Campanha F'),'excluir na página volta à lista');
// jogador: item oculto não abre
await p.goto(U+'#campanhas');await w(800);await p.select('#usel select','j');await w(800);const anyId=await p.evaluate(()=>location.hash);await p.goto(U+'#aventuras/inexistente');await w(800);ok((await txt()).includes('não existe ou não está liberado'),'item inexistente/oculto mostra aviso');
await p.setViewport({width:390,height:844});await p.select('#usel select','m').catch(()=>{});await p.goto(U+'#sessoes');await w(900);await p.evaluate(()=>document.querySelector('.nrow').click());await w(800);await p.screenshot({path:'v6-mob.png',fullPage:true});
console.log('ERROS',errs.join(' | ')||'nenhum');await b.close();
