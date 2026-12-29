/* Links de wiki (pedido do Rafael, 2026-12-28): na Biblioteca o nome de um item citado vira link sozinho;
   em qualquer texto [[Nome]] ou [[Nome|texto]] vira link. Só entra no índice o que quem está lendo pode ver.
   Trabalha sobre a tela já montada, sem mudar o que está gravado. */
(function(){
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
/* nome de uma palavra só ("Luz", "Ajuda", "Alerta") só vira link com uma destas palavras logo antes, dizendo o que é */
const PISTA={magia:'Magias',magias:'Magias',truque:'Magias',truques:'Magias',conjurar:'Magias',conjura:'Magias',conjure:'Magias',spell:'Magias',spells:'Magias',cantrip:'Magias',cast:'Magias',
 condicao:'Regras',condicoes:'Regras',condition:'Regras',conditions:'Regras',talento:'Talentos',feat:'Talentos',classe:'Classes',class:'Classes',subclasse:'Subclasses',subclass:'Subclasses',
 raca:'Raças',species:'Raças',veneno:'Venenos',poison:'Venenos',idioma:'Idiomas',language:'Idiomas',propriedade:'Maestrias de Arma',maestria:'Maestrias de Arma',item:'Itens Mágicos',arma:'Armas',weapon:'Armas'};
/* "Invisível", "Caído": depois de "a condição X ou Y" o nome continua sendo da mesma família */
const ORDEM=['Magias','Regras','Talentos','Classes','Subclasses','Raças','Itens Mágicos','Antecedentes','Maestrias de Arma','Venenos','Idiomas','Armas','Armaduras','Equipamentos de Aventura','Ferramentas','Monstros','Regras da Casa','Maldições'];
const rank=c=>{const i=ORDEM.indexOf(c);return i<0?99:i};
/* lista [{name,cat,href,auto}] → índice pelo nome sem acento; nomes repetidos ficam em ordem de preferência */
function buildIndex(list){const by=new Map(),first=new Map();
 for(const e of list){const k=norm(e.name);if(k.length<3)continue;let a=by.get(k);if(!a){by.set(k,a=[]);const w=k.match(/^[\p{L}\p{N}]+/u);if(w){let f=first.get(w[0]);if(!f)first.set(w[0],f=[]);f.push(k)}}a.push(e)}
 for(const a of by.values())a.sort((x,y)=>rank(x.cat)-rank(y.cat));
 for(const f of first.values())f.sort((a,b)=>b.length-a.length);
 return{by,first}}
const upper=c=>c!==c.toLowerCase();
/* acha as citações num texto: [{i,len,e}]. whole = o texto é o conteúdo inteiro de uma célula ou destaque */
function find(text,ix,whole,ficha){const out=[],re=/[\p{L}\p{N}]+/gu,words=[];let m;
 while((m=re.exec(text)))words.push([m.index,m[0]]);
 for(let w=0;w<words.length;w++){const[i,word]=words[w];if(!upper(word[0]))continue;
  const cands=ix.first.get(norm(word));if(!cands)continue;
  for(const k of cands){const all=ix.by.get(k),len=all[0].name.length,got=text.slice(i,i+len);
   /* mesma grafia, com maiúscula onde o nome tem maiúscula */
   if(got.toLowerCase()!==all[0].name.toLowerCase()||/[\p{L}\p{N}]/u.test(text[i+len]||''))continue;
   const caps=(all[0].name.match(/(?<![\p{L}])\p{Lu}/gu)||[]).length,has=(got.match(/(?<![\p{L}])\p{Lu}/gu)||[]).length;if(has<caps)continue;
   const prev=norm((text.slice(Math.max(0,i-30),i).match(/([\p{L}]+)[\s:*"“]*$/u)||[])[1]||''),cue=PISTA[prev];
   const solo=!/\s/.test(all[0].name),isWhole=whole&&text.trim()===got;
   /* na ficha os textos curtos são nomes de coisas do jogo: vale palavra sozinha e também armas e itens */
   const vale=x=>x.auto!==false||(ficha&&x.cat!=='Monstros'&&!x.term);
   let e=cue&&all.find(x=>x.cat===cue&&vale(x));
   if(!e)e=all.find(x=>vale(x)&&(!solo||isWhole||x.solo||ficha));
   if(!e||(!cue&&all.some(x=>x.term)))continue;
   out.push({i,len,e});while(w+1<words.length&&words[w+1][0]<i+len)w++;break}}
 return out}
const MANUAL=/\[\[([^\[\]|\n]{1,120})(?:\|([^\[\]\n]{1,120}))?\]\]/g;
/* [[Nome]]: o que não existe ou está oculto para quem lê vira texto comum, sem os colchetes */
function manual(text,ix){const out=[];let m,pos=0;MANUAL.lastIndex=0;
 while((m=MANUAL.exec(text))){if(m.index>pos)out.push(text.slice(pos,m.index));const a=ix.by.get(norm(m[1])),label=(m[2]||m[1]).trim();out.push(a?{label,e:a[0]}:label);pos=m.index+m[0].length}
 if(pos<text.length)out.push(text.slice(pos));return out}
if(typeof module!=='undefined'&&module.exports){module.exports={buildIndex,find,manual,norm};return}

let H=null,cache=null,sig='',at=0,obs=null,queued=false;
window.wkInit=x=>{H=x;start()};
const link=(e,label)=>{const a=document.createElement('a');a.className='wk';a.href=e.href;a.textContent=label;return a};
function index(){const s=[H.asGM(),!!(window.I18N&&window.I18N.en),Object.keys(H.items()).length,window.RG?window.RG.wkVersion():0].join('|');
 if(cache&&s===sig&&Date.now()-at<15000)return cache;
 const list=[];if(window.RG)for(const e of window.RG.wkList())list.push(e);
 for(const cat of ORDEM){if(!H.asGM()&&cat==='Maldições')continue;for(const x of window.IMP.list(H.items(),cat)){const l=window.IMP.loc(x);const href=window.RG&&window.RG.wkHref(cat,x.k);if(href&&l.name)list.push({name:l.name,cat,href,auto:cat!=='Monstros'&&cat!=='Regras'})}}
 sig=s;at=Date.now();return cache=buildIndex(list)}
const SKIP='a,button,textarea,input,select,option,script,style,h1,h2,h3,th,label,[contenteditable],.pill,.rgsub';
function texts(root,test){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),out=[];let n;while((n=w.nextNode()))if(test(n))out.push(n);return out}
function swap(node,parts){const f=document.createDocumentFragment();for(const p of parts)f.appendChild(typeof p==='string'?document.createTextNode(p):p);node.parentNode.replaceChild(f,node)}
function run(){queued=false;if(!H)return;const body=document.body;obs.disconnect();
 try{
  /* 1. [[Nome]] em qualquer texto da tela */
  const man=texts(body,n=>n.nodeValue.includes('[[')&&!n.parentElement.closest('textarea,input,script,style,[contenteditable],code,pre'));
  const auto=[...body.querySelectorAll('.rgmd:not([data-wk])')];
  /* a ficha do personagem inteira é wiki (pedido do Rafael, 2026-12-28) */
  const fichas=[...body.querySelectorAll('.pm,.cs')].filter(x=>!x.parentElement.closest('.pm'));
  if(!man.length&&!auto.length&&!fichas.length)return;
  const ix=index();
  for(const n of man){const inA=n.parentElement.closest('a,button,option');swap(n,manual(n.nodeValue,ix).map(p=>typeof p==='string'?p:inA?p.label:link(p.e,p.label)))}
  const FORA='a,button,.cs-sk,.pm-sk,textarea,input,select,option,script,style,h1,h2,h3,th,label,[contenteditable],.rgmd,.pm-head .pm-conc';
  for(const box of fichas)for(const n of texts(box,n=>n.nodeValue.trim().length>2&&!n.parentElement.closest(FORA))){const t=n.nodeValue;
   const hits=find(t,ix,true,t.trim().length<=140);if(!hits.length)continue;const parts=[];let pos=0;
   for(const h of hits){const l=link(h.e,t.slice(h.i,h.i+h.len));l.target='_blank';parts.push(t.slice(pos,h.i),l);pos=h.i+h.len}parts.push(t.slice(pos));swap(n,parts)}
  /* 2. citações automáticas, só nos textos da Biblioteca: cada assunto vira link uma vez por bloco */
  const here=decodeURIComponent(location.hash);
  for(const box of auto){box.dataset.wk='1';const seen=new Set(box.closest('a')?null:[...box.querySelectorAll('a')].map(a=>decodeURIComponent(a.getAttribute('href')||'')));if(box.closest('a'))continue;seen.add(here);
   const lead=p=>p.tagName==='B'&&p.parentElement&&p.parentElement.tagName==='P'&&p.parentElement.firstChild===p;
   for(const n of texts(box,n=>!n.parentElement.closest(SKIP)&&!lead(n.parentElement))){const t=n.nodeValue,p=n.parentElement,whole=/^(TD|LI|I|EM)$/.test(p.tagName)&&p.childNodes.length===1;
    const hits=find(t,ix,whole).filter(h=>{const k=decodeURIComponent(h.e.href);if(seen.has(k))return false;seen.add(k);return true});if(!hits.length)continue;
    const parts=[];let pos=0;for(const h of hits){const l=link(h.e,t.slice(h.i,h.i+h.len));if(p.closest('.cw'))l.target='_blank';/* na criação, abre ao lado para não sair do passo a passo */parts.push(t.slice(pos,h.i),l);pos=h.i+h.len}parts.push(t.slice(pos));swap(n,parts)}}
 }catch(e){console.error('wiki',e)}
 finally{obs.observe(body,{childList:true,subtree:true,characterData:true})}}
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(run)}};
function start(){if(obs)return;obs=new MutationObserver(queue);obs.observe(document.body,{childList:true,subtree:true,characterData:true});
 /* o link dentro de um card clicável abre o assunto citado, e não o card */
 document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('a.wk'))ev.stopPropagation()},true);
 const st=document.createElement('style');st.textContent='a.wk{color:inherit;text-decoration:underline dotted;text-underline-offset:3px;text-decoration-color:#8b7cf6}a.wk:hover{color:#a99bff;text-decoration-style:solid}';document.head.appendChild(st);queue()}
})();
