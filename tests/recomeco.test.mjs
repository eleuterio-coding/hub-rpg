// Recomeço da Biblioteca (2026-12-22): só Regras da Casa, Maldições e Equipamentos de Aventura têm conteúdo; a criação guarda a estrutura, sem regras.
// Execute com: node --test tests/recomeco.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
const root=new URL('../',import.meta.url);const rd=f=>readFileSync(new URL(f,root),'utf8');
const json=JSON.parse;const DOC={addEventListener(){}};
const ctx=createContext({window:{},document:DOC,console,location:{hash:''},localStorage:{getItem:()=>'pt'}});
ctx.I18N=ctx.window.I18N={en:false,json:async()=>({}),t:s=>s};
for(const f of['regras.js','criacao-dados.js','criacao.js'])runInContext(rd(f),ctx);
const{RG,CR,CRD}=ctx.window;

test('só há os arquivos dos sete módulos com conteúdo',()=>{
 assert.deepEqual(readdirSync(new URL('regras/pt/',root)).sort(),['despesas.json','equipamentos-de-aventura.json','ferramentas.json','idiomas.json','regras-da-casa.json','regras-srd.json']);
 assert.deepEqual(readdirSync(new URL('regras/en/',root)).sort(),['adventuring-gear.json','expenses.json','house-rules.json','languages.json','srd-rules.json','tools.json']);
 assert.deepEqual(readdirSync(new URL('regras/',root)).sort(),['README.md','en','pt']);
});
test('Regras da Casa abre em português e em inglês',()=>{
 for(const[a,f,n]of[['regras-da-casa','pt/regras-da-casa',11],['regras-da-casa','en/house-rules',11]])assert.equal(RG._A[a](json(rd(`regras/${f}.json`))).entries.length,n,f);
});
test('Equipamentos de Aventura: mesmo texto em inglês nas duas versões, em metros',()=>{
 const c=createContext({window:{},localStorage:{getItem:()=>'pt'}});runInContext(rd('i18n.js'),c);
 const pt=rd('regras/pt/equipamentos-de-aventura.json');assert.equal(JSON.parse(rd('regras/en/adventuring-gear.json')).items.length,JSON.parse(pt).items.length);
 const e=RG._A['equipamentos-de-aventura'](json(pt)).entries;assert.equal(e.length,RG.count('Equipamentos de Aventura'));
 assert.equal(new Set(e.map(x=>x.id)).size,e.length);assert.ok(e.every(x=>x.name&&x.weight&&x.cost&&x.fn));
});
test('os 21 cartões continuam, sem Encantos e Bênçãos',()=>{
 const m=rd('index.html').match(/const LIBCATS=(\[\[.*?\]\]);/)[1];const c=Array.from(runInContext(m,ctx),x=>x[0]);
 assert.equal(c.length,21);assert.ok(!c.includes('Encantos')&&!c.includes('Bênçãos'));
 assert.deepEqual([...c.filter(k=>RG.count(k))].sort(),['Comércio e Despesas','Equipamentos de Aventura','Ferramentas','Idiomas','Regras','Regras da Casa']);
});
test('a criação tem as tabelas de números; os textos vêm da Biblioteca',()=>{
 assert.equal(Object.keys(CRD.C).length,13);assert.equal(Object.keys(CRD.R).length,29);assert.ok(Object.keys(CRD.B).length>=18);
 assert.deepEqual(Array.from(CRD.HOUSE.featLv),[1,3,6,9,12,15,18,19]);
 const src=rd('criacao.js');assert.ok(src.includes("collection('hub_pub')")&&!src.includes('hub_rules'));
});
test('linhagens: o subtipo muda só o que é dele na raça mãe',()=>{
 const d=(race,sub,n=5)=>CR.derive({v:CR.V,g:'m',race,sub,levels:Array.from({length:n},()=>({c:'fighter',hpMode:'avg'})),cc:{},lc:{},base:{FOR:14,DES:12,CON:14,INT:10,SAB:12,CAR:10}});
 assert.equal(d('dwarf','std').hp,d('dwarf','duergar').hp+5);assert.equal(d('genasi','air').sp,10.5);assert.equal(d('genasi','water').swim,9);
 assert.ok(d('dwarf','mountain').P.arm.has('M'));assert.equal(d('dwarf','hill').hp,d('dwarf','std').hp);/* anão da colina e da montanha */
 {const x=d('dwarf','std');assert.equal(x.hpRows.reduce((a,y)=>a+y.v+y.con+y.bon.reduce((q,z)=>q+z[1],0),0),x.hp);assert.ok(x.hpRows.every(y=>y.bon.some(z=>z[1]===1)))}/* PV: cada fonte no seu nível */
 assert.equal(d('tortle').ac,17);assert.equal(d('locathah').ac,13);assert.equal(d('verdan','',4).size,'Pequeno');assert.equal(d('verdan').size,'Médio');
});
test('a criação calcula um guerreiro de nível 5 sem depender da rede',()=>{
 const b={v:CR.V,g:'m',levels:Array.from({length:5},()=>({c:'fighter',hpMode:'avg'})),cc:{},lc:{},base:{FOR:14,DES:12,CON:14,INT:10,SAB:12,CAR:10}};
 const d=CR.derive(b);assert.equal(d.lvl,5);assert.equal(d.hp,5*12);assert.equal(d.pb,3);
 assert.ok(CR.pending({...b,base:{...b.base,FOR:19}}).atributos,'a Regra da Casa 06 continua valendo');
});

test('criação: o motor oferece tudo o que as telas chamam', () => {
  const src = ['index.html', 'criacao-ui.js', 'criacao-ficha.js', 'criacao-mesa.js', 'ataques.js', 'itens.js', 'acoes.js'].map(f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n');
  const all = src + readFileSync(new URL('../criacao.js', import.meta.url), 'utf8');
  const used = new Set([...all.matchAll(/\bCR\.([A-Za-z_]\w*)/g)].map(m => m[1]));
  for (const n of used) assert.ok(new RegExp(`CR\\.${n}\\s*=(?!=)|[{,]\\s*${n}\\s*[:,}]`).test(all), 'CR.' + n + ' não está definido');
  for (const m of all.matchAll(/CR\.MODS\.(\w+)/g)) assert.ok(m[1] === 'all' || all.includes('MODS.' + m[1] + '='), 'MODS.' + m[1]);
});

test('ficha de mesa: tabela de coexistência da Concentração Expandida (Regra da Casa 02)', () => {
  const win = { CR: { esc: String, sg: String }, CRD: { AB: [], C: {} } };
  const c = createContext({ window: win, console });
  runInContext(rd('criacao-mesa.js'), c);
  const ok = (cats, lv) => win.CR.concOk(cats, lv);
  assert.equal(ok(['CM'], 1), true); assert.equal(ok(['CM', 'CL'], 4), false);
  assert.equal(ok(['CM', 'CL'], 5), true); assert.equal(ok(['CL', 'CL'], 5), true); assert.equal(ok(['CM', 'CL', 'CL'], 9), false);
  assert.equal(ok(['CZ', 'CL', 'CL'], 10), true); assert.equal(ok(['CM', 'CI'], 19), false);
  assert.equal(ok(['CM', 'CI'], 20), true); assert.equal(ok(['CM', 'CZ'], 20), true); assert.equal(ok(['CM', 'CM'], 20), false);
  assert.equal(ok(['CI', 'CZ'], 20), false); assert.equal(ok(['', 'CL'], 20), false);
});

test('só o mestre liga personagem a campanha, aventura ou sessão', () => {
  const m = rd('index.html').match(/const LINKS=\[[^\n]*\n[^\n]*linksFor=[^\n]*/)[0];
  for (const [gm, want] of [[false, 'velha||'], [true, 'nova|a|s']]) {
    const r = runInContext(m + ";Object.values(linksFor({campaign:'nova',adventure:'a',session:'s'},{campaign:'velha'})).join('|')",
      createContext({ asGM: () => gm }));
    assert.equal(r, want);
  }
  assert.ok(rd('criacao-ui.js').includes('x.gm?'));
  assert.ok(!/campaign:fm\.elements/.test(rd('index.html').replace(/type:'npc'[^\n]*/g, '').split('function saveQuickChar')[1].split('\n').slice(0, 3).join('')));
});

test('mestre mostra ou esconde cards, sem perder quem via', () => {
  const src = rd('index.html').match(/const isShown=[^\n]*\nfunction flipVis[^\n]*/)[0];
  const r = runInContext(src + `;const a=flipVis({reveal:['p1']});const b=flipVis(a);const c=flipVis({reveal:'none'});
    JSON.stringify([a.reveal,b.reveal,'revWas' in b,c.reveal,flipVis(c).reveal])`, createContext({}));
  assert.equal(r, JSON.stringify(['none', ['p1'], false, 'all', 'none']));
  assert.ok(rd('index.html').includes('!f.on||e.cbHide'));
});

test('raça dá o idioma nativo sem gastar as duas escolhas', () => {
  const d = rd('criacao-dados.js'), src = rd('criacao.js').match(/function natLangs[\s\S]*?\n return[^\n]*/)[0];
  const w = { window: {} }; runInContext(d, createContext(w));
  const { R, LANGS, RARE } = w.window.CRD;
  const f = runInContext(src + ';natLangs', createContext({ R, LANGS, RARE }));
  const j = b => JSON.stringify(f(b));
  assert.equal(j({ race: 'elf', sub: 'high' }), '["Elvish"]');
  assert.equal(j({ race: 'elf', sub: 'drow' }), '["Elvish","Undercommon"]');
  assert.equal(j({ race: 'human' }), '[]');
  assert.equal(j({ race: 'tiefling', sub: 'infernal' }), '["Infernal"]');
  assert.equal(j({ race: 'gith', sub: 'zerai' }), '["Gith"]');
  assert.equal(j({ race: 'kalashtar' }), '["Quori"]');
  assert.equal(j({ race: 'harengon' }), '["Sylvan"]');
  assert.equal(j({ race: 'owlin' }), '["Sylvan"]');
});

test('a lista de idiomas recebe uma lista (um Set travava o passo Raça)', () => {
  assert.ok(!/langOpts\(new Set/.test(rd('criacao-ui.js')));
  const src = rd('criacao-ui.js').match(/const langOpts=[^\n]*/)[0];
  const f = runInContext(src + ';langOpts', createContext({ LANGS: [['Common'], ['Elven'], ['Druidic'], ['Orc']], CR: { langN: x => x } }));
  assert.equal(JSON.stringify(f(['Elven']).map(o => [o[0], o[2]])), '[["Elven",true],["Orc",false]]');
});

test('PV de personagem sempre no máximo (Regra da Casa 09)', () => {
  const src = rd('criacao.js');
  assert.ok(src.includes("t.i===0||b.kind!=='npc'?hd:"));
});

test('Raças: página de wiki com abas por livro é uma raça só', () => {
  const c = createContext({ window: {}, console });
  runInContext(rd('importar.js'), c);
  const md = n => `# ${n}\n\nGrupo: 5e_Exotic_Lineages\n\n---\n\n[Fold](javascript:;)[Unfold](javascript:;)\n\nTable of Contents\n\n[Livro A](#toc0)\n\n# Livro A\n\n* **Speed.** 30 feet.\n\n# Livro B\n\nBetween 5 and 6 feet tall.\n`;
  const r = c.window.IMP.parseAll([['a.md', md('Aarakocra')], ['b.md', md('Goliath')]], 'Raças');
  assert.equal(JSON.stringify(r.items.map(x => x.name)), '["Aarakocra","Goliath (5e)"]');
  assert.ok(r.items[0].text.includes('## Livro A') && r.items[0].text.includes('## Livro B'));
  assert.ok(r.items[0].text.includes('1,5 and 1,8 m') && !r.items[0].text.includes('Table of Contents'));
});

test('criação: perícia obrigatória tira a escolha repetida dos outros passos',()=>{
 const bg=CR.bg;CR.bg=()=>({sk:['perc','atle'],n:['X'],at:[]});
 const b={v:CR.V,bg:'x',race:'elf',sub:'drow',levels:[{c:'fighter'}],cc:{fighter:{sk:['atle','intu']}},rc:{sk:['perc']},lc:{},bc:{}};
 CR.applyMandatory(b);
 assert.deepEqual(Array.from(b.cc.fighter.sk),['intu']);assert.deepEqual(Array.from(b.rc.sk),[]);assert.deepEqual(Array.from(b.moved['cc.fighter.sk']),['atle']);
 assert.equal(CR.bgOverlap(b).length,0);assert.equal(CR.bgOverlap({...b,race:'tabaxi',sub:''}).length,1);
 CR.bg=bg;
});
