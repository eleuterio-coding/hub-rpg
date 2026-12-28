// Importação de itens da Biblioteca (sem emulador). Execute com: node --test tests/importar.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
const rd=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const ctx=createContext({window:{},TextEncoder,localStorage:{getItem:()=>'pt'}});for(const f of['i18n.js','importar.js'])runInContext(rd(f),ctx);
const{IMP}=ctx.window,EQ='Equipamentos de Aventura',J=x=>JSON.parse(JSON.stringify(x));
test('tabela em Markdown: colunas viram campos e as medidas vão para metros',()=>{
 const r=IMP.parse('# X\n\n| Item | Weight | Cost | Function |\n| --- | --- | --- | --- |\n| Capa | - | 5 GP | Alcance de 20 feet \\| luz. |\n| Meia | 1/2 lb. | 1 GP | Nada. |\n| Curta | 1 |\n',EQ);
 assert.deepEqual(J(r.items),[{k:'capa',name:'Capa',text:'Alcance de 6 m | luz.',f:[['Custo','5 GP']]},{k:'meia',name:'Meia',text:'Nada.',f:[['Peso','0.2 kg'],['Custo','1 GP']]}]);assert.equal(r.erros.length,1)});
test('JSON do modelo; erros não derrubam os itens bons',()=>{
 const r=IMP.parse(JSON.stringify({modulo:EQ,itens:[{nome:'A',texto:'t',campos:{Peso:'1 kg',Extra:3}},{nome:''},{nome:'a'},{nome:'B',campos:{x:{}}}]}),EQ);
 assert.deepEqual(J(r.items.map(x=>x.k)),['a','b']);assert.equal(r.erros.length,3);
 assert.match(IMP.parse(JSON.stringify({modulo:'Magias',itens:[{nome:'A'}]}),EQ).erros[0],/módulo "Magias"/);assert.equal(IMP.parse('{x',EQ).items.length,0);
 assert.equal(IMP.parse(JSON.stringify(IMP.model(EQ)),EQ).items.length,0)});
test('reimportar atualiza sem duplicar e mantém a visibilidade; o conteúdo fixo não repete',()=>{
 const it=n=>IMP.parse(JSON.stringify(n.map(([nome,texto])=>({nome,texto}))),EQ).items;
 let p=IMP.plan(it([['A','1'],['Acid','x'],["Alchemist's Fire",'x']]),[],['Acid','Alchemist’s Fire']);assert.deepEqual([p.novos.length,p.noHub.length],[1,2]);assert.equal(p.lista[0].rv,'none');
 p.lista[0].rv=['ana'];p=IMP.plan(it([['A','2'],['C','3']]),p.lista,[]);assert.deepEqual([p.novos.length,p.mudam.length,p.lista.length],[1,1,2]);assert.deepEqual(J(p.lista[0].rv),['ana']);assert.equal(p.lista[0].text,'2')});
test('pacotes: poucos documentos, e o jogador só recebe o que foi liberado',()=>{
 const l=Array.from({length:1000},(_,i)=>({k:'i'+i,name:'I'+i,text:'é'.repeat(500),f:[],rv:i===0?'all':i===1?['ana']:'none'}));const d=IMP.pack(EQ,l);
 assert.ok(Object.keys(d).length<8);assert.ok(Object.values(d).every(x=>IMP.size(x.data)<=2e5));assert.equal(IMP.list(d,EQ).length,1000);assert.equal(IMP.list(d,'Magias').length,0);
 const id=IMP.pre(EQ)+'0',p=IMP.project(id,d[id]);assert.deepEqual(J(JSON.parse(p.all.data)).map(x=>x.k),['i0']);assert.deepEqual(J(JSON.parse(p.by.ana.data)).map(x=>x.k),['i1']);assert.ok(!/"rv"/.test(p.all.data+p.by.ana.data))});
test('páginas em Markdown: uma por arquivo, campos em negrito e sem links',()=>{
 const pg=n=>'# '+n+'\n\nCategoria: Common\n\n---\n\nUm texto [aqui](/x:y).\n\n**Ability Scores:** Força  \n**Feat:** [Magic Initiate (Cleric)](/feat:magic-initiate)  \n';
 const r=IMP.parseAll([['a.md',pg('Um')],['b.md',pg('Dois')],['c.md',pg('Um')],['d.md','nada']],'Antecedentes');
 assert.deepEqual(J(r.items.map(x=>x.name)),['Um','Dois']);assert.equal(r.erros.length,2);assert.equal(r.items[0].text,'Um texto aqui.');
 assert.deepEqual(J(r.items[0].f),[['Categoria','Common'],['Atributos','Força'],['Talento','Magic Initiate (Cleric)']])});
test('tabelas de itens junto com páginas de regras',()=>{
 const s='# Armor\n\nIntro a 5 pés.\n\n###### Light, very\n\n| Armor | Strength | Weight |\n| --- | --- | --- |\n| Padded | - | 8 lb. |\n\n# Escudos\n\n**Escudo Torre.** Grande.\n\n**Escudos**\n\n| Escudo | Peso |\n| --- | --- |\n| Torre | 15 lb. |\n';
 const r=IMP.parse(s,'Armaduras');assert.equal(r.erros.length,0);assert.deepEqual(J(r.items.map(x=>x.name)),['Padded','Escudo Torre','Armor','Escudos']);
 assert.deepEqual(J(r.items[0].f),[['Tipo','Light, very'],['Peso','3.6 kg']]);assert.equal(r.items[1].text,'Grande.');assert.match(r.items[2].text,/^Intro a 1,5 m\./);assert.equal(r.items[2].f.length,0)});
test('versão English sem termos em português (só títulos de coluna)',()=>{
 const PT=/[ãõç]|\b(você|não|uma|dos|das|pela|pelo|escudos?|armaduras?|vantagem|salvaguarda|teste|magia|nível|dano)\b/i;
 for(const f of['adventuring-gear','house-rules','srd-rules','languages','expenses','tools']){const w=(o,p)=>{if(typeof o==='string'){if(!/^(regras\/pt)/.test(o)&&!p.includes('colunas')&&!p.includes('nota'))assert.ok(!PT.test(o),f+' '+p.join('.')+': '+o.slice(0,80))}else if(o&&typeof o==='object')for(const[k,v]of Object.entries(o))w(v,[...p,k])};w(JSON.parse(rd('regras/en/'+f+'.json')),[])}});
test('itens importados: versão em inglês própria e termos curtos',()=>{
 const r=IMP.parse(JSON.stringify([{nome:'Broquel',texto:'Um escudo.',campos:{Tipo:'Escudos',Custo:'5 PO'},en:{nome:'Buckler',texto:'A shield.'}},{nome:'Torre',texto:'Não tem.'},{nome:'Rope',texto:'Tie a knot.'}]),'Armaduras').items;
 assert.deepEqual(J(r.map(IMP.semEn)),[false,true,false]);const c=createContext({window:{I18N:{en:true}},TextEncoder});runInContext(rd('importar.js'),c);const e=J(c.window.IMP.loc(r[0]));
 assert.equal(e.name,'Buckler');assert.equal(e.text,'A shield.');assert.deepEqual(e.f,[['Tipo','Shield'],['Custo','5 GP']]);assert.equal(IMP.loc(r[0]).name,'Broquel')});
test('Biblioteca toda no sistema métrico, nos dois idiomas',()=>{
 const NU='(?:\\d|½|\\b(?:a|one|two|three|four|five|ten|half|fifth)\\b)',IM=new RegExp(NU+'[ -]?(?:of a |square |cubic )?(?:feet|foot|ft|pounds?|lbs?|miles?|inch(?:es)?|gallons?|pints?|quarts?|ounces?|oz|yards?|p[eé]s|libras?|milhas?|polegadas?|galões|onças?)(?![\\p{L}])','iu');
 for(const[f,en]of[['pt/equipamentos-de-aventura'],['pt/regras-da-casa'],['en/adventuring-gear',1],['en/house-rules',1],['pt/regras-srd'],['en/srd-rules',1],['pt/despesas'],['en/expenses',1],['pt/ferramentas'],['en/tools',1]]){let t=rd('regras/'+f+'.json');if(en)t=ctx.window.I18N.metric(t);const m=t.match(new RegExp('.{0,40}'+IM.source+'.{0,20}','iu'));assert.ok(!m,f+': '+(m&&m[0]))}
 const x=IMP.loc({k:'a',name:'A',text:'One pound of fungus; a 4-ounce vial; 1½ pints; half a cubic foot; 5 pés; 3 ounces of gold.',f:[['Peso','1/2 lb.']],rv:'none'});
 assert.equal(x.text,'0.5 kg of fungus; a 118-milliliter vial; 0.7 L; 0.014 m³; 1,5 m; 85 g of gold.');assert.equal(x.f[0][1],'0.2 kg');assert.equal(IMP.loc(x).text,x.text)});
test('Regras do SRD: 180 textos em cada língua, com os mesmos ids',()=>{
 const src=createContext({window:{I18N:{en:false}},document:{addEventListener(){}},console,location:{hash:''}});src.I18N=src.window.I18N;runInContext(rd('regras.js'),src);const RG=src.window.RG;
 const pt=rd('regras/pt/regras-srd.json'),en=ctx.window.I18N.metric(rd('regras/en/srd-rules.json'));
 assert.deepEqual(JSON.parse(pt).items.map(x=>[x.id,x.chapter,x.tag]),JSON.parse(en).items.map(x=>[x.id,x.chapter,x.tag]));assert.ok(!/½ by|\| 5 by 1\.5 m/.test(en));const e=RG._A['regras-srd'](JSON.parse(pt)).entries;
 assert.equal(e.length,RG.count('Regras'));assert.equal(new Set(e.map(x=>x.id)).size,180);assert.equal(e.filter(x=>x.tag==='Condition').length,15);assert.ok(e.every(x=>RG.md(x.md,{heads:x.heads}).length>30))});
test('Idiomas: 19 nas duas línguas, com os elementais só como Primordial',()=>{const en=JSON.parse(rd('regras/en/languages.json')).items,pt=JSON.parse(rd('regras/pt/idiomas.json')).items;
 for(const l of[en,pt]){const n=l.map(x=>x.item);assert.equal(n.length,19);assert.deepEqual(n,[...n].sort((a,b)=>a.localeCompare(b,'pt')));assert.ok(n.includes('Primordial')&&!n.some(x=>/Aquan|Auran|Ignan|Terran/.test(x)))}
 assert.deepEqual(pt.map(x=>x.id).sort(),en.map(x=>x.item.toLowerCase()).sort())});
test('Despesas do SRD: quatro páginas e preços conferidos nas duas línguas',()=>{const i=JSON.parse(rd('regras/en/expenses.json')).items,p=JSON.parse(rd('regras/pt/despesas.json')).items;assert.deepEqual(i.map(x=>x.item),['Lifestyle Expenses','Food, Drink, and Lodging','Hirelings','Spellcasting']);
 const t=i[1].text.replace(/ +/g,' ');for(const x of['| Comfortable | 8 SP |','| Wealthy | 2 GP |','| Aristocratic | 4 GP |','| Meal, Aristocratic | 6 SP |','| Ale (mug) | 4 CP |'])assert.ok(t.includes(x),x);assert.equal(i[0].text.match(/^### /gm).length,7);
 assert.deepEqual(p.map(x=>x.id),i.map(x=>x.item.toLowerCase().replace(/[^a-z0-9]+/g,'-')));
 /* mesmos números, na mesma ordem (o separador de milhar e o decimal mudam de vírgula para ponto e vice-versa) */
 const nums=s=>(s.match(/\d[\d.,]*\d|\d/g)||[]).map(x=>x.replace(/[.,]/g,''));i.forEach((x,k)=>assert.deepEqual(nums(p[k].text),nums(x.text),x.item))});
test('Ferramentas do SRD em português e libras fracionadas',()=>{
 const i=JSON.parse(rd('regras/pt/ferramentas.json')).items,e=JSON.parse(rd('regras/en/tools.json')).items;assert.equal(i.length,25);assert.equal(e.length,25);const t=i.find(x=>x.item==='Ferramentas de Ladrão');assert.equal(t.weight,'0,5 kg');assert.equal(t.cost,'25 PO');
 for(const g of["Artisan's Tools",'Other Tools']){const n=i.filter(x=>x.group===g).map(x=>x.item);assert.deepEqual(n,[...n].sort((a,b)=>a.localeCompare(b,'pt')));assert.equal(n.length,e.filter(x=>x.group===g).length)}
 assert.equal(ctx.window.I18N.metric('1 1/2 lb.'),'0.7 kg');assert.equal(IMP.loc({k:'a',name:'A',text:'| 1 0.227 kg |',f:[['Peso','1 1/2 lb.']]}).text,'| 0.7 kg |')});
test('scripts do index.html com a versão atual (senão: node tests/versao.mjs)',async()=>{
 const{versao,RX}=await import('./versao.mjs');const l=[...rd('index.html').matchAll(RX)];assert.ok(l.length>8);for(const m of l)assert.ok(m[0].includes('?v='+versao()+'"'),m[0])});
test('Classes: junta os pedaços, separa as subclasses e não perde texto',()=>{
 const src='# Ranger\n\nCategoria: Core\n\n---\n\nFar away.\n\n| CORE RANGER TRAITS |\n| --- |\n| **Primary Ability** | Dexterity and Wisdom |\n| **Hit Point Die** | D10 per Ranger level |\n\n# Becoming a Ranger …\n\n## As a Level 1 Ranger\n\n- Gain.\n\n# Ranger Class Features\n\n## Level 2: Deft Explorer\n\nThanks to your travels.\n\n**Languages:** You know two.\n\n## Ranger Subclasses\n\n| Name |\n| --- |\n| [Hunter](/ranger:hunter) |\n';
 const r=IMP.parseAll([['r.md',src]],'Classes').items;assert.deepEqual(J(r.map(x=>x.name)),['Ranger']);assert.match(r[0].text,/# Becoming a Ranger\n[\s\S]*# Ranger Class Features\n[\s\S]*\*\*Languages:\*\* You know two/);
 assert.equal(IMP.campo(r[0],'Atributo principal'),'Dexterity and Wisdom');assert.equal(IMP.campo(r[0],'Dado de vida'),'D10 per Ranger level');assert.match(IMP.loc(r[0]).text,/\| CORE RANGER TRAITS \|  \|\n\| --- \| --- \|/);
 const i=(name,text,f=[],rv='none')=>({k:IMP.key(name),name,text,f,rv});
 const cl=[i('[Hunter](/ranger:hunter)','',[['Tipo','Ranger Subclasses']]),i('Bard','Sing.'),i('Bard Class Features','## L1\n\nX'),i('Becoming a Bard …','Y'),i('Ranger Class Features','### Level 2: Deft Explorer\n\nThanks.\n\n### Next',[['Languages.','Two.']]),i('Ranger','R')];
 const o=IMP.organiza(cl,[]);assert.deepEqual(J(o.classes.map(x=>x.name)),['Bard','Ranger']);assert.equal(o.classes[0].text,'Sing.\n\n# Becoming a Bard\n\nY\n\n# Bard Class Features\n\n## L1\n\nX');assert.match(o.classes[1].text,/Thanks\.\n\n\*\*Languages\.\*\* Two\.\n\n### Next/);
 assert.deepEqual(J(o.subclasses),[{k:'hunter',name:'Hunter',text:'',f:[['Classe','Ranger']],rv:'none'}]);assert.equal(IMP.organiza(o.classes,o.subclasses).muda,false);
 const p=IMP.plan(IMP.parseAll([['h.md','# Hunter\n\nStalk.']],'Subclasses').items,o.subclasses,[]);assert.equal(p.mudam.length,1);assert.equal(IMP.campo(p.lista[0],'Classe'),'Ranger');assert.equal(p.lista[0].text,'Stalk.')});
test('Ranger: Expertise volta para Deft Explorer',()=>{
 const x={k:'ranger',name:'Ranger',text:'A\n\n## Level 2: Deft Explorer\n\nThanks.\n\n**Languages.** Two.\n\n## Level 20\n\nEnd.\n\n**Expertise.** Choose one.',f:[],rv:'none'};const o=IMP.organiza([x],[]);
 assert.equal(o.muda,true);assert.equal(o.classes[0].text,'A\n\n## Level 2: Deft Explorer\n\nThanks.\n\n**Expertise.** Choose one.\n\n**Languages.** Two.\n\n## Level 20\n\nEnd.');assert.equal(IMP.organiza(o.classes,[]).muda,false)});
test('mover entre módulos: repetido igual sai da origem, diferente fica',()=>{
 const i=(k,t)=>({k,name:k,text:t,f:[],rv:'none'});const r=IMP.move([i('a','1'),i('b','2'),i('c','3'),i('d','4')],[i('b','2'),i('c','x')],new Set(['a','b','c']));
 assert.deepEqual(J([r.de.map(x=>x.k),r.para.map(x=>x.k),r.movidos,r.repetidos,r.conflitos]),[['c','d'],['b','c','a'],1,1,['c']])});
test('Bugigangas em ordem de d100, começando no 00',()=>{
 const it=[['A','18'],['B','00'],['C','02'],['D','10'],['E','01']].map(([n,d])=>({k:n.toLowerCase(),name:n,text:'',f:[['Tipo','Trinkets'],['1d100',d]]}));
 const c=createContext({window:{I18N:{en:false},RGextra:x=>x==='Bugigangas'?it:[]},document:{addEventListener(){}},console,location:{hash:''}});c.I18N=c.window.I18N;runInContext(rd('regras.js'),c);
 const h=c.window.RG.catView('Bugigangas',{q:''});assert.deepEqual([...h.matchAll(/>([A-E])<\/a>/g)].map(m=>m[1]),['B','E','C','D','A']);assert.match(h,/<th>Nome<\/th><th>1d100<\/th>/)});
test('Subclasses agrupadas pela classe, em ordem alfabética',()=>{
 const it=[['Zeal','Bard'],['Abjurer','Wizard'],['Alchemist','Artificer'],['Dance','Bard']].map(([n,k])=>({k:n.toLowerCase(),name:n,text:n==='Dance'?'x':'',f:[['Classe',k]]}));
 const c=createContext({window:{I18N:{en:false},RGextra:x=>x==='Subclasses'?it:[]},document:{addEventListener(){}},console,location:{hash:''}});c.I18N=c.window.I18N;runInContext(rd('regras.js'),c);
 const h=c.window.RG.catView('Subclasses',{q:''});assert.deepEqual([...h.matchAll(/<h3 class="rgg">(\w+)|<h4>(\w+)/g)].map(m=>m[1]||m[2]),['Artificer','Alchemist','Bard','Dance','Zeal','Wizard','Abjurer'])});
test('pasta: só arquivos legíveis, com ou sem subpastas',()=>{
 const f=p=>({name:p.split('/').pop(),webkitRelativePath:p});const l=['P/b.md','P/a10.md','P/a2.md','P/img.png','P/.DS_Store','P/Sub/c.json','P/Sub/x.pdf','P/.git/z.md'].map(f);
 const r=IMP.daPasta(l,true);assert.deepEqual(J(r.lista.map(x=>x.name)),['a2.md','a10.md','b.md','c.json']);assert.deepEqual([r.subs,r.fora],[1,4]);
 const q=IMP.daPasta(l,false);assert.deepEqual(J(q.lista.map(x=>x.name)),['a2.md','a10.md','b.md']);assert.deepEqual([q.subs,q.fora],[1,2])});

test('medidas métricas do repositório já vêm arredondadas', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  for (const d of ['regras/pt', 'regras/en']) for (const f of readdirSync(d).filter(f => f.endsWith('.json'))) {
    const bad = readFileSync(`${d}/${f}`, 'utf8').match(/(?<![\d.,])\d+[.,](\d{2}|\d{3})\s?(kg|L)(?![a-z])/g);
    assert.equal(bad, null, `${d}/${f}: ${bad}`);
  }
});
