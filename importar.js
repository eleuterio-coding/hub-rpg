/* Importação de itens da Biblioteca (só a lógica; as telas ficam no index.html).
   Os itens de um módulo ficam juntos em pacotes, para gastar pouca cota do Firestore:
   hub_gm/imp-<módulo>-<n> = {type:'pack', cat, i, data: JSON de [{k,name,text,f:[[campo,valor]],rv}]}
   rv: 'none' (só o mestre), 'all' (todos os jogadores) ou lista de UIDs. Para os jogadores vai só a parte liberada, sem rv. */
(function(){
'use strict';
/* módulos com o botão ligado: '*' = todos (desde 2026-12-22), ou uma lista de nomes */
const ON='*';
const CAMPOS={'Antecedentes':['Atributos','Talento','Perícias','Ferramentas','Equipamento'],'Armaduras':['Tipo','CA','Força','Furtividade','Peso','Custo'],'Armas':['Tipo','Dano','Propriedades','Maestria','Peso','Custo'],'Bugigangas':['d100'],'Classes':['Dado de vida','Atributo principal','Salvaguardas','Armas','Armaduras'],'Comércio e Despesas':['Tipo','Custo'],'Equipamentos de Aventura':['Peso','Custo'],'Ferramentas':['Atributo','Peso','Custo'],'Idiomas':['Falantes','Alfabeto'],'Itens Mágicos':['Tipo','Raridade','Sintonização'],'Maestrias de Arma':['Armas'],'Magias':['Nível','Escola','Tempo de conjuração','Alcance','Componentes','Duração','Classes'],'Monstros':['Tipo','Tamanho','CA','PV','Deslocamento','ND'],'Montarias e Veículos':['Tipo','Deslocamento','Capacidade','Custo'],'Raças':['Tamanho','Deslocamento','Tipo'],'Regras':['Assunto'],'Subclasses':['Classe'],'Talentos':['Categoria','Pré-requisito'],'Maldições':['Efeito','Ritual de quebra'],'Regras da Casa':['Aplicação'],'Venenos':['Tipo','CD','Custo']};
const MAXI=3000,MAXT=60000,PACK=200000;
const flat=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const key=s=>flat(s).replace(/[’'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
const size=s=>new TextEncoder().encode(s).length;
/* título da coluna de nomes: vale em qualquer módulo (NOME) ou só naquele (NMOD) */
const NMOD={'Armaduras':['armor','armadura','shield','escudo'],'Armas':['weapon','arma'],'Antecedentes':['background','antecedente'],'Bugigangas':['trinket','bugiganga'],'Classes':['class','classe'],'Comércio e Despesas':['service','servico','goods','mercadoria','expense','despesa'],'Equipamentos de Aventura':['gear','equipamento'],'Ferramentas':['tool','ferramenta'],'Idiomas':['language','idioma'],'Itens Mágicos':['magic item','item magico'],'Maestrias de Arma':['mastery','mastery property','property','maestria','propriedade'],'Magias':['spell','spell name','magia'],'Monstros':['monster','creature','monstro','criatura'],'Montarias e Veículos':['mount','vehicle','ship','montaria','veiculo'],'Raças':['race','species','raca','raça'],'Regras':['rule','regra'],'Subclasses':['subclass','subclasse'],'Talentos':['feat','talento'],'Maldições':['curse','maldicao'],'Venenos':['poison','veneno']};
const NOME=['nome','name','item'],TEXTO=['texto','text','descricao','description','funcao','function','efeito completo'];
const SIN={weight:'Peso',cost:'Custo',price:'Custo',type:'Tipo',level:'Nível',school:'Escola',range:'Alcance',components:'Componentes',duration:'Duração','casting time':'Tempo de conjuração',rarity:'Raridade',category:'Categoria','ability scores':'Atributos',feat:'Talento','skill proficiencies':'Perícias','tool proficiency':'Ferramentas','tool proficiencies':'Ferramentas',equipment:'Equipamento','armor class (ac)':'CA','armor class':'CA',ac:'CA','bonus na ca':'CA',strength:'Força','forca necessaria':'Força',stealth:'Furtividade','treinamento necessario':'Treinamento'};
/* na versão English os títulos de coluna ficam em português; dentro do texto do item, o nome do campo vai em inglês */
const EN={'Nome':'Name','Função':'Function','Peso':'Weight','Custo':'Cost','Tipo':'Type','Nível':'Level','Escola':'School','Alcance':'Range','Componentes':'Components','Duração':'Duration','Tempo de conjuração':'Casting Time','Raridade':'Rarity','Categoria':'Category','Atributos':'Ability Scores','Talento':'Feat','Perícias':'Skill Proficiencies','Ferramentas':'Tool Proficiency','Equipamento':'Equipment','CA':'AC','Força':'Strength','Furtividade':'Stealth','Treinamento':'Training','Maestria':'Mastery','Descrição':'Description','Efeito':'Effect','Ritual de quebra':'Breaking Ritual'};
const label=k=>window.I18N&&window.I18N.en&&EN[k]||k;
/* REGRA (Rafael, 2026-12-22): nenhum termo em português no conteúdo da versão English. Cada item pode trazer "en"
   ({name,text,f}); os termos curtos abaixo são trocados mesmo sem isso. */
const TERMOS={'escudo':'Shield','escudos':'Shield','broquel':'Buckler','escudo padrão':'Standard Shield','escudo torre':'Tower Shield','contra-atacar':'Counterattack','repelir':'Repel','firmar-se':'Brace','desvantagem':'Disadvantage','varia':'Varies','armadura leve':'Light Armor','armadura média':'Medium Armor','armadura pesada':'Heavy Armor'};
const termo=s=>TERMOS[s.trim().toLowerCase()]||s.replace(/(\d)\s?(PO|PP|PC|PL|PE)\b/g,(m,a,b)=>a+' '+{PO:'GP',PP:'SP',PC:'CP',PL:'PP',PE:'EP'}[b]);
const emPt=s=>/[ãõç]|\b(você|não|uma|umas|dos|das|pela|pelo|escudos?|armaduras?|desvantagem|vantagem|com|quando)\b/i.test(s);
/* medidas sempre em sistema métrico, nos dois idiomas, inclusive em itens gravados antes de uma conversão nova */
const LOC=new WeakMap();
function loc(x){let r=LOC.get(x);if(!r){const y=locId(x);const eng=!!(window.I18N&&window.I18N.en),po=s=>window.PO?window.PO.txt(s,eng):s;r={...y,name:unlink(y.name),text:po(tabelas(metric(y.text))),f:y.f.map(([k,v])=>[k,po(metric(v))])};LOC.set(x,r)}return r}
function locId(x){if(!(window.I18N&&window.I18N.en))return x;const e=x.en||{};return{...x,name:e.name||termo(x.name),text:e.text||x.text,f:e.f||x.f.map(([k,v])=>[k,termo(v)])}}
const semEn=x=>{const e=x.en||{};return emPt([e.name||termo(x.name),e.text||x.text,...(e.f||x.f).map(q=>termo(q[1]))].join('\n').replace(/^.*\|.*\n(?=\s*\|?\s*:?-{3,})/gm,''))};
const unlink=s=>s.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
const metric=s=>{s=s.replace(/\b1 0\.227 kg\b/g,'0.7 kg').replace(/\b(\d+) 1\/2(?=\s?(?:lbs?|pounds?|ft|feet|foot)\b)/gi,'$1.5').replace(/(\d+(?:,\d+)?)\s?pés(?![\p{L}])/giu,(m,a)=>(Math.round(parseFloat(a.replace(',','.'))*300)/1000).toLocaleString('pt-BR')+' m').replace(/(\d+)½/g,'$1.5').replace(/(^|[^\d/])1\/2(?=\s?(?:lbs?|pounds?|ft|feet|foot)\b)/gi,'$10.5');return window.I18N&&window.I18N.metric?window.I18N.metric(s):s};
const val=v=>v==null?'':Array.isArray(v)?v.map(val).filter(Boolean).join(', '):typeof v==='object'?null:metric(String(v).trim());
/* tabela em Markdown: a primeira linha de títulos diz o que é cada coluna */
function mdRows(t,cat,any){
 const nomes=NOME.concat(NMOD[cat]||[]);
 const cells=l=>{const c=[];let cur='';const s=l.trim().replace(/^\|/,'').replace(/\|$/,'');for(let i=0;i<s.length;i++){if(s[i]==='\\'&&s[i+1]==='|'){cur+='|';i++}else if(s[i]==='|'){c.push(cur.trim());cur=''}else cur+=s[i]}c.push(cur.trim());return c};
 const ls=t.split(/\r?\n/),out=[];
 for(let i=1;i<ls.length;i++){if(!/^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*(:?-{3,}:?)?\s*$/.test(ls[i])||!ls[i-1].includes('|'))continue;
  const hd=cells(ls[i-1]);let ni=hd.findIndex(x=>nomes.includes(flat(x)));if(ni<0){if(!any)continue;ni=0}
  if(hd.length===1&&!any)continue;
  /* subtítulo (## ou negrito) logo acima da tabela vira o Tipo, se ela não tiver essa coluna */
  let u=i-2;while(u>=0&&!ls[u].trim())u--;const g=u>=0&&(ls[u].match(/^#{2,6}\s+(.+)$/)||ls[u].match(/^\s*\*\*([^*]+)\*\*\s*$/));const tipo=g&&!hd.some(x=>/^(tipo|type|categoria|category)$/.test(flat(x)))?g[1].trim():'';
  for(let j=i+1;j<ls.length&&ls[j].includes('|');j++){const c=cells(ls[j]).map(unlink);if(c.length!==hd.length){out.push({_erro:`linha ${j+1}: tem ${c.length} colunas e o título tem ${hd.length}`});continue}
   const o=[['nome',c[ni]]];if(tipo)o.push(['Tipo',tipo]);hd.forEach((x,k)=>{if(k!==ni&&x)o.push([x,c[k]])});out.push({_p:o})}}
 return out}
/* página em Markdown: cada título "# Nome" é um item; linhas "**Campo:** valor" viram campos e o resto é o texto */
function mdPages(t){return t.split(/^#[ \t]+/m).slice(1).map(s=>{const ls=s.split(/\r?\n/),o=[['nome',unlink(ls[0]).replace(/[*_#]/g,'').trim()]],tx=[];let topo=true;
 for(const l of ls.slice(1)){if(/^\s*(#|\|)/.test(l))topo=false;const m=topo&&!/^\s*\*\*[^*]*\.:?\*\*/.test(l)&&(l.match(/^\s*\*\*([^*:]{1,60}):\*\*\s*(\S.*)$/)||l.match(/^\s*\*\*([^*:]{1,60})\*\*:\s*(\S.*)$/)||l.match(/^(Categoria|Category):\s*(\S.*)$/));if(m)o.push([m[1].trim(),unlink(m[2]).trim()]);else if(!/^\s*-{3,}\s*$/.test(l))tx.push(unlink(l).trimEnd())}
 const x=tx.join('\n').replace(/\n{3,}/g,'\n\n').trim();if(x)o.push(['texto',x]);return{_p:o}}).filter(x=>x._p.length>1)}
/* nestes módulos cada página é um item; tabela dentro da página faz parte do texto */
const PAGINAS=['Antecedentes','Classes','Subclasses','Monstros','Raças','Regras','Talentos'];
/* arquivo com tabelas de itens e regras: "**Nome.** texto" vira o texto do item; páginas com texto próprio entram como regras */
function mdMix(src,cat){
 const pages=mdPages(src),rows=PAGINAS.includes(cat)&&pages.length?[]:mdRows(src,cat);if(!rows.length)return pages.length?pages:mdRows(src,cat,true);
 const def=[...src.matchAll(/^\*\*([^*\n]{1,60})[.]\*\*[ \t]+(\S.*)$/gm)].map(m=>[m[1].trim(),m[2].trim()]);
 for(const r of rows){if(!r._p||r._p.some(p=>TEXTO.includes(flat(p[0]))))continue;const k=key(r._p[0][1]);const d=def.find(x=>key(x[0])===k)||def.find(x=>key(x[0]).endsWith('-'+k));if(d){r._p[0][1]=d[0];r._p.push(['texto',unlink(d[1])])}}
 const prosa=p=>{const t=p._p.find(x=>x[0]==='texto');return t&&t[1].split('\n').some(l=>l.trim()&&!/^\s*(\||#)/.test(l))};
 return rows.concat(pages.filter(prosa))}
/* página copiada de wiki com abas por livro (Raças): é uma raça só, e cada livro vira um subtítulo.
   Sem isso cada livro virava um "item" e, como o mesmo livro aparece em várias raças, um texto apagava o outro */
const RACAS24=['aasimar','changeling','dragonborn','dwarf','elf','gnome','goliath','halfling','human','kalashtar','khoravar','orc','shifter','tiefling','warforged'];
const pes=n=>String(Math.round(n*3)/10).replace('.',',');
function wiki(src){src=src.replace(/\b(\d+)(\s*(?:and|to|-|–)\s*)(\d+) feet\b/g,(m,a,s,b)=>pes(+a)+s+pes(+b)+' m');
 if(!/^Grupo: /m.test(src))return src;const g=(src.match(/^Grupo: *(.+)$/m)||[])[1]||'';
 src=src.replace(/^\[Fold\].*$|^Table of Contents[ \t]*$|^\[[^\]\n]+\]\(#toc\d+\)[ \t]*$|^FoldUnfold[ \t]*$/gm,'');
 let n=0;return src.replace(/^# (.+)$/gm,(m,t)=>n++?'## '+t:'# '+(/^5e/i.test(g)&&RACAS24.includes(key(t))?t.trim()+' (5e)':t))}
function parse(src,cat){
 const erros=[],items=[],seen=new Map();src=String(src).replace(/^\uFEFF/,'');let arr;
 if(/^\s*[\[{]/.test(src)){let d;try{d=JSON.parse(src)}catch(e){return{items,erros:['O arquivo não é um JSON válido: '+e.message]}}
  if(!Array.isArray(d)){const m=d.modulo||d.module;if(m&&key(m)!==key(cat)&&key(m)!==key(catN(cat)))return{items,erros:[`Este arquivo é do módulo "${m}", e você está em "${catN(cat)}".`]};arr=d.itens||d.items}else arr=d}
 else arr=mdMix(cat==='Raças'?wiki(src):src,cat);
 if(!Array.isArray(arr)||!arr.length)return{items,erros:['Não encontrei itens. O arquivo precisa ser um JSON como o do modelo uma tabela em Markdown ou uma página em Markdown com o nome do item no título.']};
 if(arr.length>MAXI)return{items,erros:[`O arquivo tem ${arr.length} itens; o limite é ${MAXI} por vez.`]};
 arr.forEach((x,i)=>{const at=`item ${i+1}`;if(x&&x._erro){erros.push(x._erro);return}if(!x||typeof x!=='object'||Array.isArray(x)){erros.push(at+': formato inválido');return}
  let name='',text='',en=null,de='',por='';let f=[];const add=(k,v)=>{const n=flat(k);if(n==='_ajuda')return;v=val(v);if(v===null){erros.push(`${at}: o campo "${k}" precisa ser texto`);return}if(NOME.includes(n)){name=name||v;return}if(TEXTO.includes(n)){text=text||v;return}if(!v||/^[-—–]$/.test(v))return;const l=(SIN[n]||String(k).trim()).slice(0,60);if(!f.some(q=>flat(q[0])===flat(l)))f.push([l,v])};
  const ler=o=>{for(const[k,v]of o._p||Object.entries(o)){if(k==='_traducao_de'){if(o===x)de=String(v);continue}if(k==='_por'){if(o===x)por=String(v);continue}if(k==='en'&&v&&typeof v==='object'){if(o===x)en=v;continue}if(/^(campos|fields)$/i.test(k)&&v&&typeof v==='object'&&!Array.isArray(v))for(const[a,b]of Object.entries(v))add(a,b);else add(k,v)}};ler(x);
  const k=key(name);if(!k){erros.push(at+': sem nome');return}if(name.length>200){erros.push(`${at}: nome longo demais`);return}
  if(text.length+f.reduce((a,q)=>a+q[1].length,0)>MAXT){erros.push(`${name}: passa de ${MAXT} caracteres`);return}
  const it={k,name,text,f};if(en){name='';text='';f=[];ler(en);if(name||text||f.length){it.en={name,text,f:f.length?f:null};if(key(name))it.k=key(name)}}/* item traduzido é o mesmo item: a chave vem do nome em inglês */
  if(cat==='Itens Mágicos')limpaMagico(it);
  if(de&&key(de)){it.de=de;it.k=key(de)}
  if(por)it.por=por;/* tradução de tabela de rolagem: acha o original pelo número do dado */
  if(seen.has(it.k)){erros.push(`${it.name}: repetido no arquivo; valeu o primeiro`);return}seen.set(it.k,1);if(it.text.length+(it.en?it.en.text.length:0)>MAXT){erros.push(`${it.name}: passa de ${MAXT} caracteres`);return}items.push(it)});
 return{items,erros}}
/* Itens Mágicos (regra do Rafael, 2026-12-27): sem "Raridade/Aba", "Fonte", "Source" nem exigência de sintonização;
   o tipo e a raridade saem da linha em itálico e viram campos, para não aparecerem duas vezes */
const MTIPO={'weapon':'Arma','wondrous item':'Item Maravilhoso','wand':'Varinha','ring':'Anel','armor':'Armadura','potion':'Poção','scroll':'Pergaminho','staff':'Cajado','rod':'Bastão'};
const MRAR=s=>s.replace(/very rare/gi,'\u0001').replace(/uncommon/gi,'Incomum').replace(/common/gi,'Comum').replace(/rare\b/gi,'Raro').replace(/\u0001/g,'Muito Raro').replace(/legendary/gi,'Lendário').replace(/artifact/gi,'Artefato').replace(/(rarity )?varies/gi,'Varia').replace(/,? or /g,' ou ');
function limparTexto(t){const ls=String(t||'').replace(/\r/g,'').split('\n').filter(l=>!/^\s*\**(Raridade\/Aba|Raridade|Fonte|Source)\**\s*:/i.test(l));let head='';
 const i=ls.findIndex(l=>/^\s*\*?[^*|]{3,60}, [^*|]*(Common|Uncommon|Rare|Legendary|Artifact|Varies|Comum|Incomum|Raro|Lend[aá]rio|Artefato|Varia)[^*|]*\*?\s*$/i.test(l));
 if(i>=0&&ls.slice(0,i).filter(l=>l.trim()).length===0)head=ls.splice(i,1)[0].replace(/^\s*\*|\*\s*$/g,'');
 return{text:ls.join('\n').replace(/\s*\((Requires Attunement|Requer Sintonização)[^()]*(\([^)]*\))?[^()]*\)/gi,'').replace(/\n{3,}/g,'\n\n').trim(),head:head.replace(/\s*\((requires attunement|requer sintonização)[\s\S]*$/i,'').trim()}}
function limpaMagico(it){const quem=String(it.text).match(/\((?:Requires Attunement|Requer Sintonização) (?:by|por) (?:an? |um |uma )?([^()]*?)\)/i);
 const r=limparTexto(it.text);it.text=r.text;if(quem&&!it.f.some(q=>flat(q[0])==='restricao'))it.f.push(['Restrição',quem[1].trim()]);
 it.f=it.f.filter(q=>!/^(fonte|source|sintonizacao|attunement|raridade\/aba)$/.test(flat(q[0]))).map(([k,v])=>[k,v.replace(/_/g,' ')]);
 if(it.en&&it.en.text)it.en.text=limparTexto(it.en.text).text;
 const m=r.head.match(/^([^,(]+)(?:\((.*)\))?\s*,\s*(.+)$/);if(!m)return;const ty=m[1].trim(),base=(m[2]||'').trim(),rar=m[3].trim().replace(/_/g,' ');
 const tem=k=>it.f.some(q=>flat(q[0])===k),en=[],add=(k,pt,v)=>{if(v&&!tem(flat(k))){it.f.push([k,pt]);en.push([k,v])}};
 add('Tipo',MTIPO[flat(ty)]||ty,ty);add('Base',base,base);add('Raridade',MRAR(rar),rar);
 if(!it.en&&en.length)it.en={name:'',text:'',f:en}}
/* ---------- Classes e Subclasses ---------- */
const CLASSES=['Artificer','Barbarian','Bard','Cleric','Druid','Fighter','Monk','Paladin','Ranger','Rogue','Sorcerer','Warlock','Wizard'];
const TRACOS=[['primary ability','Atributo principal'],['hit point die','Dado de vida'],['saving throw proficiencies','Salvaguardas']];
const campo=(x,k)=>{const p=x.f.find(q=>flat(q[0])===flat(k));return p?p[1]:''};
/* "Bard" + "Becoming a Bard …" + "Bard Class Features" = uma classe só, com tudo na ordem do livro */
function juntaClasses(l){
 const by=new Map(l.map(x=>[x.k,x])),fora=new Set(),out=new Map();
 for(const x of l){const n=(x.name.match(/^(.+?) Class Features$/i)||x.name.match(/^Becoming an? (.+?)\s*(?:…|\.{3})?$/i)||[])[1];if(!n)continue;const k=key(n);if(k===x.k)continue;
  fora.add(x.k);if(!out.has(k))out.set(k,{n,p:[]});out.get(k).p.push(x)}
 const res=[];const feito=new Set();
 const add=(k,b,g)=>{if(feito.has(k))return;feito.add(k);const p=(g?g.p:[]).slice().sort((a,c)=>/^Becoming/i.test(c.name)-/^Becoming/i.test(a.name));
  let text=b?b.text:'';const f=b?b.f.slice():[];
  for(const q of p){let t=q.text;for(const[c,v]of q.f){const ln='**'+c.replace(/\.$/,'')+'.** '+v,de=t.match(/Deft Explorer[ \t]*\n+[^\n]+/);t=de&&/^Languages/i.test(c)?t.replace(de[0],()=>de[0]+'\n\n'+ln):t+'\n\n'+ln}
   text+=(text?'\n\n':'')+'# '+q.name.replace(/\s*(…|\.{3})$/,'')+'\n\n'+t}
  for(const m of text.matchAll(/^\|\s*\*\*(.+?)\*\*\s*\|\s*(.+?)\s*\|\s*$/gm)){const r=TRACOS.find(z=>z[0]===flat(m[1]));if(r&&!f.some(q=>q[0]===r[1]))f.push([r[1],unlink(m[2])])}
  const rs=[b,...p].filter(Boolean).map(x=>x.rv);const rv=rs.every(r=>JSON.stringify(r)===JSON.stringify(rs[0]))?rs[0]:'none';
  const r={k,name:b?b.name:g.n,text,f};if(rv!==undefined)r.rv=rv;if(b&&b.en)r.en=b.en;if(b&&b.de)r.de=b.de;res.push(r)};
 for(const x of l){if(fora.has(x.k)){const k=[...out].find(([,g])=>g.p.includes(x))[0];add(k,by.get(k),out.get(k))}else if(out.has(x.k)||CLASSES.some(c=>key(c)===x.k))add(x.k,x,out.get(x.k));else res.push(x)}
 return res}
/* em Subclasses, "Classe" diz de qual classe ela é */
function daClasse(x){if(campo(x,'Classe'))return x;const i=x.f.findIndex(q=>/^(tipo|categoria)$/.test(flat(q[0]))&&CLASSES.some(c=>new RegExp('\\b'+c+'\\b','i').test(q[1])));if(i<0)return x;
 const f=x.f.slice();f.splice(i,1);f.unshift(['Classe',CLASSES.find(c=>new RegExp('\\b'+c+'\\b','i').test(x.f[i][1]))]);return{...x,f}}
/* a leitura antiga tirava "Expertise" e "Languages" de dentro de Deft Explorer (Ranger): volta para o lugar */
function deft(x){const m=x.text.match(/\n+(\*\*Expertise[.:]*\*\*[^\n]+)\s*$/),d=x.text.match(/Deft Explorer[ \t]*\n+[^\n]+/);if(x.k!=='ranger'||!m||!d)return x;const t=x.text.slice(0,m.index);return{...x,text:t.replace(d[0],()=>d[0]+'\n\n'+m[1])}}
/* arruma o que já está gravado em Classes: junta os pedaços e separa as subclasses. Nada é apagado: devolve null se perder algum item */
function organiza(cl,sub){
 const ehSub=x=>/ Subclasses?$/i.test(campo(x,'Tipo')),limpa=x=>{const name=unlink(x.name);return name===x.name?x:{...x,name,k:key(name)}};
 const vai=cl.filter(ehSub).map(limpa).map(daClasse),fica=juntaClasses(cl.filter(x=>!ehSub(x)).map(limpa)).map(deft);
 const by=new Map(sub.map(x=>[x.k,x]));let novas=0;
 for(const x of vai){const o=by.get(x.k);if(!o){by.set(x.k,x);novas++}else if(!o.text&&x.text)by.set(x.k,{...x,rv:o.rv});else if(!campo(o,'Classe'))by.set(x.k,{...o,f:[['Classe',campo(x,'Classe')],...o.f]})}
 const az=(a,b)=>a.name.localeCompare(b.name,'en');const classes=fica.sort(az),subclasses=[...by.values()].sort(az);
 const txt=[...classes,...subclasses].map(x=>x.text).join('\n').replace(/\s+/g,'');
 for(const x of cl){const partes=x.text.split(/\n+/).map(t=>t.replace(/\s+/g,'')).filter(Boolean);if(partes.some(t=>!txt.includes(t)))return null}
 return{classes,subclasses,movidas:vai.length,novas,juntas:cl.length-vai.length-classes.length,muda:vai.length>0||classes.length!==cl.length||classes.some(x=>!cl.some(o=>o.k===x.k&&o.text===x.text))}}
/* pasta escolhida: só os arquivos que dá para ler, em ordem; subpastas entram ou não, e nunca viram item */
function daPasta(files,sub){const ok=[],r={fora:0,subs:0};for(const f of files){const p=(f.webkitRelativePath||f.name).split('/');const fundo=p.length>2;if(p.some(x=>x.startsWith('.'))||!/\.(json|md|markdown|txt)$/i.test(f.name)){if(!fundo||sub)r.fora++;continue}if(fundo)r.subs++;if(fundo&&!sub)continue;ok.push(f)}
 r.lista=ok.sort((a,b)=>(a.webkitRelativePath||a.name).localeCompare(b.webkitRelativePath||b.name,'pt',{numeric:true}));return r}
/* vários arquivos de uma vez */
function parseAll(files,cat){const items=[],erros=[],seen=new Set();for(const[n,t]of files){const r=parse(t,cat);for(const e of r.erros)erros.push(files.length>1?n+': '+e:e);for(const x of r.items){if(seen.has(x.k)){erros.push(`${x.name}: repetido em outro arquivo; valeu o primeiro`);continue}seen.add(x.k);items.push(x)}}return{items:cat==='Classes'?juntaClasses(items):cat==='Subclasses'?items.map(daClasse):items,erros}}
const same=(a,b)=>JSON.stringify([a.name,a.text,a.f,a.en||0])===JSON.stringify([b.name,b.text,b.f,b.en||0]);
/* compara com o que já existe; quem já foi importado é atualizado e mantém a visibilidade */
/* tabela com título de uma coluna e linhas de duas ou mais: completa o título */
function tabelas(t){if(!/^\s*\|/m.test(t))return t;const ls=t.split('\n'),n=l=>l.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).length;
 for(let i=1;i<ls.length;i++){if(!/^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(ls[i])||!/^\s*\|/.test(ls[i-1]))continue;let m=0;for(let j=i+1;j<ls.length&&/^\s*\|/.test(ls[j]);j++)m=Math.max(m,n(ls[j]));const h=n(ls[i-1]),d=m-n(ls[i]);if(d>0){ls[i]=ls[i].trimEnd()+' --- |'.repeat(d);if(m>h)ls[i-1]=ls[i-1].trimEnd()+'  |'.repeat(m-h)}}
 return ls.join('\n')}
/* quem vê um item novo (regra do Rafael, 2026-12-27): tudo é visível aos jogadores, menos Maldições e a Lágrima de Letargia */
const rvNovo=(cat,k)=>!cat||cat==='Maldições'||(cat==='Venenos'&&(k==='tear-of-lethargy'||k==='lagrima-de-letargia'))?'none':'all';
/* medidas que chegam na importação já entram arredondadas: uma casa, inteiro a partir de 100 (pedido do Rafael, 2026-12-27) */
const MED=/(?<![\d.,])(\d+(?:[.,]\d+)*)([\s\u00a0-]?)(kg|quilogramas?|quilos?|kilograms?|km|quil[oô]metros?|cm|mm|m(?!\p{L})|metros?|meters?|L(?!\p{L})|litros?|liters?)([²³]?)(?!\p{L})/gu;
const arred=(s,en)=>s.replace(MED,(all,num,sp,u,pw,i)=>{const p=num.split(/[.,]/);if(p.length===1)return all;const last=p[p.length-1],sep=num[num.length-last.length-1];
 if(p.length===2&&sep===(en?',':'.')&&last.length===3&&(en||(u==='m'&&/^(000|600)$/.test(last))))return all;if(en&&sep===',')return all;if(!en&&sep==='.'&&last.length===3&&s.slice(Math.max(0,i-4),i)==='até ')return all;
 const d=+(p.slice(0,-1).join('')+'.'+last),v=pw&&d<0.1?d:d>=100?Math.round(d):Math.round(d*10+1e-9)/10;return v.toLocaleString(en?'en-US':'pt-BR',{maximumFractionDigits:3})+sp+u+pw});
const arredItem=(x,en)=>{const r={...x};if(typeof r.text==='string')r.text=arred(r.text,en);if(r.f)r.f=r.f.map(([k,v])=>[k,typeof v==='string'?arred(v,en):v]);if(r.en)r.en=arredItem(r.en,true);return r};
function plan(items,cur,fixos,cat){
 const fx=new Set((fixos||[]).map(key)),by=new Map(cur.map(x=>[x.k,x])),r={novos:[],mudam:[],iguais:[],noHub:[],semOrig:[]};
 for(let x of items){x=arredItem(x);if(x.por){const{por,...y}=x,v=campo(y,por),a=v&&cur.find(c=>campo(c,por)===v);if(!a){r.semOrig.push(y);continue}x={...y,k:a.k,de:a.name}}if(fx.has(x.k)){r.noHub.push(x);continue}const o=by.get(x.k);if(x.de){/* tradução: o inglês vem do item que já está no hub */if(!o){r.semOrig.push(x);continue}const{de,...y}=x;x={...y,en:y.en||o.en||{name:o.name,text:o.text,f:o.f}}}for(const k of ['Classe','Concentração Expandida','Restrição'])if(o&&campo(o,k)&&!campo(x,k))x={...x,f:k==='Classe'?[[k,campo(o,k)],...x.f]:[...x.f,[k,campo(o,k)]]};if(!o){const n={...x,rv:rvNovo(cat,x.k)};by.set(x.k,n);r.novos.push(n)}else if(o.en&&!x.en&&x.name===o.en.name&&(x={...o,en:{name:x.name,text:x.text,f:x.f}},same(o,x)))r.iguais.push(o);else if(same(o,x))r.iguais.push(o);else{const n={...x,rv:o.rv};by.set(x.k,n);r.mudam.push(n)}}
 r.lista=[...by.values()];return r}
/* passa itens de um módulo para outro, com a mesma visibilidade; repetido idêntico no destino só sai da origem, e texto diferente não é tocado */
function move(de,para,ks){const by=new Map(para.map(x=>[x.k,x])),r={de:[],para:para.slice(),movidos:0,repetidos:0,conflitos:[]};
 for(const x of de){if(!ks.has(x.k)){r.de.push(x);continue}const o=by.get(x.k);if(!o){r.para.push(x);r.movidos++}else if(same(o,x))r.repetidos++;else{r.conflitos.push(x.name);r.de.push(x)}}return r}
const pre=cat=>'imp-'+key(cat)+'-';
function pack(cat,list){const out={};let i=0,cur=[],n=2;const end=()=>{if(cur.length)out[pre(cat)+i]={type:'pack',cat,i:i++,data:'['+cur.join(',')+']'};cur=[];n=2};
 for(const x of list){const s=JSON.stringify(x),z=size(s)+1;if(n+z>PACK)end();cur.push(s);n+=z}end();return out}
const cache=new Map();
function read(d){let a=cache.get(d.data);if(!a){try{a=JSON.parse(d.data);if(!Array.isArray(a))a=[]}catch(e){a=[]}if(cache.size>400)cache.clear();cache.set(d.data,a)}return a}
function list(docs,cat){return Object.values(docs).filter(d=>d&&d.type==='pack'&&d.cat===cat).sort((a,b)=>a.i-b.i).flatMap(read).filter(x=>!MOEDA.test(x.name))}
/* só existe PO (Regra da Casa 11): o quadro de valores das moedas não aparece mais */
const MOEDA=/^(peça de (cobre|electro|prata|ouro|platina)|(copper|silver|electrum|gold|platinum) piece)\b/i;
/* o que vai para cada jogador: só os itens liberados, sem a lista de quem pode ver */
function project(id,d){const all=[],by={};const out=x=>({k:x.k,name:x.name,text:x.text,f:x.f,...(x.en?{en:x.en}:{})});
 for(const x of read(d)){if(x.rv==='all')all.push(out(x));else if(Array.isArray(x.rv))for(const p of x.rv)(by[p]||(by[p]=[])).push(out(x))}
 const doc=l=>({type:'pack',cat:d.cat,i:d.i,data:JSON.stringify(l)});
 return{all:all.length?doc(all):null,by:Object.fromEntries(Object.entries(by).map(([p,l])=>[p,doc(l)]))}}
const model=cat=>({modulo:cat,_ajuda:'Repita o bloco para cada item. "nome" é obrigatório; em "campos" você pode criar ou tirar o que quiser. Se o texto estiver em português, preencha "en" com a versão em inglês; se já estiver em inglês, apague "en".',itens:[{nome:'',texto:'',campos:Object.fromEntries((CAMPOS[cat]||['Tipo']).map(k=>[k,''])),en:{nome:'',texto:''}}]});
/* nome mostrado na tela; a chave interna (links, imagens e itens gravados) não muda */
const NOMES={'Armaduras':'Armaduras e Escudos'};
const catN=c=>NOMES[c]||c;
window.IMP={catN,loc,semEn,emPt,ON,on:c=>ON==='*'||ON.includes(c),CAMPOS,key,size,label,parse,parseAll,daPasta,organiza,campo,move,plan,pack,pre,list,read,project,model};
})();
