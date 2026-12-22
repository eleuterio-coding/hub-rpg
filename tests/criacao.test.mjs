// Criação passo a passo sem regras cadastradas: os dez passos continuam, avisam o que falta e a ficha pode ser salva.
// Roda com o emulador (auth 9099, firestore 8085) e o site servido em 127.0.0.1:8765 (config.js com emulator:true).
import puppeteer from 'puppeteer-core';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const br=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(name,mail,lang,btn){const x=await br.createBrowserContext();const p=await x.newPage();await p.evaluateOnNewDocument(l=>{if(!localStorage.getItem('rpg.lang'))localStorage.setItem('rpg.lang',l)},lang);await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));
 await p.goto(U);await p.waitForSelector('[data-au=signup]',{visible:true});await p.click('[data-au=signup]');await p.type('input[name=name]',name);await p.type('input[name=email]',mail);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await p.waitForSelector(btn,{visible:true});await p.click(btn);await w(1500);return[p,x]}
const txt=p=>p.$eval('#main',e=>e.innerText);
const step=async(p,s)=>{await p.click(`#crw [data-cr=step][data-v=${s}]`);await w(150)};
const ST=['inicio','raca','classe','antecedente','atributos','evolucao','magias','equipamento','detalhes','resumo'];
const shot=(p,n)=>process.env.SHOT?p.screenshot({path:`${process.env.SHOT}/${n}.png`}):null;
const[p,ctx]=await page('Rafael','mestre@c.com','pt','#claim');

await p.goto(U+'#personagens/criar');await p.waitForSelector('#crw .cw-nav');
ok((await p.$$eval('#crw .cw-st',e=>e.map(x=>x.dataset.v))).join()===ST.join(),'os dez passos continuam, na mesma ordem');
await p.type('#crw [data-f=name]','Lyra Vensari');await p.click('#crw [data-p=g][data-v=f]');await w(150);await p.select('#crw [data-f=_lvl]','3');await w(150);
for(const[s,re]of[['raca',/não há espécies/],['classe',/não há classes/],['antecedente',/não há antecedentes/],['evolucao',/quando houver classes/],['magias',/não há magias/],['equipamento',/não há armas/]]){await step(p,s);ok(re.test(await txt(p)),'passo '+s+' avisa que ainda não há regras');if(s==='classe')await shot(p,'criacao-classe')}
ok(!(await p.$('#crw .cw-st.ok[data-v=classe]')),'passo sem regras não aparece como completo');
await step(p,'atributos');ok(/Regra da Casa 06/.test(await txt(p)),'Regra da Casa 06 continua nos atributos');await shot(p,'criacao-atributos');
await p.click('#crw [data-cr=base][data-k=FOR][data-v="1"]');await w(150);await step(p,'resumo');ok(await p.$('#crw [data-cr=save][disabled]'),'soma errada dos atributos impede salvar');
await step(p,'atributos');await p.click('#crw [data-cr=base][data-k=CAR][data-v="-1"]');await w(150);
await step(p,'detalhes');await p.type('#crw [data-f="det.story"]','Veio do norte.');await step(p,'resumo');await shot(p,'criacao-resumo');
ok(!(await p.$('#crw [data-cr=save][disabled]')),'sem pendências de regras que não existem');await p.click('#crw [data-cr=save]');await p.waitForFunction(()=>/#personagens\/ver\//.test(location.hash));await w(1200);
const t=await txt(p);ok(/Lyra Vensari/.test(t)&&/Veio do norte/.test(t)&&/Nível\s*3/i.test(t),'ficha salva com nome, nível e história');await shot(p,'ficha');
const c=await p.evaluate(async()=>(await firebase.firestore().doc('hub_chars/'+firebase.auth().currentUser.uid).get()).data().list[0]);ok(c.level===3&&c.FOR===13&&c.CAR===11&&c.hpMax===10&&c.b.v===3,'dados gravados: '+JSON.stringify([c.level,c.FOR,c.CAR,c.hpMax,c.ca]));
const dl=fs.mkdtempSync(path.join(os.tmpdir(),'crdl-'));const cdp=await p.createCDPSession();await cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dl,browserContextId:ctx.id});await p.click('[data-a=crpdf]');for(let i=0;i<40&&!fs.readdirSync(dl).some(f=>f.endsWith('.pdf'));i++)await w(200);ok(fs.readdirSync(dl).some(f=>f.endsWith('.pdf')),'PDF exportado');

// NPC que já existia (criação rápida ou importado): completar não apaga raça, ataques nem segredos
await p.evaluate(()=>firebase.firestore().doc('hub_gm/npcx').set({type:'npc',name:'Thargrim',race:'Anão',role:'Aliado',secret:'segredo',stats:{ca:15,hp:20,atk:'Machado +5'},reveal:'none',order:1,created:1}));await w(800);
await p.goto(U+'#npcs/criar/npcx');await p.waitForSelector('#crw .cw-nav');await p.click('#crw [data-p=g][data-v=m]');await w(150);await step(p,'resumo');await p.click('#crw [data-cr=save]');await p.waitForFunction(()=>/#npcs\/ver\//.test(location.hash));await w(800);
const n=await p.evaluate(async()=>(await firebase.firestore().doc('hub_gm/npcx').get()).data());ok(n.race==='Anão'&&n.secret==='segredo'&&n.stats.atk==='Machado +5','NPC existente mantém raça, segredo e ataques');ok(n.stats.hp===20&&n.stats.ca===15,'NPC existente mantém PV e CA: '+n.stats.hp+'/'+n.stats.ca);

// ficha feita com regras apagadas
await p.evaluate(async()=>{const r=firebase.firestore().doc('hub_chars/'+firebase.auth().currentUser.uid);const d=(await r.get()).data();d.list.push({id:'old1',name:'Velho',race:'Elfo',cls:'Mago',level:1,hpMax:8,hp:8,ca:12,b:{v:2,race:'elf',levels:[{c:'wizard'}],det:{story:'Antiga'}}});await r.set(d)});await w(600);
const uid=await p.evaluate(()=>firebase.auth().currentUser.uid);await p.goto(U+'#personagens/criar/'+uid+'~old1');await p.waitForSelector('#crw [data-cr=redo]');await p.click('#crw [data-cr=redo]');await w(300);
ok(await p.evaluate(()=>CR.st().b.v===3&&CR.st().b.name==='Velho'&&CR.st().b.det.story==='Antiga'),'ficha antiga pode ser refeita e guarda nome e história');

// inglês
const[e]=await page('Ana','ana@c.com','en','#join');await p.goto(U+'#jogadores');await w(1200);await p.evaluate(()=>[...document.querySelectorAll('#main button')].find(x=>/Aprovar/.test(x.textContent)).click());await w(1500);
await e.goto(U+'#personagens/criar');await e.waitForSelector('#crw .cw-nav');const left=[];for(const s of ST){await step(e,s);await w(150);left.push(...await e.$eval('#crw',r=>{const o=[];const k=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=k.nextNode())){const v=n.nodeValue.trim();if(v&&/[ãõçáéíóúâêô]|\b(escolha|você|nível|com|sem|para|dos?|das?|em|até|de)\b/i.test(v)&&!n.parentElement.closest('.rgmd,[data-noi18n]'))o.push(v)}return o}))}
ok(!left.length,'criação em inglês sem texto em português: '+JSON.stringify([...new Set(left)]));await shot(e,'criacao-en');
console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await br.close();process.exit(fails||errs.length?1:0);
