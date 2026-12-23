/* Importação de itens da Biblioteca (só a lógica; as telas ficam no index.html).
   Os itens de um módulo ficam juntos em pacotes, para gastar pouca cota do Firestore:
   hub_gm/imp-<módulo>-<n> = {type:'pack', cat, i, data: JSON de [{k,name,text,f:[[campo,valor]],rv}]}
   rv: 'none' (só o mestre), 'all' (todos os jogadores) ou lista de UIDs. Para os jogadores vai só a parte liberada, sem rv. */
(function(){
'use strict';
/* módulos com o botão ligado: '*' = todos (desde 2026-12-22), ou uma lista de nomes */
const ON='*';
const CAMPOS={'Antecedentes':['Atributos','Talento','Perícias','Ferramentas','Equipamento'],'Armaduras':['Tipo','CA','Força','Furtividade','Peso','Custo'],'Armas':['Tipo','Dano','Propriedades','Maestria','Peso','Custo'],'Bugigangas':['d100'],'Classes':['Dado de vida','Atributo principal','Salvaguardas','Armas','Armaduras'],'Comércio e Despesas':['Tipo','Custo'],'Equipamentos de Aventura':['Peso','Custo'],'Ferramentas':['Atributo','Peso','Custo'],'Idiomas':['Falantes','Alfabeto'],'Itens Mágicos':['Tipo','Raridade','Sintonização'],'Maestrias de Arma':['Armas'],'Magias':['Nível','Escola','Tempo de conjuração','Alcance','Componentes','Duração','Classes'],'Monstros':['Tipo','Tamanho','CA','PV','Deslocamento','ND'],'Montarias e Veículos':['Tipo','Deslocamento','Capacidade','Custo'],'Raças':['Tamanho','Deslocamento','Tipo'],'Regras':['Assunto'],'Subclasses':['Classe'],'Talentos':['Categoria','Pré-requisito'],'Maldições':['Efeito','Ritual de quebra'],'Regras da Casa':['Aplicação']};
const MAXI=3000,MAXT=60000,PACK=200000;
const flat=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const key=s=>flat(s).replace(/[’'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
const size=s=>new TextEncoder().encode(s).length;
/* título da coluna de nomes: vale em qualquer módulo (NOME) ou só naquele (NMOD) */
const NMOD={'Armaduras':['armor','armadura','shield','escudo'],'Armas':['weapon','arma'],'Antecedentes':['background','antecedente'],'Bugigangas':['trinket','bugiganga'],'Classes':['class','classe'],'Comércio e Despesas':['service','servico','goods','mercadoria','expense','despesa'],'Equipamentos de Aventura':['gear','equipamento'],'Ferramentas':['tool','ferramenta'],'Idiomas':['language','idioma'],'Itens Mágicos':['magic item','item magico'],'Maestrias de Arma':['mastery','mastery property','property','maestria','propriedade'],'Magias':['spell','spell name','magia'],'Monstros':['monster','creature','monstro','criatura'],'Montarias e Veículos':['mount','vehicle','ship','montaria','veiculo'],'Raças':['race','species','raca','especie'],'Regras':['rule','regra'],'Subclasses':['subclass','subclasse'],'Talentos':['feat','talento'],'Maldições':['curse','maldicao']};
const NOME=['nome','name','item'],TEXTO=['texto','text','descricao','description','funcao','function','efeito completo'];
const SIN={weight:'Peso',cost:'Custo',price:'Custo',type:'Tipo',level:'Nível',school:'Escola',range:'Alcance',components:'Componentes',duration:'Duração','casting time':'Tempo de conjuração',rarity:'Raridade',category:'Categoria','ability scores':'Atributos',feat:'Talento','skill proficiencies':'Perícias','tool proficiency':'Ferramentas','tool proficiencies':'Ferramentas',equipment:'Equipamento','armor class (ac)':'CA','armor class':'CA',ac:'CA','bonus na ca':'CA',strength:'Força','forca necessaria':'Força',stealth:'Furtividade','treinamento necessario':'Treinamento'};
/* na versão English os títulos de coluna ficam em português; dentro do texto do item, o nome do campo vai em inglês */
const EN={'Nome':'Name','Função':'Function','Peso':'Weight','Custo':'Cost','Tipo':'Type','Nível':'Level','Escola':'School','Alcance':'Range','Componentes':'Components','Duração':'Duration','Tempo de conjuração':'Casting Time','Raridade':'Rarity','Categoria':'Category','Atributos':'Ability Scores','Talento':'Feat','Perícias':'Skill Proficiencies','Ferramentas':'Tool Proficiency','Equipamento':'Equipment','CA':'AC','Força':'Strength','Furtividade':'Stealth','Treinamento':'Training','Maestria':'Mastery'};
const label=k=>window.I18N&&window.I18N.en&&EN[k]||k;
/* REGRA (Rafael, 2026-12-22): nenhum termo em português no conteúdo da versão English. Cada item pode trazer "en"
   ({name,text,f}); os termos curtos abaixo são trocados mesmo sem isso. */
const TERMOS={'escudo':'Shield','escudos':'Shield','broquel':'Buckler','escudo padrão':'Standard Shield','escudo torre':'Tower Shield','contra-atacar':'Counterattack','repelir':'Repel','firmar-se':'Brace','desvantagem':'Disadvantage','varia':'Varies','armadura leve':'Light Armor','armadura média':'Medium Armor','armadura pesada':'Heavy Armor'};
const termo=s=>TERMOS[s.trim().toLowerCase()]||s.replace(/(\d)\s?(PO|PP|PC|PL|PE)\b/g,(m,a,b)=>a+' '+{PO:'GP',PP:'SP',PC:'CP',PL:'PP',PE:'EP'}[b]);
const emPt=s=>/[ãõç]|\b(você|não|uma|umas|dos|das|pela|pelo|escudos?|armaduras?|desvantagem|vantagem|com|quando)\b/i.test(s);
/* medidas sempre em sistema métrico, nos dois idiomas, inclusive em itens gravados antes de uma conversão nova */
const LOC=new WeakMap();
function loc(x){let r=LOC.get(x);if(!r){const y=locId(x);r={...y,text:metric(y.text),f:y.f.map(([k,v])=>[k,metric(v)])};LOC.set(x,r)}return r}
function locId(x){if(!(window.I18N&&window.I18N.en))return x;const e=x.en||{};return{...x,name:e.name||termo(x.name),text:e.text||x.text,f:e.f||x.f.map(([k,v])=>[k,termo(v)])}}
const semEn=x=>{const e=x.en||{};return emPt([e.name||termo(x.name),e.text||x.text,...(e.f||x.f).map(q=>termo(q[1]))].join('\n').replace(/^.*\|.*\n(?=\s*\|?\s*:?-{3,})/gm,''))};
const unlink=s=>s.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
const metric=s=>{s=s.replace(/(\d+(?:,\d+)?)\s?pés(?![\p{L}])/giu,(m,a)=>(Math.round(parseFloat(a.replace(',','.'))*300)/1000).toLocaleString('pt-BR')+' m').replace(/(\d+)½/g,'$1.5').replace(/(^|[^\d/])1\/2(?=\s?(?:lbs?|pounds?|ft|feet|foot)\b)/gi,'$10.5');return window.I18N&&window.I18N.metric?window.I18N.metric(s):s};
const val=v=>v==null?'':Array.isArray(v)?v.map(val).filter(Boolean).join(', '):typeof v==='object'?null:metric(String(v).trim());
/* tabela em Markdown: a primeira linha de títulos diz o que é cada coluna */
function mdRows(t,cat,any){
 const nomes=NOME.concat(NMOD[cat]||[]);
 const cells=l=>{const c=[];let cur='';const s=l.trim().replace(/^\|/,'').replace(/\|$/,'');for(let i=0;i<s.length;i++){if(s[i]==='\\'&&s[i+1]==='|'){cur+='|';i++}else if(s[i]==='|'){c.push(cur.trim());cur=''}else cur+=s[i]}c.push(cur.trim());return c};
 const ls=t.split(/\r?\n/),out=[];
 for(let i=1;i<ls.length;i++){if(!/^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*(:?-{3,}:?)?\s*$/.test(ls[i])||!ls[i-1].includes('|'))continue;
  const hd=cells(ls[i-1]);let ni=hd.findIndex(x=>nomes.includes(flat(x)));if(ni<0){if(!any)continue;ni=0}
  /* subtítulo (## ou negrito) logo acima da tabela vira o Tipo, se ela não tiver essa coluna */
  let u=i-2;while(u>=0&&!ls[u].trim())u--;const g=u>=0&&(ls[u].match(/^#{2,6}\s+(.+)$/)||ls[u].match(/^\s*\*\*([^*]+)\*\*\s*$/));const tipo=g&&!hd.some(x=>/^(tipo|type|categoria|category)$/.test(flat(x)))?g[1].trim():'';
  for(let j=i+1;j<ls.length&&ls[j].includes('|');j++){const c=cells(ls[j]);if(c.length!==hd.length){out.push({_erro:`linha ${j+1}: tem ${c.length} colunas e o título tem ${hd.length}`});continue}
   const o=[['nome',c[ni]]];if(tipo)o.push(['Tipo',tipo]);hd.forEach((x,k)=>{if(k!==ni&&x)o.push([x,c[k]])});out.push({_p:o})}}
 return out}
/* página em Markdown: cada título "# Nome" é um item; linhas "**Campo:** valor" viram campos e o resto é o texto */
function mdPages(t){return t.split(/^#[ \t]+/m).slice(1).map(s=>{const ls=s.split(/\r?\n/),o=[['nome',unlink(ls[0]).replace(/[*_#]/g,'').trim()]],tx=[];
 for(const l of ls.slice(1)){const m=l.match(/^\s*\*\*([^*:]{1,60}):\*\*\s*(\S.*)$/)||l.match(/^\s*\*\*([^*:]{1,60})\*\*:\s*(\S.*)$/)||l.match(/^(Categoria|Category):\s*(\S.*)$/);if(m)o.push([m[1].trim(),unlink(m[2]).trim()]);else if(!/^\s*-{3,}\s*$/.test(l))tx.push(unlink(l).trimEnd())}
 const x=tx.join('\n').replace(/\n{3,}/g,'\n\n').trim();if(x)o.push(['texto',x]);return{_p:o}}).filter(x=>x._p.length>1)}
/* arquivo com tabelas de itens e regras: "**Nome.** texto" vira o texto do item; páginas com texto próprio entram como regras */
function mdMix(src,cat){
 const rows=mdRows(src,cat),pages=mdPages(src);if(!rows.length)return pages.length?pages:mdRows(src,cat,true);
 const def=[...src.matchAll(/^\*\*([^*\n]{1,60})[.]\*\*[ \t]+(\S.*)$/gm)].map(m=>[m[1].trim(),m[2].trim()]);
 for(const r of rows){if(!r._p||r._p.some(p=>TEXTO.includes(flat(p[0]))))continue;const k=key(r._p[0][1]);const d=def.find(x=>key(x[0])===k)||def.find(x=>key(x[0]).endsWith('-'+k));if(d){r._p[0][1]=d[0];r._p.push(['texto',unlink(d[1])])}}
 const prosa=p=>{const t=p._p.find(x=>x[0]==='texto');return t&&t[1].split('\n').some(l=>l.trim()&&!/^\s*(\||#)/.test(l))};
 return rows.concat(pages.filter(prosa))}
function parse(src,cat){
 const erros=[],items=[],seen=new Map();src=String(src).replace(/^\uFEFF/,'');let arr;
 if(/^\s*[\[{]/.test(src)){let d;try{d=JSON.parse(src)}catch(e){return{items,erros:['O arquivo não é um JSON válido: '+e.message]}}
  if(!Array.isArray(d)){const m=d.modulo||d.module;if(m&&key(m)!==key(cat)&&key(m)!==key(catN(cat)))return{items,erros:[`Este arquivo é do módulo "${m}", e você está em "${catN(cat)}".`]};arr=d.itens||d.items}else arr=d}
 else arr=mdMix(src,cat);
 if(!Array.isArray(arr)||!arr.length)return{items,erros:['Não encontrei itens. O arquivo precisa ser um JSON como o do modelo uma tabela em Markdown ou uma página em Markdown com o nome do item no título.']};
 if(arr.length>MAXI)return{items,erros:[`O arquivo tem ${arr.length} itens; o limite é ${MAXI} por vez.`]};
 arr.forEach((x,i)=>{const at=`item ${i+1}`;if(x&&x._erro){erros.push(x._erro);return}if(!x||typeof x!=='object'||Array.isArray(x)){erros.push(at+': formato inválido');return}
  let name='',text='',en=null;let f=[];const add=(k,v)=>{const n=flat(k);if(n==='_ajuda')return;v=val(v);if(v===null){erros.push(`${at}: o campo "${k}" precisa ser texto`);return}if(NOME.includes(n)){name=name||v;return}if(TEXTO.includes(n)){text=text||v;return}if(!v||/^[-—–]$/.test(v))return;const l=(SIN[n]||String(k).trim()).slice(0,60);if(!f.some(q=>flat(q[0])===flat(l)))f.push([l,v])};
  const ler=o=>{for(const[k,v]of o._p||Object.entries(o)){if(k==='en'&&v&&typeof v==='object'){if(o===x)en=v;continue}if(/^(campos|fields)$/i.test(k)&&v&&typeof v==='object'&&!Array.isArray(v))for(const[a,b]of Object.entries(v))add(a,b);else add(k,v)}};ler(x);
  const k=key(name);if(!k){erros.push(at+': sem nome');return}if(name.length>200){erros.push(`${at}: nome longo demais`);return}
  if(text.length+f.reduce((a,q)=>a+q[1].length,0)>MAXT){erros.push(`${name}: passa de ${MAXT} caracteres`);return}
  if(seen.has(k)){erros.push(`${name}: repetido no arquivo; valeu o primeiro`);return}seen.set(k,1);const it={k,name,text,f};if(en){name='';text='';f=[];ler(en);if(name||text||f.length)it.en={name,text,f:f.length?f:null}}if(it.text.length+(it.en?it.en.text.length:0)>MAXT){erros.push(`${it.name}: passa de ${MAXT} caracteres`);return}items.push(it)});
 return{items,erros}}
/* vários arquivos de uma vez */
function parseAll(files,cat){const items=[],erros=[],seen=new Set();for(const[n,t]of files){const r=parse(t,cat);for(const e of r.erros)erros.push(files.length>1?n+': '+e:e);for(const x of r.items){if(seen.has(x.k)){erros.push(`${x.name}: repetido em outro arquivo; valeu o primeiro`);continue}seen.add(x.k);items.push(x)}}return{items,erros}}
const same=(a,b)=>JSON.stringify([a.name,a.text,a.f,a.en||0])===JSON.stringify([b.name,b.text,b.f,b.en||0]);
/* compara com o que já existe; quem já foi importado é atualizado e mantém a visibilidade */
function plan(items,cur,fixos){
 const fx=new Set((fixos||[]).map(key)),by=new Map(cur.map(x=>[x.k,x])),r={novos:[],mudam:[],iguais:[],noHub:[]};
 for(const x of items){if(fx.has(x.k)){r.noHub.push(x);continue}const o=by.get(x.k);if(!o){const n={...x,rv:'none'};by.set(x.k,n);r.novos.push(n)}else if(same(o,x))r.iguais.push(o);else{const n={...x,rv:o.rv};by.set(x.k,n);r.mudam.push(n)}}
 r.lista=[...by.values()];return r}
const pre=cat=>'imp-'+key(cat)+'-';
function pack(cat,list){const out={};let i=0,cur=[],n=2;const end=()=>{if(cur.length)out[pre(cat)+i]={type:'pack',cat,i:i++,data:'['+cur.join(',')+']'};cur=[];n=2};
 for(const x of list){const s=JSON.stringify(x),z=size(s)+1;if(n+z>PACK)end();cur.push(s);n+=z}end();return out}
const cache=new Map();
function read(d){let a=cache.get(d.data);if(!a){try{a=JSON.parse(d.data);if(!Array.isArray(a))a=[]}catch(e){a=[]}if(cache.size>400)cache.clear();cache.set(d.data,a)}return a}
function list(docs,cat){return Object.values(docs).filter(d=>d&&d.type==='pack'&&d.cat===cat).sort((a,b)=>a.i-b.i).flatMap(read)}
/* o que vai para cada jogador: só os itens liberados, sem a lista de quem pode ver */
function project(id,d){const all=[],by={};const out=x=>({k:x.k,name:x.name,text:x.text,f:x.f,...(x.en?{en:x.en}:{})});
 for(const x of read(d)){if(x.rv==='all')all.push(out(x));else if(Array.isArray(x.rv))for(const p of x.rv)(by[p]||(by[p]=[])).push(out(x))}
 const doc=l=>({type:'pack',cat:d.cat,i:d.i,data:JSON.stringify(l)});
 return{all:all.length?doc(all):null,by:Object.fromEntries(Object.entries(by).map(([p,l])=>[p,doc(l)]))}}
const model=cat=>({modulo:cat,_ajuda:'Repita o bloco para cada item. "nome" é obrigatório; em "campos" você pode criar ou tirar o que quiser. Se o texto estiver em português, preencha "en" com a versão em inglês; se já estiver em inglês, apague "en".',itens:[{nome:'',texto:'',campos:Object.fromEntries((CAMPOS[cat]||['Tipo']).map(k=>[k,''])),en:{nome:'',texto:''}}]});
/* nome mostrado na tela; a chave interna (links, imagens e itens gravados) não muda */
const NOMES={'Armaduras':'Armaduras e Escudos'};
const catN=c=>NOMES[c]||c;
window.IMP={catN,loc,semEn,emPt,ON,on:c=>ON==='*'||ON.includes(c),CAMPOS,key,size,label,parse,parseAll,plan,pack,pre,list,read,project,model};
})();
