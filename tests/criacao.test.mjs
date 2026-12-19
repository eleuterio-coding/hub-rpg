// Criação passo a passo: personagem de nível 3 pelo assistente, ficha, PDF, NPC, linguagem neutra e registro de alterações do jogador.
// Roda com o emulador (auth 9099, firestore 8085) e o site servido em 127.0.0.1:8765 (config.js com emulator:true).
import puppeteer from 'puppeteer-core';import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const U='http://127.0.0.1:8765/index.html';const errs=[];const w=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;
const ok=(c,m)=>{if(!c)fails++;console.log((c?'OK   ':'FALHA ')+m)};
async function page(ctx,name){const p=await ctx.newPage();await p.evaluateOnNewDocument(()=>localStorage.setItem('rpg.lang','pt'));await p.setViewport({width:1440,height:900});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.goto(U);await w(2000);return p}
async function signup(p,n,e){await p.click('[data-au=signup]');await p.type('input[name=name]',n);await p.type('input[name=email]',e);await p.type('input[name=pass]','segredo123');await p.click('#auth button[type=submit]');await w(2500)}
const pend=p=>p.evaluate(()=>Object.fromEntries(Object.entries(CR.pending(CR.st().b)).filter(([,v])=>v.length)));
const step=async(p,s)=>{await p.click(`#crw [data-cr=step][data-v=${s}]`);await w(500)};
const clickTxt=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#crw .cw-chip')].find(x=>x.textContent.trim().startsWith(t));if(e)e.click();return!!e},t);
const A=await b.createBrowserContext(),B=await b.createBrowserContext();
const p=await page(A,'GM');await signup(p,'Rafael','mestre@teste.com');await p.click('#claim');await w(2500);
await p.goto(U+'#personagens');await w(1000);ok(await p.$('a[href="#personagens/criar"]'),'cartão Criar Personagem abre a criação');
await p.goto(U+'#personagens/criar');await w(4500);ok(await p.$('#crw .cw-nav'),'menu fixo de passos');
await p.type('#crw [data-f=name]','Lyra Vensari');await p.click('#crw [data-p=g][data-v=f]');await w(300);await p.select('#crw [data-f=_lvl]','3');await w(400);
await step(p,'raca');await p.click('#crw [data-cr=race][data-v="84"]');await w(400);await p.click('#crw [data-p=sub][data-v=high]');await w(400);await clickTxt(p,'Dracônico');await w(300);
await step(p,'classe');await p.click('#crw [data-cr=cls0][data-v=wizard]');await w(400);await clickTxt(p,'Arcanismo');await w(250);await clickTxt(p,'História');await w(250);
await step(p,'antecedente');await p.click('#crw [data-cr=bg][data-v=acolyte]');await w(400);await clickTxt(p,'Anão');await w(250);await clickTxt(p,'Gigante');await w(250);
await p.select('#crw [data-f="bc.asiP.A"]','INT');await w(300);await p.select('#crw [data-f="bc.asiP.B"]','SAB');await w(300);
ok(!(await p.$$eval('#crw [data-f="bc.asiP.A"] option',e=>e.map(x=>x.value))).includes('FOR'),'Regra 08: só os atributos associados ao antecedente');
await p.select('#crw [data-f="bc.feat.id"]','alert');await w(300);
await step(p,'atributos');for(const[k,n]of Object.entries({FOR:10,DES:12,CON:14,INT:16,SAB:10,CAR:10})){const c=await p.evaluate(k=>CR.st().b.base[k],k);for(let i=0;i<Math.abs(n-c);i++){await p.click(`#crw [data-cr=base][data-k=${k}][data-v="${n>c?1:-1}"]`);await w(80)}}
await step(p,'evolucao');ok(!(await p.$('#crw [data-f="cc.wizard.sub"]')),'nível 2 fechado até o nível 1 estar completo');
await p.select('#crw [data-f="lc.0.feat.id"]','war-caster');await w(500);await p.select('#crw [data-f="cc.wizard.sub"]','evocation');await w(400);
await p.click('#crw [data-p="levels.1.hpMode"][data-v=avg]');await w(400);await p.select('#crw [data-f="lc.2.feat.id"]','lucky');await w(400);await p.click('#crw [data-p="levels.2.hpMode"][data-v=avg]');await w(400);
await step(p,'magias');
const closed=await p.evaluate(()=>CR.derive(CR.st().b).spells.filter(g=>!g.open).map(g=>g.key));ok(closed.includes('wizard:2:book'),'magias do nível 2 fechadas antes das do nível 1: '+closed.join(','));
for(let i=0;i<40;i++){const g=await p.evaluate(()=>{const g=CR.derive(CR.st().b).spells.find(x=>x.open&&!x.done);return g&&g.key});if(!g)break;const r=await p.evaluate(g=>{const e=[...document.querySelectorAll('#crw [data-cr=spadd]')].find(x=>x.dataset.g===g);if(e)e.click();return!!e},g);if(!r)break;await w(200)}
const sp=await p.evaluate(()=>{const s=CR.st().b.sp;const all=[...s['race:cant'],...s['wizard:1:cant']];return new Set(all).size===all.length});ok(sp,'o mesmo truque não é escolhido duas vezes');
await step(p,'equipamento');for(const[k,v]of[['cc.wizard.pack','pack'],['cc.wizard.eq.0','0'],['cc.wizard.eq.1','1'],['cc.wizard.eq.2','0'],['bc.pack','pack']]){await p.click(`#crw [data-p="${k}"][data-v="${v}"]`);await w(300)}
await p.click('#crw [data-p="eq.weapons"][data-v=quarterstaff]');await w(300);
ok(!Object.keys(await pend(p)).length,'sem pendências: '+JSON.stringify(await pend(p)));
await step(p,'resumo');const sum=await p.$eval('#crw .cw-sum',e=>e.innerText);ok(/Alta elfa · Maga · Acólita/.test(sum),'termos no feminino: '+sum.replace(/\n/g,' '));
await p.click('#crw [data-cr=save]');await w(3000);ok(/#personagens\/ver\//.test(await p.evaluate(()=>location.hash)),'salvou e abriu a ficha');await w(3000);
const t=await p.$eval('#main',e=>e.innerText);ok(/PV máximos\s*20/.test(t)&&/Inteligência\s*19/.test(t),'ficha: PV 20 e INT 19');
const c=await p.evaluate(async()=>{const s=await firebase.firestore().doc('hub_chars/'+firebase.auth().currentUser.uid).get();return s.data().list[0]});ok(c.b&&c.hpMax===20&&c.ca===12&&c.cls==='Maga','personagem gravado com a construção');
fs.mkdirSync('/tmp/crdl',{recursive:true});const cdp=await p.createCDPSession();await cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/crdl',browserContextId:A.id});await p.click('[data-a=crpdf]');await w(6000);ok(fs.existsSync('/tmp/crdl/Lyra-Vensari.pdf'),'PDF exportado');
// jogador, gênero Outro e registro de alterações
const pl=await page(B,'Ana');await signup(pl,'Ana','ana@teste.com');await pl.click('#join');await w(1500);const plid=await pl.evaluate(()=>firebase.auth().currentUser.uid);
await p.evaluate(async id=>{await firebase.firestore().doc('hub_access/'+id).set({role:'player'})},plid);await w(3500);
await pl.goto(U+'#personagens/criar');await w(4500);await pl.evaluate(b=>{const st=CR.st();st.b=JSON.parse(JSON.stringify(b));st.b.name='Zaya';st.b.g='n';CR.redraw()},c.b);await w(600);
ok(/Alte elfe · Mague · Acólite/.test(await pl.$eval('#crw .cw-sum',e=>e.innerText)),'termos neutros (Outro)');
await step(pl,'resumo');await pl.click('#crw [data-cr=save]');await w(3000);await pl.click('[data-a=editc]');await w(4000);ok((await pl.evaluate(()=>location.hash)).startsWith('#personagens/criar/'),'editar abre o passo a passo');
await step(pl,'detalhes');await pl.type('#crw [data-f="det.flaw"]','Confia demais em livros.');await step(pl,'resumo');await pl.click('#crw [data-cr=save]');await w(3000);
const key=await pl.evaluate(()=>location.hash.split('/').pop());await p.goto(U+'#personagens/ver/'+key);await w(4500);const gt=await p.$eval('#main',e=>e.innerText);
ok(/Alterações feitas pelo jogador/i.test(gt)&&gt.includes('Criou o personagem')&&gt.includes('Defeitos: — → Confia demais em livros.'),'mestre vê o que o jogador mudou');
const pt=await pl.$eval('#main',e=>e.innerText);ok(!/Alterações feitas pelo jogador/i.test(pt),'jogador não vê o registro');
ok(await pl.evaluate(async()=>{try{await firebase.firestore().collection('hub_charlog').get();return false}catch(e){return true}}),'jogador não lê hub_charlog');
// NPC
await p.goto(U+'#npcs/criar');await w(4500);ok((await p.$eval('#crw h1',e=>e.textContent))==='Criar NPC','criação de NPC usa o mesmo assistente');
await p.evaluate(b=>{const st=CR.st();st.b={...JSON.parse(JSON.stringify(b)),kind:'npc',name:'Mestre Orin',g:'m',npc:{role:'Aliado',secret:'Lich disfarçado',reveal:'all'}};CR.redraw()},c.b);await w(600);
await step(p,'resumo');await p.click('#crw [data-cr=save]');await w(3500);const nid=(await p.evaluate(()=>location.hash)).split('/').pop();
const n=await p.evaluate(async id=>{const s=await firebase.firestore().doc('hub_gm/'+id).get();const q=await firebase.firestore().doc('hub_pub/'+id).get();return{st:s.data().stats,b:!!s.data().b,pub:q.exists?q.data():null}},nid);
ok(n.b&&n.st.hp===20&&n.pub&&!('b' in n.pub)&&!('secret' in n.pub),'NPC gravado; construção e segredo não vão para os jogadores');
console.log(errs.length?'ERROS:\n'+errs.join('\n'):'sem erros de página');await b.close();process.exit(fails?1:0);
