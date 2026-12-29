/* Regras da Biblioteca: lê os arquivos de regras/pt e regras/en (GitHub Pages) e mostra cada módulo de forma organizada.
   Em 2026-12-22 a Biblioteca recomeçou do zero: com Regras da Casa; depois entraram os Equipamentos de Aventura. Para um módulo novo,
   acrescente o arquivo em regras/, um adaptador em A, a linha em CATS e o nome do arquivo em inglês em i18n.js. */
(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pl=(n,a,b)=>`${n.toLocaleString('pt-BR')} ${n===1?a:b}`;

/* ---------- Markdown (muitos textos vieram em uma linha só) ---------- */
function htmlTables(s,keep){
 return s.replace(/<table[\s\S]*?<\/table>/gi,t=>{const rows=[];t.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi,(m,r)=>{const c=[];let th=false;r.replace(/<t([hd])[^>]*>([\s\S]*?)<\/t[hd]>/gi,(mm,k,v)=>{if(k.toLowerCase()==='h')th=true;c.push(v.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&emsp;|&nbsp;/g,' ').trim())});rows.push({c,th})});
  if(!rows.length)return' ';let head=null;if(rows[0].th&&rows[0].c.some(Boolean)){head=rows.shift().c}else if(rows[0].th)rows.shift();
  keep.push({head,rows:rows.map(r=>r.c)});return`\u0001${keep.length-1}\u0001`})}
function pipeCells(s,from,n){const c=[];let i=from,cur='';while(i<s.length&&c.length<n){const ch=s[i];if(ch==='\\'&&s[i+1]==='|'){cur+='|';i+=2;continue}if(ch==='|'){c.push(cur.trim());cur='';i++;continue}if(ch==='\u0001'||(ch==='\n'&&s[i+1]==='\n'&&!c.length&&cur.trim()===''))return null;cur+=ch;i++}return c.length===n?{c,end:i}:null}
function pipeTables(s,keep){
 const re=/\|(?:\s*:?-{3,}:?\s*\|)+/g;let m,seps=[];
 while((m=re.exec(s))){const n=(m[0].match(/-{3,}/g)||[]).length;let j=m.index-1;while(j>=0&&/\s/.test(s[j]))j--;if(s[j]!=='|')continue;let k=j,cnt=0;while(k>0&&cnt<n){k--;if(s[k]==='|'&&s[k-1]!=='\\')cnt++}if(cnt<n||s[k]!=='|')continue;seps.push({hs:k,ss:m.index,se:m.index+m[0].length,n})}
 if(!seps.length)return s;let out='',pos=0;
 seps.forEach((t,i)=>{if(t.hs<pos)return;const lim=i+1<seps.length?seps[i+1].hs:s.length;const hd=pipeCells(s,t.hs+1,t.n);if(!hd)return;const rows=[];let p=t.se;
  for(;;){let q=p;while(q<s.length&&/[ \t\n]/.test(s[q]))q++;if(s[q]!=='|'||q>=lim)break;const r=pipeCells(s,q+1,t.n);if(!r||r.end>lim)break;if(r.c.every(x=>/^:?-{3,}:?$/.test(x)))break;rows.push(r.c);p=r.end}
  out+=s.slice(pos,t.hs);keep.push({head:hd.c.some(Boolean)?hd.c:null,rows});out+=` \u0001${keep.length-1}\u0001 `;pos=p});
 return out+s.slice(pos)}
function inl(s){
 let t=esc(s).replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g,'$1');
 t=t.replace(/\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g,'$1').replace(/https?:\/\/\S+/g,'');
 t=t.replace(/\*\*\*([^*]+?)\*\*\*/g,'<b><i>$1</i></b>').replace(/\*\*([^*]+?)\*\*/g,'<b>$1</b>').replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g,'$1<i>$2</i>');
 t=t.replace(/(^|[^\wÀ-ÿ])_([^_]+?)_(?![\wÀ-ÿ])/g,'$1<i>$2</i>');
 return t.replace(/\*\*/g,'')}
/* Rafael (2026-12-19): nada de World of Warcraft, Unearthed Arcana nem Arcana Unleashed na Biblioteca */
const NOPE=/unearthed arcana|arcanos? desenterrad|\(UA\)|warcraft|arcana unleashed/i;
function tblHtml(t){if(t)t={head:t.head,rows:t.rows.filter(r=>!r.some(c=>NOPE.test(c)))};if(!t||(!t.rows.length&&!t.head))return'';const w=Math.max(t.head?t.head.length:0,...t.rows.map(r=>r.length));const fill=r=>{const a=r.slice();while(a.length<w)a.push('');return a};
 return`<div class="rgtw"><table class="rgt">${t.head?`<thead><tr>${fill(t.head).map(c=>`<th>${inl(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${t.rows.map(r=>`<tr>${fill(r).map(c=>`<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function headSplit(s){const tk=s.split(/ +/);const isUp=w=>/^[A-ZÀ-Ý0-9]/.test(w),isLo=w=>/^[a-zà-ÿ]/.test(w);let i=1;
 if(/^[_*|\[(\u0001]/.test(tk[0]||''))return[ '',s];
 for(;i<tk.length&&i<11;i++){const w=tk[i],pv=tk[i-1];if(/^[_*|\[(\u0001]/.test(w)||/[.,;:!?]$/.test(pv))break;if(isUp(w)&&tk[i+1]!==undefined&&isLo(tk[i+1]))break}
 if(i>=11)i=6;return[tk.slice(0,i).join(' '),tk.slice(i).join(' ')]}
function md(src,opt){
 if(!src)return'';const keep=[];let s=String(src).replace(/\r/g,'');
 s=htmlTables(s,keep);
 s=s.replace(/<br\s*\/?>/gi,'\n').replace(/<hr\s*\/?>/gi,'\n\n').replace(/&emsp;|&nbsp;/g,' ').replace(/<\/?[a-z][^>]*>/gi,'');
 s=pipeTables(s,keep);
 /* quebras: títulos, listas e parágrafos com nome em negrito */
 s=s.replace(/(^|\s)(#{1,6})\s*(?=[^\s#])/g,(m,a,b)=>`\n\n${b} `);
 s=s.replace(/(^|\s)[-•]\s+(?=\*\*|_|\[|[A-ZÀ-Ý0-9(])/g,'\n- ');
 s=s.replace(/\s(?=\*\*\*?_?[^*\n]{1,70}?[.:!]_?\*\*\*?)/g,'\n\n');
 s=s.replace(/\s*(\u0001\d+\u0001)\s*/g,'\n\n$1\n\n');
 let skipLv=0;const out=[];let list=[];const HD=(opt&&opt.heads||[]).map(x=>String(x).replace(/^#+\s*/,'').trim()).filter(Boolean);let hi=0;const flush=()=>{if(list.length){out.push(`<ul>${list.map(x=>`<li>${inl(x)}</li>`).join('')}</ul>`);list=[]}};
 for(let blk of s.split(/\n{2,}/)){blk=blk.trim();if(!blk)continue;
  const tm=blk.match(/^\u0001(\d+)\u0001$/);if(tm){flush();out.push(tblHtml(keep[+tm[1]]));continue}
  const hm=blk.match(/^(#{1,6}) +([\s\S]*)$/);
  if(skipLv){if(hm&&hm[1].length<=skipLv)skipLv=0;else continue}
  if(hm&&NOPE.test(hm[2].split('\n')[0].slice(0,60))){flush();skipLv=hm[1].length;continue}
  if(hm){flush();const lv=hm[1].length;let ttl,rest;const nl=hm[2].indexOf('\n');if(nl>0&&nl<90){ttl=hm[2].slice(0,nl);rest=hm[2].slice(nl+1)}else{const nb=norm(hm[2]);let k=-1;for(let j=hi;j<Math.min(HD.length,hi+4);j++){const hn=norm(HD[j]);if(nb.startsWith(hn)&&/^(\s|$|[.:])/.test(nb.slice(hn.length))){k=j;break}}
   if(k>=0){const n=HD[k].split(/\s+/).length;const tk=hm[2].split(/ +/);ttl=tk.slice(0,n).join(' ');rest=tk.slice(n).join(' ');hi=k+1}else{[ttl,rest]=headSplit(hm[2]);if(HD[hi]&&norm(ttl).split(' ')[0]===norm(HD[hi]).split(' ')[0]){const n=HD[hi].split(/\s+/).length;const tk=hm[2].split(/ +/);ttl=tk.slice(0,n).join(' ');rest=tk.slice(n).join(' ')}if(HD.length)hi++}}
   if(ttl&&!(opt&&opt.skipTitle&&!out.length&&norm(ttl)===norm(opt.skipTitle)))out.push(`<h${Math.min(6,Math.max(3,lv+2))} class="rgh">${inl(cap(ttl))}</h${Math.min(6,Math.max(3,lv+2))}>`);blk=rest.trim();if(!blk)continue}
  for(const ln of blk.split('\n')){const l=ln.trim().replace(/^>\s?/,'').trim();if(!l){flush();continue}if(NOPE.test(l))continue;if(/^[-*] /.test(l)){list.push(l.slice(2));continue}
   if(list.length&&!/^[-*] /.test(l)&&out.length&&false){}flush();out.push(`<p>${inl(l)}</p>`)}flush()}
 return out.join('').replace(/<\/p><p>/g,'</p><p>')}

/* ---------- utilitários ---------- */
const T=(head,rows,cls)=>(rows=rows&&rows.filter(r=>!r.some(c=>typeof c==='string'&&NOPE.test(c))))&&rows.length?`<div class="rgtw"><table class="rgt${cls?' '+cls:''}"><thead><tr>${head.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0&&r._href?`<a href="${esc(r._href)}">${inl(c)}</a>`:c&&c.__html!==undefined?c.__html:inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
/* ---------- módulos: cada arquivo vira {title, intro, secs[], entries[]} ---------- */
/* sec: {t, html} ; entry: {id, name, sub, tags[], cols{}, body(html), stat} ; list: {cols:[[key,label]], group, filters:[[key,label]]} */
const A={};
/* REGRA (Rafael, 2026-12-22): na versão English, título de coluna fica em português e todo o conteúdo em inglês */
const EN=()=>!!(window.I18N&&window.I18N.en);
A['regras-da-casa']=d=>{const tb=t=>T(t.colunas,t.linhas.map(r=>t.colunas.map(c=>String(r[c]??''))));
 /* cada item da regra numa área própria, com a tabela dele junto (pedido do Rafael, 2026-12-27) */
 const ent=(c,i)=>{const tbs=c.tabelas_estruturadas||[],used=new Set();
  const secs=(c.subtopicos||[]).map(s=>{const mine=(s.tabelas||[]).map(n=>tbs.find(t=>t.titulo_na_fonte===n)).filter(Boolean);mine.forEach(t=>used.add(t));const body=s.conteudo_original_integral;
   return{t:cap(s.titulo),html:md(body)+mine.map(t=>(mine.length>1?`<h4 class="rgh">${esc(cap(t.titulo_na_fonte))}</h4>`:'')+tb(t)).join(''),wide:mine.length>0||body.length>430}}).concat(tbs.filter(t=>!used.has(t)).map(t=>({t:cap(t.titulo_na_fonte),html:tb(t),wide:true})));
  return{id:'C'+i,name:cap(c.nome_original),num:c.numero||'',resumo:c.resumo||'',mods:c.modulos_hub_relacionados||[],secs,cards:true}};
 return{entries:d.conjuntos_de_regras.map(ent),facts:()=>[],list:{house:true}}};
A['equipamentos-de-aventura']=d=>({attribution:d.attribution,
 entries:d.items.map(x=>({id:x.id||norm(x.item).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),name:x.item,weight:x.weight,cost:x.cost,fn:x.function,md:x.function})),
 facts:x=>x.facts||[['Peso',x.weight],['Custo',x.cost]],list:{cls:'gear',cols:[['weight','Peso'],['cost','Custo'],['fn','Função']]}});
/* regras do SRD 5.2.1 (CC BY 4.0) e as importadas, numa tabela só, agrupadas por assunto (pedido do Rafael, 2026-12-27) */
const RGROUPS=[
 ['sidekick','Sidekicks','Sidekicks',''],
 ['base','Fundamentos do Jogo','Game Basics','rhythm-of-play the-six-abilities d20-tests proficiency glossary-conventions ability-check ability-score-and-modifier advantage adventure campaign d20-test difficulty-class disadvantage expertise heroic-inspiration passive-perception per-day round-down save saving-throw skill simultaneous-effects'],
 ['pers','Criação e Evolução de Personagem','Character Creation and Advancement','choose-a-character-sheet create-your-character level-advancement starting-at-higher-levels multiclassing creating-a-background character-sheet experience-points player-character alignment'],
 ['acoes','Ações','Actions','actions action bonus-action opportunity-attacks reaction'],
 ['comb','Combate','Combat','combat attack-roll armor-class cover critical-hit initiative surprise reach grappling unarmed-strike weapon weapon-attack knocking-out-a-creature breaking-objects damage-threshold object target combat-encounters encounter enemy ally'],
 ['dano','Dano, Cura e Morte','Damage, Healing and Death','damage-and-healing damage damage-roll damage-types resistance vulnerability immunity healing hit-points hit-point-dice temporary-hit-points death-saving-throw dead stable bloodied long-rest short-rest'],
 ['cond','Condições','Conditions','condition'],
 ['mov','Movimento e Viagem','Movement and Travel','exploration travel-pace speed burrow-speed climb-speed climbing crawling fly-speed flying hover jumping high-jump long-jump swim-speed swimming difficult-terrain occupied-space unoccupied-space teleportation carrying-capacity large-vehicles'],
 ['amb','Visão e Ambiente','Vision and Environment','environmental-effects bright-light darkness dim-light lightly-obscured heavily-obscured darkvision blindsight tremorsense truesight'],
 ['magia','Magia','Magic','gaining-spells casting-spells cantrip concentration ritual spell spell-attack spellcasting-focus illusions area-of-effect magical-effect shape-shifting possession telepathy curses curses-and-magical-contagions attunement'],
 ['perigo','Perigos, Armadilhas e Venenos','Hazards, Traps and Poisons','traps hazard fear-and-mental-stress poison poisons harvesting-poison sample-poisons'],
 ['social','Criaturas e Interação Social','Creatures and Social Interaction','social-interaction attitude creature creature-type monster nonplayer-character stat-block size challenge-rating telepathy'],
 ['equip','Equipamento, Armas e Comércio','Equipment, Weapons and Trade','armor-training armor-and-shield-training one-at-a-time weapons weapon-properties improvised-weapons finesse heavy light loading range reach thrown two-handed versatile ammunition purchasing-poison lifestyle-expenses food-drink-and-lodging hirelings spellcasting coins tools tool-proficiency']];
const TAGPT={Action:'Ação','Area of Effect':'Área de Efeito',Attitude:'Atitude',Condition:'Condição',Hazard:'Perigo'};
const TAGG={Action:'acoes','Area of Effect':'magia',Attitude:'social',Condition:'cond',Hazard:'perigo'};
/* id sem o sufixo do glossário → grupo; "reach" e "spellcasting" importados são de equipamento, não os do glossário */
function rgroup(id,tag,imp){const k=id.replace(/-glossary$/,'');if(/sidekick/i.test(k))return'sidekick';if(tag&&TAGG[tag])return TAGG[tag];
 const l=RGROUPS.filter(g=>g[3].split(' ').includes(k));const g=imp?l[l.length-1]:l[0];return g?g[0]:'base'}
const gname=k=>{const g=RGROUPS.find(q=>q[0]===k);return EN()?g[2]:g[1]};
const gsort=(a,b)=>RGROUPS.findIndex(g=>g[0]===a.gk)-RGROUPS.findIndex(g=>g[0]===b.gk)||a.name.localeCompare(b.name,EN()?'en':'pt');
const rglist=entries=>{entries.sort(gsort);return{cols:[['tp','Tipo']],group:x=>x.grupo,cards:true,filters:[['grupo','Grupo',[...new Set(entries.map(x=>x.grupo))]]]}};
A['regras-srd']=d=>{const entries=d.items.map(x=>{const id=x.id||norm(x.item).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+(x.chapter==='Rules Glossary'?'-glossary':''),gk=rgroup(id,x.tag),tp=x.tag?(EN()?x.tag:TAGPT[x.tag]||x.tag):(EN()?'Rule':'Regra');
  return{id,name:x.item,gk,grupo:gname(gk),tp,tag:x.tag||'',md:x.text,heads:[...x.text.matchAll(/^#{1,6}[ \t]+(.+)$/gm)].map(m=>m[1])}});
 return{attribution:d.attribution,entries,facts:x=>[['Grupo',x.grupo],['Tipo',x.tp]],list:rglist(entries)}};
/* idiomas no formato do D&D 3.5; Aquan, Auran, Ignan e Terran ficam só como Primordial (pedido do Rafael, 2026-12-23) */
A.idiomas=d=>({note:d.note,entries:d.items.map(x=>({id:x.id||norm(x.item),name:x.item,sp:x.speakers,al:x.alphabet,desc:x.desc||'',short:x.short||'',md:[x.desc,x.text].filter(Boolean).join('\n\n')})),facts:x=>[['Falantes típicos',x.sp],['Alfabeto',x.al]],list:{cols:[['short','Descrição'],['sp','Falantes típicos'],['al','Alfabeto']]}});
/* despesas do SRD 5.2.1, uma página por assunto */
A.despesas=d=>({attribution:d.attribution,entries:d.items.map(x=>({id:x.id||norm(x.item).replace(/[^a-z0-9]+/g,'-'),name:x.item,md:x.text,heads:[...x.text.matchAll(/^#{1,6}[ \t]+(.+)$/gm)].map(m=>m[1])}))});
/* ferramentas do SRD 5.2.1: as regras primeiro, depois as de artesão e as outras, em ordem alfabética */
A.ferramentas=d=>{const L={Rules:'Regras',"Artisan's Tools":EN()?"Artisan's Tools":'Ferramentas de Artesão','Other Tools':EN()?'Other Tools':'Outras Ferramentas','Musical Instruments':EN()?'Musical Instruments':'Instrumentos Musicais'};return{attribution:d.attribution,
 entries:d.items.map(x=>({id:x.id||norm(x.item).replace(/[^a-z0-9]+/g,'-'),name:x.item,grp:L[x.group],ab:x.ability||'',weight:x.weight||'',cost:x.cost||'',ut:x.utilize||'',md:x.text||(EN()?[['Utilize',x.utilize],['Craft',x.craft],['Variants',x.variants]]:[['Utilizar',x.utilize],['Fabricar',x.craft],['Variantes',x.variants]]).filter(p=>p[1]).map(p=>`**${p[0]}.** ${p[1]}`).join('\n\n'),heads:[...(x.text||'').matchAll(/^#{1,6}[ \t]+(.+)$/gm)].map(m=>m[1])})),
 facts:x=>x.ab?[['Tipo',x.grp],['Atributo',x.ab],['Peso',x.weight],['Custo',x.cost]]:[],
 list:{cls:'tool',cards:true,group:x=>x.grp,cols:[['ab','Atributo'],['weight','Peso'],['cost','Custo'],['ut','Utilizar']]}}};
/* conversões métricas arredondadas a uma casa em tudo o que aparece na tela (pedido do Rafael, 2026-12-27); o que está gravado não muda */
const UNIT=/(?<![\d.,])(\d+)([.,])(\d{2,})(?=\s*(?:kg|km|cm|m³|m|l|litros?|liters?)(?![\wÀ-ú]))/g;
function round(v){if(typeof v==='string')return v.replace(UNIT,(m,i,s,d)=>{if(d.length===3&&i!=='0'&&i.length<4&&d.endsWith('00'))return m;const n=+(i+'.'+d),r=Math.round(n*10)/10||Math.round(n*100)/100;return String(r).replace('.',EN()?'.':',')});
 if(Array.isArray(v))return v.map(round);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,round(x)]));return v}
/* categoria da Biblioteca → arquivos; contagem para os cartões */
const CATS={'Equipamentos de Aventura':[['equipamentos-de-aventura',82,'item','itens']],'Comércio e Despesas':[['despesas',35,'item','itens']],'Ferramentas':[['ferramentas',35,'item','itens']],'Idiomas':[['idiomas',19,'idioma','idiomas']],'Regras':[['regras-srd',180,'regra','regras']],'Regras da Casa':[['regras-da-casa',12,'regra','regras']]};
const files=cat=>CATS[cat]||[];
/* itens importados pelo mestre (Firestore): entram na tabela dos Equipamentos de Aventura; nos outros módulos, num bloco próprio */
const MAST='Maestrias de Arma',MERGE=['equipamentos-de-aventura','regras-srd'],IMPF='_imp',IID='imp-';
/* "Conteúdo de": texto importado que completa uma ferramenta (vem do banco, não do repositório) */
const CONT='Conteúdo de',todos=cat=>window.RGextra?round(window.RGextra(cat)):[],deCont=x=>(x.f.find(p=>p[0]===CONT)||[])[1];
const extra=cat=>todos(cat).filter(x=>!deCont(x));
const fids=cat=>{const l=files(cat).map(x=>x[0]);if(extra(cat).length&&!l.some(f=>MERGE.includes(f)))l.push(IMPF);return l};
/* raça mãe de cada subtipo, e as mães que não têm item próprio: [nome, texto em português, texto em inglês] */
const SPPAI={duergar:'dwarf','hill-dwarf':'dwarf','mountain-dwarf':'dwarf','deep-gnome':'gnome',eladrin:'elf','sea-elf':'elf','shadar-kai':'elf','genasi-air':'genasi','genasi-earth':'genasi','genasi-fire':'genasi','genasi-water':'genasi',githyanki:'gith',githzerai:'gith'};
const SPNOVO={genasi:['Genasi','Os genasi são a prole de gênios e mortais e carregam no sangue o poder de um dos quatro elementos: ar, terra, fogo ou água. Escolha um dos tipos abaixo.','Genasi are the offspring of genies and mortals and carry in their blood the power of one of the four elements: air, earth, fire, or water. Choose one of the types below.'],
 gith:['Gith','Os gith escaparam juntos da escravidão dos illithids e depois se dividiram em dois povos inimigos: os githyanki e os githzerai. Escolha um dos tipos abaixo.','The gith escaped illithid slavery together and later split into two enemy peoples: the githyanki and the githzerai. Choose one of the types below.']};
if(typeof window!=='undefined')window.RGsp={SPPAI,SPNOVO};
const LONG=80;const lb=k=>window.IMP?window.IMP.label(k):k;
function impEntry(x){const v=k=>{const p=x.f.find(q=>norm(q[0])===k);return p?p[1]:''};return{id:IID+x.k,name:x.name,rule:!x.f.length,heads:[...x.text.matchAll(/^#{1,6}[ \t]+(.+)$/gm)].map(m=>m[1]),md:[x.text,...x.f.filter(p=>p[1].length>LONG).map(p=>`**${lb(p[0])}.** ${p[1]}`)].filter(Boolean).join('\n\n'),fn:x.text,weight:v('peso')||'—',cost:v('custo')||'—',facts:x.f.filter(p=>p[1].length<=LONG)}}
/* Armas como wiki (pedido do Rafael, 2026-12-28): cada arma das tabelas tem a própria página */
const PROPS=[['Acuidade','Finesse','Use Força ou Destreza no ataque e no dano (o mesmo nos dois).','Use Strength or Dexterity for the attack and damage rolls (the same for both).'],
 ['Alcance','Reach','Aumenta em 1,5 m o alcance ao atacar e ao fazer Ataques de Oportunidade.','Adds 5 feet to your reach when you attack and for Opportunity Attacks.'],
 ['Arremesso','Thrown','Pode ser arremessada para um ataque à distância; usa o mesmo atributo do ataque corpo a corpo.','Can be thrown to make a ranged attack, using the same ability as for a melee attack.'],
 ['Duas Mãos','Two-Handed','Exige as duas mãos para atacar.','Requires two hands to attack with.'],
 ['Leve','Light','Depois de atacar com ela na ação Atacar, você pode fazer um ataque extra com outra arma Leve como Ação Bônus, sem somar o modificador ao dano (a menos que seja negativo).','After attacking with it in the Attack action, you can make one extra attack with a different Light weapon as a Bonus Action, without adding your modifier to the damage unless it is negative.'],
 ['Munição','Ammunition','Só ataca à distância com munição; cada ataque gasta uma peça. Além do alcance normal há Desvantagem.','You need ammunition to make a ranged attack; each attack expends one piece. Beyond normal range you have Disadvantage.'],
 ['Pesada','Heavy','Desvantagem nos ataques se a sua Força (corpo a corpo) ou Destreza (à distância) for menor que 13.','Disadvantage on attack rolls if your Strength (melee) or Dexterity (ranged) is below 13.'],
 ['Recarga','Loading','Só dispara uma munição por ação, Ação Bônus ou Reação.','You can fire only one piece of ammunition per action, Bonus Action, or Reaction.'],
 ['Versátil','Versatile','Usada com as duas mãos, causa o dano indicado entre parênteses.','Used with two hands, it deals the damage shown in parentheses.']];
const slugA=t=>norm(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const nomeArma=c=>c.replace(/\[\[|\]\]|\*+/g,'').trim();
function armaRows(){const out=[];for(const x of extra('Armas')){let cols=null,tipo='';for(const l of String(x.text||'').split('\n')){const h=l.match(/^#{2,4}\s+(.+)$/);if(h){tipo=h[1].trim();continue}
   if(!/^\s*\|/.test(l)){cols=null;continue}if(isSep(l))continue;const c=l.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
   if(/^(Nome|Name)$/i.test(c[0])){cols=c.some(v=>/^(Maestria|Mastery)$/i.test(v))?c:null;continue}
   if(cols&&c[0]){const nome=nomeArma(c[0]).replace(/\s*\*$/,'');out.push({id:'arma-'+slugA(nome),name:nome,grupo:[x.name,tipo].filter(Boolean).join(' · '),f:cols.slice(1).map((k,i)=>[k,c[i+1]||''])})}}}
 return out.sort((a,b)=>a.name.localeCompare(b.name,'pt'))}
/* na tabela, o nome da arma vira link para a página dela */
const ligaArmas=md=>{let on=false;return String(md).split('\n').map(l=>{if(!/^\s*\|/.test(l)){on=false;return l}if(isSep(l))return l;const m=l.match(/^(\s*\|\s*)([^|]*?)(\s*\|.*)$/);if(!m)return l;
  if(/^(Nome|Name)$/i.test(m[2])){on=/Maestria|Mastery/i.test(l);return l}return on&&m[2]?`${m[1]}[[${nomeArma(m[2]).replace(/\s*\*$/,'')}]]${/\*$/.test(m[2])?' \\*':''}${m[3]}`:l}).join('\n')};
function armaEntry(a){const v=re=>(a.f.find(p=>re.test(p[0]))||[])[1]||'';const en=EN(),ms=v(/^(Maestria|Mastery)$/i),pr=v(/^(Propriedades|Properties)$/i);
 const props=PROPS.filter(p=>norm(pr).includes(norm(p[en?1:0]))).map(p=>`**${p[en?1:0]}.** ${p[en?3:2]}`);
 const mm=get(MAST,IMPF),e=mm&&(mm.entries||[]).find(m=>norm(m.name).trim()===norm(ms).trim());
 const txt=e?e.md.split(/\n\n\*\*(?:Armas|Weapons):\*\*/)[0]:'';
 return{...a,md:[props.length?`### ${en?'Properties':'Propriedades'}\n\n${props.join('\n\n')}`:'',ms?`### ${en?'Mastery':'Maestria'}: [[${ms}]]\n\n${txt}`:''].filter(Boolean).join('\n\n')||a.grupo,heads:[]}}
/* dentro de cada maestria, as armas que a têm (pedido do Rafael, 2026-12-28) */
function armasDaMaestria(e){const n=norm(String(e.name).replace(/\(.*?\)/g,'')).trim();
 return armaRows().filter(a=>norm((a.f.find(p=>/^(Maestria|Mastery)$/i.test(p[0]))||[])[1]||'').trim()===n).map(a=>'[['+a.name+']]')}
function comArmas(e){const a=armasDaMaestria(e);if(!a.length)return e;const t=`**${EN()?'Weapons':'Armas'}:** ${a.join(', ')}.`;return{...e,md:e.md+'\n\n'+t,fn:e.fn+'\n\n'+t}}
/* preço do item mágico: a mesma conta da criação (CR.magic), mais o da peça base (pedido do Rafael, 2026-12-28) */
function precoMagico(x){const C=typeof window!=='undefined'&&window.CR;if(!C||!C.magicPrice)return'';const m=C.magicPrice(x),en=EN(),po=en?' GP':' PO',n=v=>v.toLocaleString(en?'en-US':'pt-BR');
 return m.opts.length?m.opts.map(o=>n(o.cost+m.base)).join(' / ')+po+(m.kind&&!m.fixed?(m.kind==='w'?(en?' + weapon':' + arma'):(en?' + armor':' + armadura')):''):(en?'Priceless':'Sem preço')}
/* descrição breve para a tabela: a primeira frase do primeiro parágrafo */
const resumo=t=>{const p=(String(t||'').split(/\n+/).map(s=>s.trim()).find(s=>s&&!/^(#|\||>|[*-]\s)/.test(s))||'').replace(/\*+/g,''),fs=p.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]?/g)||[p];let f=fs[0].trim();for(let i=1;i<fs.length&&(f.length<45||/(cargas|charges)\.$/.test(f));i++)f=(/(cargas|charges)\.$/.test(f)?'':f+' ')+fs[i].trim();return f.length>110?f.slice(0,108).replace(/\s+\S*$/,'')+'…':f};
function get(cat,file){
 if(file===IMPF){const ex=extra(cat),cols=[];for(const x of ex)for(const[k,v]of x.f)if(!cols.some(c=>norm(c[1])===norm(k)))cols.push(['c'+cols.length,k]);
  /* tabela de rolagem (coluna d100, 1d20…): ordem do dado, do menor para o maior; o "00" vem primeiro (pedido do Rafael) */
  const dc=cols.find(c=>/^1?d\d+$/i.test(c[1].trim())),dv=x=>{const p=dc&&x.f.find(q=>norm(q[0])===norm(dc[1])),n=p?parseInt(p[1],10):NaN;return isNaN(n)?1e9:n},ord=new Map(ex.map(x=>[IID+x.k,dv(x)]));if(dc){cols.splice(cols.indexOf(dc),1);cols.unshift(dc)}
  /* Armaduras e Escudos: tudo à vista, um bloco por categoria, na ordem do livro. Armas: as tabelas abrem no próprio módulo (pedido do Rafael, 2026-12-23) */
  if(cat==='Armaduras'){const tp=x=>(x.f.find(p=>p[0]==='Tipo')||[])[1]||'',rk=t=>{const i=[/leve|light/i,/m[eé]dia|medium/i,/pesada|heavy/i,/escudo|shield/i].findIndex(r=>r.test(t));return i<0?9:i},use=cols.filter(c=>c[1]!=='Tipo');
   return{entries:ex.map(x=>{const e=impEntry(x);for(const[id,k]of use){const p=x.f.find(q=>norm(q[0])===norm(k));e[id]=p?p[1]:''}e.grupo=e.rule?'Regras':tp(x)||'Itens';return e}).sort((a,b)=>a.rule-b.rule||rk(a.grupo)-rk(b.grupo)||a.name.localeCompare(b.name,'pt')),facts:x=>x.facts,list:{title:'Itens importados',cols:use,cards:true,group:x=>x.grupo}}}
  /* Montarias e Veículos: tudo nas tabelas, um grupo por Tipo, com as regras do grupo logo abaixo (pedido do Rafael, 2026-12-23) */
  if(cat==='Montarias e Veículos'){const tp=x=>(x.f.find(p=>p[0]==='Tipo')||[])[1]||'',rk=t=>{const i=[/outros animais|other animals/i,/arreio|tack|tra[cç][aã]o|drawn/i,/^selas?|saddle/i,/barda|barding/i,/aqu[aá]tic|a[eé]reo|waterborne|airborne/i].findIndex(r=>r.test(t));return i<0?9:i},use=cols.filter(c=>c[1]!=='Tipo');
   return{entries:ex.map(x=>{const e=impEntry(x);for(const[id,k]of use){const p=x.f.find(q=>norm(q[0])===norm(k));e[id]=p?p[1]:''}e.grupo=e.rule?'Regras':tp(x)||'Itens';
     /* aluguel: Regra da Casa 12 (pedido do Rafael, 2026-12-29) */
     const pr=x.f.find(p=>/^(custo|cost|pre[çc]o|price)$/i.test(p[0].trim())),al=pr&&window.PO?window.PO.aluguel(x.name,tp(x),pr[1],EN()):'';if(al){e.alg=al;e.facts=[...(e.facts||x.f),['Aluguel',al]]}return e}).sort((a,b)=>a.rule-b.rule||rk(a.grupo)-rk(b.grupo)||a.name.localeCompare(b.name,'pt')),facts:x=>x.facts,list:{title:'Itens importados',cols:use.flatMap(c=>/^(custo|cost|pre[çc]o|price)$/i.test(c[1].trim())?[c,['alg','Aluguel']]:[c]),cards:true,notes:true,group:x=>x.grupo}}}
  /* Maestrias de Arma: só a lista aberta, numa tabela, com as maestrias de escudo num grupo (pedido do Rafael, 2026-12-23) */
  if(cat===MAST)return{entries:ex.map(impEntry).map(comArmas).sort((a,b)=>a.name.localeCompare(b.name,'pt')),facts:x=>x.facts,list:{title:'Itens importados',mast:true}};
  /* Raças: uma tabela com todas; as colunas saem do próprio texto, nas duas línguas (pedido do Rafael, 2026-12-23) */
  if(cat==='Raças'){
   const tira=s=>s.replace(/^[ \t]*\*{0,2}(Group|Grupo):.*$/m,'').trim();
   const colunas=t=>{const one=re=>{const m=t.match(re);return m?m[1].trim():''},line=l=>one(new RegExp('^\\s*\\*{0,2}(?:'+l+')\\s*:\\*{0,2}\\s*(.+)$','mi'));
    /* formato das linhagens de 5e: "**Speed.** …" sob o título de cada livro; a tabela lê o primeiro livro */
    if(/^\*\*(Ability Score Increase|Aumento de Valor de Atributo)\.\*\*/m.test(t)){const sec=t.split(/^### .*$/m).find(s=>/^\*\*(Speed|Deslocamento)\.\*\*/m.test(s))||t,g=l=>{const m=sec.match(new RegExp('^\\*\\*(?:'+l+')\\.\\*\\*\\s*(.+)$','m'));return m?m[1]:''};
     const sz=g('Size|Tamanho'),tam=[[/Medium|Médi[oa]/i,EN()?'Medium':'Médio'],[/Small|Pequen[oa]/i,EN()?'Small':'Pequeno']].filter(([re])=>re.test(sz)).map(x=>x[1]);
     return{c0:(g('Creature Type|Tipo de Criatura|Type|Tipo').match(/Humanoide|Humanoid|Feérico|Fey/)||[''])[0],c1:tam.join(' / '),c2:(g('Speed|Deslocamento').match(/\d+(?:[.,]\d+)? m(?![a-z])/)||[''])[0],c3:(sec.match(/^\*\*(?:Darkvision|Visão no Escuro)\.\*\*[^\n]*?(\d+(?:[.,]\d+)? m)(?![a-z])/m)||[])[1]||'',
      c4:[...sec.matchAll(/^\*\*([^*\n]+?)\.\*\*/gm)].map(m=>m[1].trim()).filter(n=>!/^(Ability Score|Aumento de Valor|Age|Idade|Alignment|Alinhamento|Creature Type|Tipo|Size|Tamanho|Speed|Deslocamento|Languages|Idiomas|Life Span|Expectativa)/i.test(n)).join(', ')}}
    const r={c0:line('Creature Type|Tipo de Criatura'),c1:[...new Set(line('Size|Tamanho').match(/Medium|Small|Médio|Pequeno/g)||[])].join(' / '),c2:line('Speed|Deslocamento')};
    /* formato antigo (5e): "* **Speed.** Your walking speed is 9 m." */
    const old=l=>one(new RegExp('^\\*\\s+\\*\\*(?:'+l+')\\.\\*\\*\\s*(.+)$','mi')),tr=(v,m)=>EN()?v:v.replace(/[A-Za-z]+/g,w=>m[w]||w);
    if(!r.c0)r.c0=tr(one(/^\*\s+\*\*Creature Type\.\*\*[^\n]*?\b(Humanoid|Fey|Construct|Monstrosity|Aberration)\b/m),{Humanoid:'Humanoide',Fey:'Feérico',Construct:'Constructo',Monstrosity:'Monstruosidade',Aberration:'Aberração'});
    if(!r.c1)r.c1=tr([...new Set(old('Size').match(/Medium|Small/g)||[])].join(' / '),{Medium:'Médio',Small:'Pequeno'});
    if(!r.c2)r.c2=(old('Speed').match(/\d+(?:,\d+)? m(?![a-z])/)||[''])[0];
    r.c3=one(/\*\*(?:Darkvision|Visão no Escuro)\.?\*\*[^\n]*?(\d+(?:[.,]\d+)? m)(?![a-z])/);
    const after=t.split(/^#{0,6}[ \t]*\**(?:[\p{L}’' ]+ Traits|Traços d[eoa] [\p{L}’' ]+)\**[ \t]*$/miu);
    const antigo=!after[1]&&/^\*\s+\*\*Speed\.\*\*/m.test(t);
    if(antigo){const sec=t.split(/^## (?!Protector|Scourge|Fallen).*$/m).find(s=>/\*\*Speed\.\*\*/.test(s))||t;
     r.c4=[...sec.matchAll(/^\*\s+\*\*([^*\n]+?)\.\*\*/gm)].map(m=>m[1].trim()).filter(n=>!/^(Ability Score|Age|Alignment|Creature Type|Size|Speed|Languages)/i.test(n)).join(', ');return r}
    r.c4=[...(after[1]||t).matchAll(/^[ \t]*\*{2,3}([^*\n]+?)(?:[.:]\*{2,3}|\*{2,3}[.:])/gm)].map(m=>m[1].trim()).filter(n=>!/^(Forest|Rock)\s+Gnome$/.test(n)).filter(n=>!/^(Creature Type|Size|Speed|Tipo de Criatura|Tamanho|Deslocamento|Group|Grupo)/i.test(n)).join(', ');return r};
   /* subtipos ficam dentro da raça mãe (pedido do Rafael, 2026-12-28): os itens continuam separados no banco */
   const byName=(a,b)=>a.name.localeCompare(b.name,'pt'),tem=k=>ex.some(y=>y.k===k),kids=k=>ex.filter(y=>SPPAI[y.k]===k).sort(byName);
   const base=ex.filter(y=>{const p=SPPAI[y.k];return!(p&&(SPNOVO[p]||tem(p)))});
   for(const k in SPNOVO)if(kids(k).length&&!tem(k))base.push({k,name:SPNOVO[k][0],text:SPNOVO[k][EN()?2:1],f:[],novo:1});
   const desce=t=>t.replace(/^(#{1,5}) /gm,'#$1 ');
   const entries=base.map(x=>{const e=impEntry({...x,f:[]}),own=tira(x.text),f=kids(x.k),cs=(x.novo?f.map(y=>colunas(tira(y.text))):[colunas(own)]);
    for(const c of['c0','c1','c2','c3'])e[c]=[...new Set(cs.map(y=>y[c]).filter(Boolean))].join(' / ');
    e.c4=x.novo?'':cs[0].c4;e.c5=f.map(y=>y.name).join(', ');
    e.md=e.fn=[own,f.length?'## '+(EN()?'Types':'Tipos'):'',...f.map(y=>'### '+y.name+'\n\n'+desce(tira(y.text)))].filter(Boolean).join('\n\n');
    e.heads=[...e.md.matchAll(/^#{1,6}[ \t]+(.+)$/gm)].map(m=>m[1]);e.rule=false;return e}).sort(byName);
   const use=[['c0','Tipo de Criatura'],['c1','Tamanho'],['c2','Deslocamento'],['c3','Visão no Escuro'],['c4','Traços'],...(entries.some(e=>e.c5)?[['c5','Tipos']]:[])];
   return{entries,facts:()=>[],list:{title:'Itens importados',cols:use}}}
  if(cat==='Armas'){const rk=n=>{const i=[/simples|simple/i,/marcia|martial/i,/muni|ammunition/i].findIndex(r=>r.test(n));return i<0?9:i};
   return{entries:ex.map(impEntry).map(e=>({...e,md:ligaArmas(e.md)})).sort((a,b)=>rk(a.name)-rk(b.name)||a.name.localeCompare(b.name,'pt')),facts:x=>x.facts,list:{title:'Itens importados',full:true}}}
  const use=cols.filter(c=>!(cat==='Subclasses'&&c[1]==='Classe')&&!ex.some(x=>x.f.some(p=>norm(p[0])===norm(c[1])&&p[1].length>LONG))).slice(0,8);const mix=ex.some(x=>x.f.length)&&ex.some(x=>!x.f.length);
  /* Itens Mágicos: uma tabela com tipo e raridade, com filtro pelos dois (pedido do Rafael, 2026-12-27) */
  if(cat==='Itens Mágicos'){const g=(x,k)=>(x.f.find(p=>p[0]===k)||[])[1]||'',RAR=[['Comum','Common',/(^|[^a-z])comum\b|(^|[^a-z])common\b/i],['Incomum','Uncommon',/incomum|uncommon/i],['Raro','Rare',/(?<!muito )(?<!very )\b(raro|rare)\b/i],['Muito Raro','Very Rare',/muito raro|very rare/i],['Lendário','Legendary',/lend[aá]rio|legendary/i],['Artefato','Artifact',/artefato|artifact/i],['Varia','Varies',/varia|varies/i]],rn=r=>r[EN()?1:0];
   const entries=ex.map(x=>{const r=g(x,'Raridade'),preco=precoMagico(x);return{...impEntry(x),rule:false,preco,tipo:g(x,'Tipo'),raridade:r,rar:RAR.filter(y=>y[2].test(r)).map(rn),facts:preco?[...x.f,['Preço',preco]]:x.f,resumo:resumo(x.text)}}).sort((a,b)=>a.name.localeCompare(b.name,'pt'));
   return{entries,facts:x=>x.facts,list:{title:'Itens importados',cls:'mag',cols:[['resumo','Descrição'],['tipo','Tipo'],['raridade','Raridade'],['preco','Preço']],filters:[['rar','Raridade',RAR.map(rn).filter(n=>entries.some(e=>e.rar.includes(n)))],['tipo','Tipo',[...new Set(entries.map(e=>e.tipo).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'))]]}}}
  /* Monstros: tabela com tipo, ND, CA e PV; filtros por tipo e por ND (pedido do Rafael, 2026-12-27) */
  if(cat==='Monstros'){const g=(x,a,b)=>(x.f.find(p=>p[0]===a||p[0]===b)||[])[1]||'',cr=v=>v.includes('/')?1/(+v.split('/')[1]||1):+v,uniq=a=>[...new Set(a.filter(Boolean))];
   const entries=ex.map(x=>({...impEntry(x),rule:false,tipo:g(x,'Tipo','Type'),tipoF:g(x,'Tipo','Type').replace(/ \(.*/,''),nd:g(x,'ND','CR'),ca:g(x,'CA','AC').replace(/ \(.*/,''),pv:g(x,'PV','HP').replace(/ \(.*/,''),facts:x.f})).sort((a,b)=>a.name.localeCompare(b.name,'pt'));
   return{entries,facts:x=>x.facts,list:{title:'Itens importados',cols:[['tipo','Tipo'],['nd','ND'],['ca','CA'],['pv','PV']].map(([k,l])=>[k,lb(l)]),filters:[['tipoF','Tipo',uniq(entries.map(e=>e.tipoF)).sort((a,b)=>a.localeCompare(b,'pt'))],['nd','ND',uniq(entries.map(e=>e.nd)).sort((a,b)=>cr(a)-cr(b))]]}}}
  /* Talentos: filtro por categoria (pedido do Rafael, 2026-12-27) */
  const fc=cat==='Talentos'&&use.find(c=>norm(c[1])==='categoria');
  const sb=cat==='Subclasses';const cls=sb?[...new Set(ex.map(x=>(x.f.find(p=>p[0]==='Classe')||[])[1]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt')):[];
  /* Maldições: agora no banco do mestre, fora do repositório público (pedido do Rafael, 2026-12-27) */
  if(cat==='Maldições'){const g=(x,k)=>(x.f.find(p=>p[0]===k)||[])[1]||'';
   return{entries:ex.map(x=>({...impEntry(x),rule:false,dado:g(x,'d20'),desc:x.f.length?x.text:resumo(x.text),ef:g(x,'Efeito'),rit:g(x,'Ritual de quebra'),facts:x.f})).sort((a,b)=>(+a.dado||0)-(+b.dado||0)),facts:x=>x.facts.filter(p=>p[1].length<=LONG),list:{title:'Itens importados',cls:'rgwide',cols:[['dado','d20'],['desc','Descrição'],['ef','Efeito'],['rit','Ritual de quebra']].map(([k,l])=>[k,lb(l)])}}}
  /* Magias: categoria de Concentração Expandida, com filtro (2026-12-27) */
  if(cat==='Magias'){const ce=x=>(x.f.find(p=>p[0]==='Concentração Expandida')||[])[1]||'';
   return{entries:ex.map(x=>{const e=impEntry(x);for(const[id,k]of use){const p=x.f.find(q=>norm(q[0])===norm(k));e[id]=p?p[1]:''}e.ce=ce(x);return e}).sort((a,b)=>a.name.localeCompare(b.name,'pt')),facts:x=>x.facts,list:{title:'Itens importados',cols:[...use.filter(c=>norm(c[1])!=='concentracao expandida'),['ce','CE']],paged:true,groupSpells:true,filters:[['ce','CE',['CM','CI','CZ','CL']]]}}}
  const R={entries:ex.map(x=>{const e=impEntry(x);for(const[id,k]of use){const p=x.f.find(q=>norm(q[0])===norm(k));e[id]=p?p[1]:''}if(sb){const p=x.f.find(q=>q[0]==='Classe');e.classe=p?p[1]:'';if(!x.text)e.vazio=true}return e}).sort((a,b)=>mix&&a.rule-b.rule||dc&&ord.get(a.id)-ord.get(b.id)||sb&&(a.classe||'~').localeCompare(b.classe||'~','en')||a.name.localeCompare(b.name,'pt')),facts:x=>x.facts,list:{title:'Itens importados',cols:use,paged:!dc&&!sb,...(cat==='Magias'?{groupSpells:true}:{}),...(cls.length>1?{filters:[['classe','Classe',cls]]}:{}),...(sb?{cards:true,group:x=>x.classe||'Sem classe'}:mix?{cards:true,group:x=>x.rule?'Regras':'Itens'}:{})}};if(fc){R.list.filters=[[fc[0],'Categoria',[...new Set(R.entries.map(x=>x[fc[0]]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'))]]}return R}
 const m=DATA[file];
 if(file==='ferramentas'&&m){const c=Object.fromEntries(todos(cat).filter(deCont).map(x=>[deCont(x),x.text]));return Object.keys(c).length?{...m,entries:m.entries.map(e=>c[e.id]?{...e,md:[e.md,c[e.id]].filter(Boolean).join('\n\n')}:e)}:m}
 if(!MERGE.includes(file)||!m)return m;const ex=extra(cat);if(!ex.length)return m;
 if(file==='regras-srd'){const entries=m.entries.concat(ex.map(x=>{const e=impEntry(x),gk=rgroup(x.k,'',true);return{...e,rule:false,gk,grupo:gname(gk),tp:EN()?'Rule':'Regra'}}));return{...m,entries,list:rglist(entries)}}
 return{...m,entries:m.entries.concat(ex.map(impEntry)).sort((a,b)=>a.name.localeCompare(b.name,'pt'))}}

/* tira da lista os itens de Unearthed Arcana e de World of Warcraft (nome, livro, grupo ou a linha de fonte) */
function noUA(m){if(!m)return m;if(!m.entries)m.entries=[];const bad=x=>NOPE.test([x.name,x.sub,x.kind,x.src,x.group,x.grp,x.type].filter(v=>typeof v==='string').join(' '))||NOPE.test(String(x.md||'').slice(0,300).split(/\n\n/).filter(l=>/fonte|source|livro/i.test(l)).join(' '));
 m.entries=m.entries.filter(x=>!bad(x));if(m.secs)m.secs=m.secs.filter(x=>!NOPE.test(x.t||''));if(m.list&&m.list.filters)m.list.filters=m.list.filters.map(([k,l,o])=>[k,l,(o||[]).filter(v=>!NOPE.test(String(v)))]);return m}

/* ---------- carregamento ---------- */
const DATA={},ST={};
function need(file){if(file===IMPF)return;if(DATA[file]||ST[file]==='load')return;ST[file]='load';
 I18N.json(file).then(j=>{DATA[file]=noUA(A[file](round(j)));ST[file]='ok'}).catch(e=>{console.error('regras',file,e);ST[file]='err'}).then(()=>{if(window.RGrender)window.RGrender()})}
const ready=fs=>fs.every(f=>f===IMPF||DATA[f]);

/* ---------- telas ---------- */
const HOUSE='Regras da Casa';
function sovereign(cat){
 return cat===HOUSE?`<div class="rgsov"><b>Regras soberanas.</b> Regras da Casa têm precedência quando ativadas.</div>`:'';
}
const href=(cat,file,id)=>`#biblioteca/${encodeURIComponent(cat)}/${encodeURIComponent(file+'~'+id)}`;
const PG=60;
/* módulo que mostra o texto inteiro de cada item; a busca filtra as linhas das tabelas */
function fullHtml(cat,file,l,f){const q=norm(f.q);
 const parts=l.map(x=>{let t=x.md;if(q&&!norm(x.name).includes(q)){let hit=false;t=t.split('\n').filter((s,i,a)=>{if(!/^\s*\|/.test(s))return true;if(/^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(s)||/^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(a[i+1]||''))return true;const ok=norm(s).includes(q);if(ok)hit=true;return ok}).join('\n');if(!hit)return''}
  return`<div class="rgcard"><h4><a href="${href(cat,file,x.id)}">${esc(x.name)}</a></h4><div class="rgmd">${md(t,{skipTitle:x.name,heads:x.heads})}</div></div>`}).join('');
 return parts||'<div class="empty">Nada encontrado com esses filtros.</div>'}
/* linhas da tabela de maestrias: cada página é uma propriedade; a de escudo vira uma linha por "**Nome.**";
   a página que traz a tabela repetida só contribui com o texto de introdução */
function mastRows(l){const g=[{g:'Propriedades de Maestria',rows:[],note:[]},{g:'Maestria com Escudo',rows:[],note:[]}];
 for(const x of l){const t=String(x.md??x.text??'');
  if(/escudo|shield/i.test(x.name)){let cur=null;for(const p of t.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean)){const d=p.match(/^(?:\*{2,3}([^*\n]+?)[.:]?\*{2,3}[.:]?|#{2,6}\s+(.+))\s*([\s\S]*)$/);
     if(d){cur={name:(d[1]||d[2]).trim(),ps:d[3]?[d[3]]:[],x};g[1].rows.push(cur)}else if(cur)cur.ps.push(p);else g[1].note.push(p)}
    if(!cur){g[1].rows.push({name:x.name,ps:g[1].note.splice(0),x})}}
  else if(t.split('\n').some(isSep))g[0].note.push(t.split('\n').filter(s=>!/^\s*\|/.test(s)).join('\n').trim());
  else g[0].rows.push({name:x.name,ps:t.split(/\n\s*\n/).filter(Boolean),x})}
 return g}
function mastHtml(cat,file,l,f){const q=norm(f.q);let n=0;
 const body=mastRows(l).map(g=>{const a=g.rows.filter(r=>!q||norm(r.name+' '+r.ps.join(' ')).includes(q));n+=a.length;return a.length?`<tr class="rggr"><th colspan="2" style="text-align:left;padding-top:18px">${esc(g.g)}</th></tr>`+a.map(r=>`<tr><td style="white-space:nowrap"><a href="${href(cat,file,r.x.id)}">${esc(r.name)}</a></td><td>${r.ps.map(inl).join('<br><br>')}</td></tr>`).join('')+(!q&&g.note.length?`<tr><td colspan="2">${g.note.map(s=>`<div class="rgmd">${md(s,{})}</div>`).join('')}</td></tr>`:''):''}).join('');
 return n?`<div class="rgtw"><table class="rgt sheet"><thead><tr><th>Propriedade</th><th>Descrição</th></tr></thead><tbody>${body}</tbody></table></div>`:'<div class="empty">Nada encontrado com esses filtros.</div>'}
function listHtml(cat,file,m,f){
 const L=m.list||{};let l=m.entries||[];if(!l.length)return'';
 if(L.full)return fullHtml(cat,file,l,f);
 if(L.mast)return mastHtml(cat,file,l,f);
 const q=norm(f.q);if(q)l=l.filter(x=>norm(x.name+' '+(x.sub||'')+' '+(x.kind||'')+' '+(x.type||'')+' '+(x.school||'')).includes(q));
 for(const[k]of L.filters||[]){const v=f['rg_'+k];if(v)l=l.filter(x=>Array.isArray(x[k])?x[k].includes(v):x[k]===v)}
 const total=l.length;let more='';
 if(L.groupSpells&&f.rg_agr)return total?spellGroups(cat,file,l,f.rg_agr):`<div class="empty">Nada encontrado com esses filtros.</div>`;
 if(L.paged){const pg=f.rgpg&&f.rgpg[file]||1;if(l.length>PG*pg){more=`<div class="rgmore"><button data-rgmore="${esc(file)}">Mostrar mais ${Math.min(PG,l.length-PG*pg)} de ${pl(l.length-PG*pg,'restante','restantes')}</button></div>`;l=l.slice(0,PG*pg)}}
 if(!total)return`<div class="empty">Nada encontrado com esses filtros.</div>`;
 const one=x=>{if(L.inline)return`<div class="rgcard"><h4><a href="${href(cat,file,x.id)}">${esc(x.name)}</a></h4>${x.sub?`<div class="rgsub">${esc(x.sub)}</div>`:''}<div class="rgclamp">${md(x.md,{skipTitle:x.name})}</div></div>`;
  return`<a class="rgcard rgl" href="${href(cat,file,x.id)}"><h4>${esc(x.name)}</h4>${x.sub?`<div class="rgsub">${esc(x.sub)}</div>`:''}</a>`};
 const block=a=>{if(L.house)return`<div class="rghouse">${a.map(x=>`<a class="rgcard rgl" href="${href(cat,file,x.id)}"><span class="rgnum">${esc(x.num)}</span><h4>${esc(x.name)}</h4><p>${esc(x.resumo)}</p><div class="rgtags">${x.mods.map(m=>`<span class="pill">${esc(m)}</span>`).join('')}</div></a>`).join('')}</div>`;const C=(L.cols||[]).filter(c=>a.some(x=>{const v=x[c[0]];return v&&v!=='—'&&!(Array.isArray(v)&&!v.length)}));return L.cols&&C.length?T(['Nome',...C.map(c=>c[1])],a.map(x=>{const r=[x.name,...C.map(c=>String(x[c[0]]??'')||'—')];r._href=href(cat,file,x.id);return r}),'sheet'+(L.cls?' '+L.cls:'')):`<div class="rgcards">${a.map(one).join('')}</div>`};
 let body;
 if(L.group&&!(f.rg_lvlT||q)&&!L.paged||L.group&&L.cards){const g=new Map();for(const x of l){const k=L.group(x);if(!g.has(k))g.set(k,[]);g.get(k).push(x)}
  const notes=a=>L.notes?[...new Set(a.map(x=>x.md).filter(Boolean))].map(t=>`<div class="rgmd">${md(t,{})}</div>`).join(''):'';
  body=[...g].map(([k,a])=>g.size>1?`<h3 class="rgg">${esc(k)} <small>${a.length}</small></h3>${block(a)}${notes(a)}`:block(a)+notes(a)).join('')}
 else body=block(l);
 return body+more}
/* Magias: agrupar pela lista de classe ou pela escola, lidas da linha em itálico de cada magia (pedido do Rafael, 2026-12-27) */
const SCHOOLS=/Abjuração|Conjuração|Adivinhação|Encantamento|Evocação|Ilusão|Necromancia|Transmutação|Abjuration|Conjuration|Divination|Enchantment|Evocation|Illusion|Necromancy|Transmutation/;
function spellInfo(t){const h=(String(t||'').match(/^\*[^*\n]*\([^)]*\)\*|^(?:Level \d+ \w+|\w+ Cantrip) \([^)]*\)[ \t]*$/m)||[''])[0],c=h.match(/\(([^)]*)\)/),sc=h.match(SCHOOLS),l=String(t||'').split('\n')[0].match(/\d/);return{lv:l?+l[0]:0,cls:c?c[1].split(/,\s*/):[],school:sc?sc[0]:''}}
function spellGroups(cat,file,l,by){const en=EN(),rows=l.filter(x=>!(x.facts||[]).some(p=>p[0]==='Categoria')).map(x=>({x,...spellInfo(x.md)})),g=new Map(),rest=en?'No description yet':'Ainda sem descrição';
 for(const r of rows)for(const k of (by==='escola'?[r.school]:r.cls.length?r.cls:[''])){const n=k||rest;if(!g.has(n))g.set(n,[]);g.get(n).push(r)}
 const az=(a,b)=>a.localeCompare(b,en?'en':'pt');
 return[...g].sort((a,b)=>(a[0]===rest)-(b[0]===rest)||az(a[0],b[0])).map(([k,a])=>`<details class="rgsec"><summary><b>${esc(k)}</b> (${a.length})</summary><div class="rgmd">${[0,1,2,3,4,5,6,7,8,9].map(n=>{const q=a.filter(r=>r.lv===n).sort((p,q)=>az(p.x.name,q.x.name));return q.length?`<h4>${n?(en?`Level ${n}`:`${n}º círculo`):(en?'Cantrips':'Truques')} (${q.length})</h4><p>${q.map(r=>`<a href="${href(cat,file,r.x.id)}">${esc(r.x.name)}</a>`).join(' · ')}</p>`:''}).join('')}</div></details>`).join('')}
function groupSel(f){const en=EN(),o=[['',en?'Group: none':'Agrupar: não'],['classe',en?'Class Spell Lists':'Listas de magias por classe'],['escola',en?'Spells by School of Magic':'Magias por escola de magia']];return`<label class="nsel" data-noi18n><select data-rgf="agr" aria-label="${en?'Group spells':'Agrupar magias'}">${o.map(([v,t])=>`<option value="${v}"${(f.rg_agr||'')===v?' selected':''}>${t}</option>`).join('')}</select></label>`}
function filtersHtml(file,m,f){const L=m.list||{};const gs=L.groupSpells?groupSel(f):'';if(!L.filters)return gs;return gs+L.filters.map(([k,lab,opts])=>`<label class="nsel"><select data-rgf="${k}" aria-label="${esc(lab)}"><option value="">${esc(lab)}: todos</option>${opts.map(o=>`<option value="${esc(o)}"${f['rg_'+k]===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}
function secsHtml(secs){return(secs||[]).filter(s=>s.html).map(s=>`<section class="rgsec">${s.t?`<h3 class="rgst">${esc(s.t)}${s.sub?` <small>${esc(s.sub)}</small>`:''}</h3>`:''}<div class="rgmd">${s.html}</div></section>`).join('')}
function toc(secs){const t=(secs||[]).filter(s=>s.t&&s.html);return t.length>2?`<div class="rgtoc">${t.map((s,i)=>`<button data-rgjump="${i}">${esc(s.t)}</button>`).join('')}</div>`:''}
/* Comércio e Despesas: uma única tabela, agrupada por assunto, com as linhas das páginas do SRD e dos itens importados;
   o texto de regras de cada página fica abaixo (pedido do Rafael, 2026-12-23) */
const ONE='Comércio e Despesas';
const cel=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
const isSep=l=>/^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(l||'');
/* separa um texto em grupos de linhas (tabelas e títulos "### Nome (preço)") e o que sobra de regra */
function split(name,text){const groups=[],rest=[],ls=String(text||'').split('\n');let tit='';
 const add=(g,row)=>{let x=groups.find(q=>q.g===g);if(!x)groups.push(x={g,rows:[]});x.rows.push(row)};
 for(let i=0;i<ls.length;i++){const l=ls[i];
  const h=l.match(/^###\s+(.+?)\s*\(([^()]+)\)\s*$/);
  if(h){const d=[];while(i+1<ls.length&&!/^#|^\s*\||^\*\*/.test(ls[i+1])){i++;if(ls[i].trim())d.push(ls[i].trim())}add(name,[h[1],h[2],d.join(' ')]);continue}
  const b=l.match(/^\s*(?:\*\*([^*]+)\*\*|#{2,6}\s+(.+?))\s*$/);
  if(b){let j=i+1;while(j<ls.length&&!ls[j].trim())j++;if(/^\s*\|/.test(ls[j]||'')&&isSep(ls[j+1])){tit=(b[1]||b[2]).trim();continue}}
  if(/^\s*\|/.test(l)&&isSep(ls[i+1])){const hd=cel(l);let c=hd.findIndex(x=>/cost|custo|value|valor/i.test(x));if(c<1)c=hd.length-1;const un=(hd[c].match(/\b(GP|PO)\b/)||[])[1];
   for(i+=2;i<ls.length&&/^\s*\|/.test(ls[i]);i++){const r=cel(ls[i]);const first=/^[\d–-]+$/.test(r[0])?`${hd[0]} ${r[0]}`:r[0];add(tit||name,[first,(r[c]||'—')+(un?' '+un:''),hd.map((x,k)=>k&&k!==c&&r[k]?r[k]:'').filter(Boolean).join(' · ')])}
   i--;tit='';continue}
  rest.push(l)}
 return{groups,rest:rest.join('\n').replace(/\n{3,}/g,'\n\n').trim()}}
function oneView(cat,fs,f){const q=norm(f.q),rows=[],notes=[];
 for(const file of fs){for(const x of get(cat,file).entries||[]){const s=split(x.name,x.md),link=href(cat,file,x.id);/* só existe PO (Regra da Casa 11): o quadro de valores das moedas sai */
 for(const g of s.groups)if(!/(valor(es)? das moedas|coin values?|^moedas$|^coins$)/i.test(g.g))rows.push({g:g.g,link,rows:g.rows});if(s.rest)notes.push([x.name,s.rest,link])}}
 const az=(a,b)=>a.localeCompare(b,'pt',{numeric:true});const gs=[...new Set(rows.map(r=>r.g))].sort(az).map(g=>{const l=rows.filter(r=>r.g===g);return{g,link:l[0].link,rows:l.flatMap(r=>r.rows.map(c=>Object.assign(c.slice(),{link:r.link}))).sort((a,b)=>az(a[0],b[0]))}});notes.sort((a,b)=>az(a[0],b[0]));
 let n=0;const body=gs.map(g=>{const a=g.rows.filter(r=>!q||norm(r.join(' ')+' '+g.g).includes(q));n+=a.length;return a.length?`<tr class="rggr"><th colspan="3" style="text-align:left;padding-top:18px">${esc(g.g)}</th></tr>`+a.map(r=>`<tr><td>${inl(r[0])}</td><td style="white-space:nowrap">${inl(r[1])}</td><td>${inl(r[2]||'—')}</td></tr>`).join(''):''}).join('');
 const tab=n?`<div class="rgtw"><table class="rgt sheet"><thead><tr><th>${esc('Nome')}</th><th>${esc('Custo')}</th><th>${esc('Detalhes')}</th></tr></thead><tbody>${body}</tbody></table></div>`:'<div class="empty">Nada encontrado com esses filtros.</div>';
 const reg=!q&&notes.length?`<section class="rgsec"><h3 class="rgst">${esc('Regras')}</h3>${notes.map(([t,x,l])=>`<h3 class="rgg">${esc(t)}</h3><div class="rgmd">${md(x,{skipTitle:t})}</div>`).join('')}</section>`:'';
 return`<section class="rgsec">${tab}</section>${reg}`}
/* quantos itens há dentro das tabelas importadas (Armas e Comércio gravam uma tabela por página) */
const ROWMODS=['Armas',ONE];
function rows(cat,list){if(cat===MAST)return mastRows(list).reduce((a,g)=>a+g.rows.length,0);if(!ROWMODS.includes(cat))return list.length;return list.reduce((a,x)=>a+(split(x.name,x.text).groups.reduce((n,g)=>n+g.rows.length,0)||1),0)}
function catView(cat,f){
 const fs=fids(cat);if(!fs.length)return'';fs.forEach(need);
 if(fs.some(x=>ST[x]==='err'))return`<div class="empty">Não consegui abrir as regras desta categoria. Recarregue a página para tentar de novo.</div>`;
 if(!ready(fs))return`<div class="rgload"><span class="rgspin"></span>Carregando regras…</div>`;
 const searchable=fs.some(x=>(get(cat,x).entries||[]).length);
 let html='';
 if(searchable)html+=`<div class="ntool"><label class="srch"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input data-q="1" placeholder="Buscar em ${esc(window.IMP?window.IMP.catN(cat):cat)}…" value="${esc(f.q)}" autocomplete="off" aria-label="Buscar em ${esc(window.IMP?window.IMP.catN(cat):cat)}"></label>${fs.map(x=>filtersHtml(x,get(cat,x),f)).join('')}</div>`;
 if(cat===ONE)html+=oneView(cat,fs,f);
 for(const file of cat===ONE?[]:fs){const m=get(cat,file);const many=fs.length>1;
  let part='';
  if(m.intro&&!f.q)part+=m.introFold?`<section class="rgsec"><h3 class="rgst">${esc(m.introTitle||'Introdução')}</h3><a class="rgcard rgl" href="${href(cat,file,'_intro')}"><h4>${esc(m.introTitle||'Introdução')}</h4><div class="rgsub">Abrir texto completo</div></a></section>`:`<section class="rgsec"><div class="rgmd rgintro">${m.intro}</div></section>`;
  if(!f.q){part+=toc(m.secs)+secsHtml(m.secs)}
  if(m.entries&&m.entries.length)part+=`<section class="rgsec">${many||m.secs?`<h3 class="rgst">${esc((m.list&&m.list.title)||m.title||cat)}</h3>`:''}${listHtml(cat,file,m,f)}</section>`;
  html+=many&&m.title&&!(m.entries&&m.entries.length)?`<h2 class="rgmod">${esc(m.title)}</h2>${part}`:part}
 const m0=get(cat,fs[0]);if(m0.note)html+=`<p class="rgnote">${esc(m0.note)}</p>`;
 const eo=m0.enOnly&&!(window.I18N&&window.I18N.en)?'<p class="rgnote">O texto deste módulo só existe em inglês, por isso é igual nas duas versões.</p>':'';
 return`<div class="rg">${sovereign(cat)}${eo}${html}</div>`}
function getEntry(cat,key){const i=key.indexOf('~');if(i<0)return null;const file=key.slice(0,i),id=key.slice(i+1);if(!fids(cat).includes(file))return null;need(file);const m=get(cat,file);if(!m)return{file,id,loading:ST[file]==='load'};
 if(cat==='Armas'&&id.startsWith('arma-')){const l=armaRows(),a=l.find(e=>e.id===id);if(!a)return{file,id,m,missing:true};const es=l.map(armaEntry);return{file,id,m:{entries:es,facts:x=>x.f.filter(p=>p[1]&&p[1]!=='—')},x:es.find(e=>e.id===id)}}
 if(id==='_intro')return{file,id,m,x:{name:m.introTitle||'Introdução',intro:true}};const x=(m.entries||[]).find(e=>String(e.id)===id);return x?{file,id,m,x}:{file,id,m,missing:true}}
function entryName(cat,key){const e=getEntry(cat,key);return e&&e.x?e.x.name:e&&e.loading?'…':'Não encontrado'}
/* Classes: lista de magias montada na hora, a partir da linha de classes de cada magia (pedido do Rafael, 2026-12-27) */
function spellList(x){const en=window.I18N&&window.I18N.en,all=window.RGextra?window.RGextra('Magias'):[];
 const rows=all.map(s=>{const c=s.text.match(/^\*[^*\n]*\(([^)]*)\)\*/m)||s.text.match(/^(?:Level \d+ \w+|\w+ Cantrip) \(([^)]*)\)\s*$/m),l=s.text.split('\n')[0].match(/\d/);return{s,lv:l?+l[0]:0,cls:c?c[1].split(/,\s*/):null}}).sort((a,b)=>a.s.name.localeCompare(b.s.name,en?'en':'pt'));
 const mine=rows.filter(r=>r.cls&&r.cls.includes(x.name)),none=rows.filter(r=>!r.cls);if(!mine.length)return'';
 const groups=l=>[0,1,2,3,4,5,6,7,8,9].map(n=>{const g=l.filter(r=>r.lv===n);return g.length?`<h4>${n?(en?`Level ${n}`:`${n}º círculo`):(en?'Cantrips':'Truques')} (${g.length})</h4><p>${g.map(r=>`<a href="${href('Magias',IMPF,IID+r.s.k)}">${esc(r.s.name)}</a>`).join(' · ')}</p>`:''}).join('');
 return`<div class="box rgbody rgspells" data-noi18n><div class="rgmd"><h3>${en?`${esc(x.name)} Spell List`:`Lista de magias de ${esc(x.name)}`} (${mine.length})</h3>${groups(mine)}${none.length?`<details><summary>${en?'No description yet, class not defined':'Ainda sem descrição, classe não definida'} (${none.length})</summary>${groups(none)}</details>`:''}</div></div>`}
function entryView(cat,key){const e=getEntry(cat,key);
 if(!e)return`<div class="empty">Conteúdo não encontrado. <a href="#biblioteca/${encodeURIComponent(cat)}">Voltar</a></div>`;
 if(e.loading)return`<div class="rgload"><span class="rgspin"></span>Carregando regras…</div>`;
 if(!e.x)return`<div class="empty">Conteúdo não encontrado. <a href="#biblioteca/${encodeURIComponent(cat)}">Voltar</a></div>`;
 const{m,x,file}=e;let body='',facts=[];
 if(x.intro)body=`<div class="rgmd">${m.intro}</div>`;
 else if(x.gloss)body=`<div class="rgtoc">${[...new Set(x.gloss.map(g=>norm(g.t)[0].toUpperCase()))].map(L=>`<button data-rgletter="${L}">${L}</button>`).join('')}</div>${x.gloss.map(g=>`<section class="rgsec rggl" data-l="${norm(g.t)[0].toUpperCase()}"><h3 class="rgst">${esc(g.t)}</h3><div class="rgmd">${g.html}</div></section>`).join('')}`;
 else if(x.cards)body=toc(x.secs)+`<div class="rgareas">${x.secs.map(s=>`<section class="rgsec rgarea${s.wide?' wide':''}"><h3 class="rgst">${esc(s.t)}</h3><div class="rgmd">${s.html}</div></section>`).join('')}</div>`;
 else if(x.secs)body=toc(x.secs)+secsHtml(x.secs);
 else body=`<div class="rgmd">${md(x.md,{skipTitle:x.name,heads:x.heads})}</div>`;
 if(m.facts)facts=m.facts(x);else if(m.list&&m.list.cols)facts=m.list.cols.map(([k,l])=>[l,Array.isArray(x[k])?x[k].join(', '):x[k]]).filter(a=>a[1]&&a[1]!=='—');
 const tags=[x.sub&&!(m.list&&m.list.cols&&m.list.cols.some(c=>c[0]==='sub'))?x.sub:''].filter(Boolean);
 const list=(m.entries||[]);const i=list.indexOf(x);const nav=i>=0&&list.length>1?`<div class="rgnav">${i>0?`<a href="${href(cat,file,list[i-1].id)}">‹ ${esc(list[i-1].name)}</a>`:'<span></span>'}${i<list.length-1?`<a href="${href(cat,file,list[i+1].id)}">${esc(list[i+1].name)} ›</a>`:''}</div>`:'';
 return`<div class="rg rgent">${sovereign(cat)}${facts.length?`<div class="rgfacts">${facts.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>`:''}${tags.length?`<div class="rgtags">${tags.map(t=>`<span class="pill">${esc(t)}</span>`).join('')}</div>`:''}${x.md===''?(x.vazio?'<div class="empty">A descrição desta subclasse ainda não foi importada.</div>':''):x.cards?`<div class="rgintro rghead"><span class="rgnum">${esc(x.num)}</span><p>${esc(x.resumo)}</p><div class="rgtags">${x.mods.map(m=>`<span class="pill">${esc(m)}</span>`).join('')}</div></div>${body}`:`<div class="box rgbody">${body}</div>`}${cat==='Classes'?spellList(x):''}${nav}</div>`}
function count(cat){return files(cat).reduce((a,x)=>a+x[1],0)}
function countTxt(cat){return files(cat).map(x=>pl(x[1],x[2],x[3])).join(' · ')}

/* interações próprias (não abrem nada: só rolam a página ou filtram) */
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rgjump],[data-rgletter],[data-rgmore]');if(!b)return;
 if(b.dataset.rgjump!=null){const s=[...document.querySelectorAll('#main .rgsec .rgst')].filter(x=>!x.closest('.rgent')||true);const want=b.textContent.trim();const t=s.find(x=>x.firstChild&&x.firstChild.textContent.trim()===want);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
 else if(b.dataset.rgletter){const t=document.querySelector(`#main .rggl[data-l="${b.dataset.rgletter}"]`);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
 else if(b.dataset.rgmore){if(window.RGmore)window.RGmore(b.dataset.rgmore)}});
document.addEventListener('change',ev=>{const el=ev.target;if(el.dataset&&el.dataset.rgf&&window.RGfilter){window.RGfilter(el.dataset.rgf,el.value);el.blur()}});

/* para os links de wiki: itens dos arquivos de regras (glossário: só as condições viram link sozinhas) e endereço dos importados */
let wkv=0;
const WKCAT=['Regras','Idiomas','Ferramentas','Equipamentos de Aventura','Regras da Casa'];
function wkList(){const out=[];wkv=0;for(const cat of WKCAT)for(const[file]of files(cat)){need(file);const m=DATA[file];if(!m)continue;wkv++;
 for(const x of m.entries||[]){const cond=file==='regras-srd'&&/^(Condição|Condition)$/.test(x.tp||'');out.push({name:x.name,cat,href:href(cat,file,x.id),auto:file==='regras-srd'?cond:file!=='regras-da-casa',solo:cond,term:file==='regras-srd'&&!cond})}}
 for(const a of armaRows())out.push({name:a.name,cat:'Armas',href:href('Armas',IMPF,a.id),auto:false});return out}
const wkHref=(cat,k)=>{const f=files(cat).map(x=>x[0]).find(x=>MERGE.includes(x))||IMPF;return href(cat,f,IID+k)};
window.RG={wkList,wkHref,wkVersion:()=>WKCAT.reduce((n,c)=>n+files(c).filter(x=>DATA[x[0]]).length,0),rows,noUA,sovereign,CATS,catView,entryView,entryName,count,countTxt,md,has:c=>fids(c).length>0,names:c=>files(c).flatMap(x=>DATA[x[0]]?DATA[x[0]].entries.map(e=>e.name):[]),loaded:c=>files(c).every(x=>DATA[x[0]]),impKey:k=>{const i=k.indexOf('~');return i>0&&k.slice(i+1).startsWith(IID)?k.slice(i+1+IID.length):''},_A:A,_DATA:DATA};
})();
