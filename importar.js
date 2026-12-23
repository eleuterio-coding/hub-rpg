/* Importação de itens da Biblioteca (só a lógica; as telas ficam no index.html).
   Os itens de um módulo ficam juntos em pacotes, para gastar pouca cota do Firestore:
   hub_gm/imp-<módulo>-<n> = {type:'pack', cat, i, data: JSON de [{k,name,text,f:[[campo,valor]],rv}]}
   rv: 'none' (só o mestre), 'all' (todos os jogadores) ou lista de UIDs. Para os jogadores vai só a parte liberada, sem rv. */
(function(){
'use strict';
/* módulos com o botão ligado: em teste desde 2026-12-22; para ligar todos, ON='*' */
const ON=['Equipamentos de Aventura'];
const CAMPOS={'Antecedentes':['Atributos','Talento','Perícias','Ferramentas','Equipamento'],'Armaduras':['Tipo','CA','Força','Furtividade','Peso','Custo'],'Armas':['Tipo','Dano','Propriedades','Maestria','Peso','Custo'],'Bugigangas':['d100'],'Classes':['Dado de vida','Atributo principal','Salvaguardas','Armas','Armaduras'],'Comércio e Despesas':['Tipo','Custo'],'Equipamentos de Aventura':['Peso','Custo'],'Ferramentas':['Atributo','Peso','Custo'],'Idiomas':['Falantes','Alfabeto'],'Itens Mágicos':['Tipo','Raridade','Sintonização'],'Maestrias de Arma':['Armas'],'Magias':['Nível','Escola','Tempo de conjuração','Alcance','Componentes','Duração','Classes'],'Monstros':['Tipo','Tamanho','CA','PV','Deslocamento','ND'],'Montarias e Veículos':['Tipo','Deslocamento','Capacidade','Custo'],'Raças':['Tamanho','Deslocamento','Tipo'],'Regras':['Assunto'],'Subclasses':['Classe'],'Talentos':['Categoria','Pré-requisito'],'Maldições':['Efeito','Ritual de quebra'],'Regras da Casa':['Aplicação']};
const MAXI=3000,MAXT=60000,PACK=200000;
const flat=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const key=s=>flat(s).replace(/[’'`]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
const size=s=>new TextEncoder().encode(s).length;
const NOME=['nome','name','item'],TEXTO=['texto','text','descricao','description','funcao','function','efeito completo'];
const SIN={weight:'Peso',cost:'Custo',price:'Custo',type:'Tipo',level:'Nível',school:'Escola',range:'Alcance',components:'Componentes',duration:'Duração','casting time':'Tempo de conjuração',rarity:'Raridade',category:'Categoria'};
const metric=s=>{s=s.replace(/(\d+)½/g,'$1.5').replace(/(^|[^\d/])1\/2(?=\s?(?:lbs?|pounds?|ft|feet|foot)\b)/gi,'$10.5');return window.I18N&&window.I18N.metric?window.I18N.metric(s):s};
const val=v=>v==null?'':Array.isArray(v)?v.map(val).filter(Boolean).join(', '):typeof v==='object'?null:metric(String(v).trim());
/* tabela em Markdown: a primeira linha de títulos diz o que é cada coluna */
function mdRows(t){
 const cells=l=>{const c=[];let cur='';const s=l.trim().replace(/^\|/,'').replace(/\|$/,'');for(let i=0;i<s.length;i++){if(s[i]==='\\'&&s[i+1]==='|'){cur+='|';i++}else if(s[i]==='|'){c.push(cur.trim());cur=''}else cur+=s[i]}c.push(cur.trim());return c};
 const ls=t.split(/\r?\n/),out=[];
 for(let i=1;i<ls.length;i++){if(!/^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*(:?-{3,}:?)?\s*$/.test(ls[i])||!ls[i-1].includes('|'))continue;
  const hd=cells(ls[i-1]);let ni=hd.findIndex(x=>NOME.includes(flat(x)));if(ni<0)ni=0;
  for(let j=i+1;j<ls.length&&ls[j].includes('|');j++){const c=cells(ls[j]);if(c.length!==hd.length){out.push({_erro:`linha ${j+1}: tem ${c.length} colunas e o título tem ${hd.length}`});continue}
   const o=[['nome',c[ni]]];hd.forEach((x,k)=>{if(k!==ni&&x)o.push([x,c[k]])});out.push({_p:o})}}
 return out}
function parse(src,cat){
 const erros=[],items=[],seen=new Map();src=String(src).replace(/^\uFEFF/,'');let arr;
 if(/^\s*[\[{]/.test(src)){let d;try{d=JSON.parse(src)}catch(e){return{items,erros:['O arquivo não é um JSON válido: '+e.message]}}
  if(!Array.isArray(d)){const m=d.modulo||d.module;if(m&&key(m)!==key(cat))return{items,erros:[`Este arquivo é do módulo "${m}", e você está em "${cat}".`]};arr=d.itens||d.items}else arr=d}
 else arr=mdRows(src);
 if(!Array.isArray(arr)||!arr.length)return{items,erros:['Não encontrei itens. O arquivo precisa ser um JSON como o do modelo ou uma tabela em Markdown.']};
 if(arr.length>MAXI)return{items,erros:[`O arquivo tem ${arr.length} itens; o limite é ${MAXI} por vez.`]};
 arr.forEach((x,i)=>{const at=`item ${i+1}`;if(x&&x._erro){erros.push(x._erro);return}if(!x||typeof x!=='object'||Array.isArray(x)){erros.push(at+': formato inválido');return}
  let name='',text='';const f=[];const add=(k,v)=>{const n=flat(k);if(n==='_ajuda')return;v=val(v);if(v===null){erros.push(`${at}: o campo "${k}" precisa ser texto`);return}if(NOME.includes(n)){name=name||v;return}if(TEXTO.includes(n)){text=text||v;return}if(!v||/^[-—–]$/.test(v))return;const l=(SIN[n]||String(k).trim()).slice(0,60);if(!f.some(q=>flat(q[0])===flat(l)))f.push([l,v])};
  for(const[k,v]of x._p||Object.entries(x)){if(/^(campos|fields)$/i.test(k)&&v&&typeof v==='object'&&!Array.isArray(v))for(const[a,b]of Object.entries(v))add(a,b);else add(k,v)}
  const k=key(name);if(!k){erros.push(at+': sem nome');return}if(name.length>200){erros.push(`${at}: nome longo demais`);return}
  if(text.length+f.reduce((a,q)=>a+q[1].length,0)>MAXT){erros.push(`${name}: passa de ${MAXT} caracteres`);return}
  if(seen.has(k)){erros.push(`${name}: repetido no arquivo; valeu o primeiro`);return}seen.set(k,1);items.push({k,name,text,f})});
 return{items,erros}}
const same=(a,b)=>JSON.stringify([a.name,a.text,a.f])===JSON.stringify([b.name,b.text,b.f]);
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
function project(id,d){const all=[],by={};const out=x=>({k:x.k,name:x.name,text:x.text,f:x.f});
 for(const x of read(d)){if(x.rv==='all')all.push(out(x));else if(Array.isArray(x.rv))for(const p of x.rv)(by[p]||(by[p]=[])).push(out(x))}
 const doc=l=>({type:'pack',cat:d.cat,i:d.i,data:JSON.stringify(l)});
 return{all:all.length?doc(all):null,by:Object.fromEntries(Object.entries(by).map(([p,l])=>[p,doc(l)]))}}
const model=cat=>({modulo:cat,_ajuda:'Repita o bloco para cada item. "nome" é obrigatório; em "campos" você pode criar ou tirar o que quiser.',itens:[{nome:'',texto:'',campos:Object.fromEntries((CAMPOS[cat]||['Tipo']).map(k=>[k,'']))}]});
window.IMP={ON,on:c=>ON==='*'||ON.includes(c),CAMPOS,key,size,parse,plan,pack,pre,list,read,project,model};
})();
