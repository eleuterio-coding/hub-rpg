/* Aba "Ataques" da ficha de mesa: acerto e dano de cada combinação (pedido do Rafael, 2026-12-28).
   O motor é puro (testado em tests/ataques.test.mjs); a tela usa CR.* quando existe. */
(function(){
'use strict';
const CR=window.CR=window.CR||{};
const num=v=>String(Math.round(v*10)/10).replace('.',',');

/* ---------- contas ---------- */
/* distribuição da soma de n dados de f faces */
function dist(n,f){let d=new Map([[0,1]]);for(let i=0;i<n;i++){const e=new Map();for(const[s,p]of d)for(let k=1;k<=f;k++)e.set(s+k,(e.get(s+k)||0)+p/f);d=e}return d}
const media=(n,f)=>n*(f+1)/2;
/* Atacante Selvagem: rola os dados da arma duas vezes e fica com o maior */
function mediaSelvagem(n,f){let ac=0,prev=0,m=0;for(const[s,p]of[...dist(n,f)].sort((a,b)=>a[0]-b[0])){ac+=p;const q=ac*ac;m+=s*(q-prev);prev=q}return m}
/* dice: [{n,f,weapon}] */
function dano(dice,flat,opt){const x=opt&&opt.crit?2:1;return dice.reduce((a,d)=>a+(opt&&opt.savage&&d.weapon?mediaSelvagem(d.n*x,d.f):media(d.n*x,d.f)),0)+flat}
/* dano máximo: todos os dados no maior valor (o crítico dobra os dados) */
const maximo=(dice,flat,crit)=>dice.reduce((a,d)=>a+d.n*d.f*(crit?2:1),0)+flat;
const expr=(dice,flat,crit)=>dice.map(d=>(d.n*(crit?2:1))+'d'+d.f).join('+')+(flat?(flat>0?'+':'')+flat:'');
/* adv: 0 normal, 1 vantagem, -1 desvantagem; dados = 3 com Precisão Élfica */
/* margem: menor número do d20 que já é crítico (20; o Campeão usa 19 ou 18) */
function chance(bonus,ca,adv,dados,margem){const q=(21-(margem||20))/20;const p=Math.max(q,Math.min(.95,Math.max(.05,(21-(ca-bonus))/20)));const k=dados||2;
 if(adv>0)return{p:1-Math.pow(1-p,k),c:1-Math.pow(1-q,k)};if(adv<0)return{p:p*p,c:q*q};return{p,c:q}}
const media_turno=(ch,normal,crit)=>(ch.p-ch.c)*normal+ch.c*crit;

/* ---------- leitura do texto das magias (em inglês) ---------- */
const AB_EN={Strength:'FOR',Dexterity:'DES',Constitution:'CON',Intelligence:'INT',Wisdom:'SAB',Charisma:'CAR'};
const TY={Acid:'ácido',Bludgeoning:'concussão',Cold:'frio',Fire:'fogo',Force:'energético',Lightning:'elétrico',Necrotic:'necrótico',Piercing:'perfurante',Poison:'veneno',Psychic:'psíquico',Radiant:'radiante',Slashing:'cortante',Thunder:'trovejante'};
function lerMagia(en){const t=String(en||'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_]/g,'');
 const m=t.match(/(\d+)d(\d+)(?:\s*\+\s*(\d+))?(\s*\+\s*your spellcasting ability modifier)?\s+(Acid|Bludgeoning|Cold|Fire|Force|Lightning|Necrotic|Piercing|Poison|Psychic|Radiant|Slashing|Thunder)\s+damage/i);
 if(!m)return null;const cap=s=>s[0].toUpperCase()+s.slice(1).toLowerCase();
 const sv=t.match(/(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/);
 const up=t.match(/increases? by (\d+)d(\d+) for (?:each|every) (?:spell )?slot level above (\d)/i);
 const ct=t.match(/5 \((\d+)d\d+\)[^]*?11 \((\d+)d\d+\)[^]*?17 \((\d+)d\d+\)/);
 return{n:+m[1],f:+m[2],fixo:+(m[3]||0),mod:!!m[4],ty:cap(m[5]),ataque:/(ranged|melee) spell attack/i.test(t),save:sv?AB_EN[sv[1]]:'',metade:/half as much|half damage/i.test(t),
  up:up?{n:+up[1],de:+up[3]}:null,truque:ct?[+ct[1],+ct[2],+ct[3]]:null,feixes:/two beams at level 5/i.test(t)}}
/* dados de uma magia no nível do personagem (truque) ou no círculo do espaço */
function dadosMagia(s,circ,slot,nivel){let n=s.n,vezes=1;
 if(circ===0){const i=nivel>=17?2:nivel>=11?1:nivel>=5?0:-1;if(s.feixes)vezes=i+2;else if(s.truque&&i>=0)n=s.truque[i]}
 else if(s.up&&slot>s.up.de)n+=s.up.n*(slot-s.up.de);
 return{n,f:s.f,vezes}}

CR.atkCalc={maximo,dist,media,mediaSelvagem,dano,expr,chance,media_turno,lerMagia,dadosMagia};

/* ---------- tela ---------- */
const E=v=>CR.esc?CR.esc(v):String(v);
const sg=n=>(n>=0?'+':'')+n;
const rot=(d,flat,crit)=>d.map(x=>(x.n*(crit?2:1))+'d'+x.f).join(' + ')+(flat?' '+(flat>0?'+ ':'− ')+Math.abs(flat):'');

/* [no acerto, a cada turno, só corpo a corpo] */
const GOLPES={'ensnaring-strike':[0,1,0],'searing-smite':[1,1,1],'thunderous-smite':[1,0,1],'wrathful-smite':[1,0,1],'shining-smite':[1,0,1],'blinding-smite':[1,0,1],'staggering-smite':[1,0,1],'banishing-smite':[1,0,0]};
function golpes(book){const raw={};for(const x of(CR.raw('spells')||[]))raw[x.k]=(x.en&&x.en.text)||x.text;const SP=CR.spells().o;const out=[],seen=new Set();
 for(const x of book){const g=GOLPES[x.id];if(!g||seen.has(x.id))continue;seen.add(x.id);const l=lerMagia(raw[x.id]);if(!l)continue;const up=l.up?l.up.n:0;
  out.push({k:x.id,n:x.n,golpe:1,dice:g[0]?[{n:l.n,f:l.f,up}]:[],turno:g[1]?[{n:l.n,f:l.f,up}]:[],de:x.c,porCirculo:1,bonus:1,conc:(SP[x.id]||{}).conc?1:0,so:g[2]?w=>!w.rng:undefined,
   custo:'Ação bônus ao acertar e 1 espaço'+((SP[x.id]||{}).conc?', concentração':'')+(l.save?`, salvaguarda de ${CR.abN(l.save)}`:'')})}
 return out}
/* tudo o que o personagem pode somar a um ataque */
function extras(b,d,book){const{m}=CR.clsMap(b);const tem=id=>CR.featsOf(b).some(f=>f.f.id===id);const estilo=id=>Object.values(b.lc||{}).some(l=>l&&l.style===id);
 const magia=id=>book.some(x=>x.id===id);const sub=c=>CR.subOf(b,c);const o=[];
 if(magia('hunters-mark'))o.push({k:'marca',n:'Marca do Caçador',dice:[{n:1,f:m.ranger>=20?10:6}],bonus:1,conc:1,custo:'Ação bônus para marcar'});
 if(magia('hex'))o.push({k:'hex',n:'Bruxaria',dice:[{n:1,f:6}],bonus:1,conc:1,custo:'Ação bônus para lançar'});
 if(m.ranger>=3&&sub('ranger')==='ranger-gloom-stalker')o.push({k:'golpe',n:'Golpe Terrível',dice:[{n:2,f:m.ranger>=11?8:6}],custo:`1 vez por turno, ${Math.max(1,d.M.SAB)} por descanso longo`});
 if(m.ranger>=3&&sub('ranger')==='ranger-hunter')o.push({k:'colosso',n:'Matador de Colossos',dice:[{n:1,f:8}],custo:'1 vez por turno, alvo já ferido'});
 if(m.rogue)o.push({k:'furtivo',n:'Ataque Furtivo',dice:[{n:Math.ceil(m.rogue/2),f:6}],custo:'1 vez por turno, com vantagem ou aliado perto'});
 if(m.barbarian)o.push({k:'furia',n:'Fúria',flat:m.barbarian>=16?4:m.barbarian>=9?3:2,so:w=>!w.rng,custo:'Ataques com Força'});
 if(magia('divine-smite'))o.push({k:'destruicao',n:'Destruição Divina',dice:[{n:2,f:8}],porCirculo:1,so:w=>!w.rng,bonus:1,custo:'Ação bônus e 1 espaço'});
 if(magia('hail-of-thorns'))o.push({k:'saraivada',n:'Saraivada de Espinhos',area:[{n:1,f:10}],porCirculo:1,so:w=>w.rng,bonus:1,custo:'Ação bônus e 1 espaço'});
 /* magias de golpe: entram no acerto e/ou a cada turno do alvo (pedido do Rafael, 2026-12-28) */
 for(const g of golpes(book,o))o.push(g);
 if(m.paladin>=11)o.push({k:'radiantes',n:'Golpes Radiantes',dice:[{n:1,f:8}],so:w=>!w.rng,custo:'Sempre, corpo a corpo'});
 if(estilo('dueling'))o.push({k:'duelismo',n:'Duelismo',flat:2,so:w=>!w.rng&&!/Two-Handed/.test(w.raw),custo:'Só uma arma na mão'});
 if(tem('great-weapon-master'))o.push({k:'pesada',n:'Mestre em Armas Grandes',flat:d.pb,so:w=>/Heavy/.test(w.raw),custo:'Na ação Atacar'});
 return o}

/* armas da ficha, mais o ataque extra das armas leves (sem o modificador no dano) */
function armas(b,d){const all=CR.weapons();const o=[];for(const a of d.atk){const w=all.find(x=>x.id===a.id);if(!w)continue;const m=a.dmg.match(/^(\d+)d(\d+)([+-]\d+)?$/)||a.dmg.match(/^()()(\d+)$/);if(!m)continue;
  const item={k:a.id,id:a.id,n:a.n,bonus:a.bonus,dice:m[1]?[{n:+m[1],f:+m[2],weapon:1}]:[],flat:+(m[3]||0),rng:!!w.rng,raw:w.props,mastery:a.mastery,maestria:w.mastery?CR.mastN(w.mastery)+(a.mastery?'':' (sem maestria nesta arma)'):'—',ty:a.ty};
  o.push(item);if(!w.rng&&/\bLight\b/.test(w.props)&&d.atk.length>1)o.push({...item,k:a.id+':2',n:a.n+' (ataque extra leve)',flat:Math.min(0,item.flat),segundo:1,nick:w.mastery==='Nick'&&!!a.mastery})}
 const u=1+d.M.FOR;o.push({k:'desarmado',n:'Golpe desarmado',bonus:d.M.FOR+d.pb,dice:[],flat:Math.max(1,u),rng:false,raw:'',ty:'concussão'});return o}

function calcular(w,ex,st,d,feats){const dice=w.dice.map(x=>({...x})),area=[],turno=[];let flat=w.flat+(+st.dmg||0),bonus=w.bonus+(+st.hit||0)+(st.pen||0);
 for(const e of ex){if(e.so&&!e.so(w))continue;const s=e.porCirculo?Math.max(e.de||1,st.slot||1):1;
  if(e.golpe){for(const x of e.dice)dice.push({n:x.n+x.up*(s-e.de),f:x.f});for(const x of e.turno)turno.push({n:x.n+x.up*(s-e.de),f:x.f});continue}
  for(const x of e.dice||[])dice.push({n:x.n+(e.porCirculo?s-1:0),f:x.f});for(const x of e.area||[])area.push({n:x.n+(s-1),f:x.f});flat+=e.flat||0}
 const sel=feats.has('savage-attacker')&&dice.some(x=>x.weapon);const dados=feats.has('elven-accuracy')&&(d.M.DES>=d.M.FOR||w.rng)?3:2;
 const ch=chance(bonus,+st.ca||15,st.adv||0,dados,st.margem);
 const normal=dano(dice,flat,{savage:sel})+dano(area,0),crit=dano(dice,flat,{savage:sel,crit:1})+dano(area,0);
 const max=maximo(dice,flat)+maximo(area,0),maxCrit=maximo(dice,flat,1)+maximo(area,0);
 return{bonus,dice,flat,area,turno,normal,crit,max,maxCrit,ch,esp:media_turno(ch,normal,crit)}}

const chip=(on,act,arg,txt,dis)=>`<button class="pm-chip${on?' on':''}" data-m="${act}" data-arg="${E(arg)}" aria-pressed="${!!on}"${dis?' disabled':''}>${E(txt)}</button>`;

/* armas escritas no inventário da ficha, pelo nome ("Espada Longa", "Espada Longa (2)") */
function armasDaMochila(itens){const n=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(.*?\)|\s+\+\d+|^\d+\s*x?\s+/g,'').trim().toLowerCase();
 const all=CR.weapons();return(itens||[]).map(i=>all.find(w=>[w.n,w.pt,w.en].some(x=>n(x)===n(i.n)))).filter(Boolean).map(w=>w.id)}
CR.atkCalc.armasDaMochila=armasDaMochila;
CR.atkHtml=function(b,d,o){const st=o.st,pen=o.pen||0;const novas=armasDaMochila(o.items).filter(id=>!((b.eq||{}).weapons||[]).includes(id));
 if(novas.length)d=CR.derive({...b,eq:{...(b.eq||{}),weapons:[...((b.eq||{}).weapons||[]),...new Set(novas)]}});st.on=st.on||{};const book=o.book||CR.spellBook(b,d);const feats=new Set(CR.featsOf(b).map(f=>f.f.id));
 const W=armas(b,d);/* sem escolha, abre na arma de maior média */
 const w=W.find(x=>x.k===st.w)||W.filter(x=>!x.segundo).sort((a,c)=>calcular(c,[],{pen},d,feats).esp-calcular(a,[],{pen},d,feats).esp)[0];st.w=w.k;const X=extras(b,d,book).filter(e=>!e.so||e.so(w));const on=X.filter(e=>st.on[e.k]);
 const champ=CR.subOf(b,'fighter')==='fighter-champion'?CR.clsMap(b).m.fighter||0:0;const sc={...st,pen,margem:champ>=15?18:champ>=3?19:20};const r=calcular(w,on,sc,d,feats);const maxSlot=Math.max(1,d.slots.sl.length,d.slots.pact?d.slots.pact.c:0);
 const avisos=[];const bonus=on.filter(e=>e.bonus);
 if(bonus.length>1)avisos.push(`Usam a ação bônus: ${bonus.map(e=>e.n).join(', ')}. Só uma por turno; a marca precisa estar ativa de um turno anterior.`);
 if(on.filter(e=>e.conc).length>1)avisos.push('Só é possível manter uma dessas concentrações por vez.');
 if(w.segundo&&!w.nick&&bonus.length)avisos.push('O ataque extra leve usa a ação bônus.');
 const res=`<div class="pm-atk"><div><small>Acerto</small><button class="pm-roll" data-m="roll" data-arg="${E('Ataque: '+w.n)}" data-val="${r.bonus}">${sg(r.bonus)}</button></div>
  <div><small>Dano</small><button class="pm-roll" data-m="dmgroll" data-arg="${E('Dano: '+w.n)}" data-val="${expr(r.dice,r.flat,st.crit)||r.flat}">${E(rot(r.dice,r.flat,st.crit)||String(r.flat))}</button></div>
  ${r.area.length?`<div><small>Área (salvaguarda para metade)</small><button class="pm-roll" data-m="dmgroll" data-arg="Dano em área" data-val="${expr(r.area,0)}">${rot(r.area,0)}</button></div>`:''}
  <div><small>${st.crit?'Média do crítico':'Média ao acertar'}</small><b>${num(st.crit?r.crit:r.normal)}</b></div>
  <div><small>${st.crit?'Máximo no crítico':'Dano máximo'}</small><b>${st.crit?r.maxCrit:r.max}</b></div>
  ${r.turno.length?`<div><small>Por turno do alvo</small><button class="pm-roll" data-m="dmgroll" data-arg="Dano por turno" data-val="${expr(r.turno,0)}">${rot(r.turno,0)}</button></div>`:''}
  <div><small>Chance contra CA ${E(+st.ca||15)}</small><b>${Math.round(r.ch.p*100)}%</b></div>
  <div><small>Chance de crítico</small><b>${num(r.ch.c*100)}%</b></div>
  <div><small>Média esperada</small><b>${num(r.esp)}</b></div></div>`;
 /* combinações prontas: vai somando uma opção de cada vez */
 const ordem=['marca','hex','golpe','colosso','furtivo','furia','duelismo','pesada','radiantes','saraivada','destruicao'];const acc=[];
 const linha=list=>{const c=calcular(w,list,sc,d,feats);return`<tr><td>${E(list.length?'+ '+list.map(e=>e.n).join(' + '):w.n)}</td><td>${sg(c.bonus)}</td><td>${E(w.maestria)}</td><td>${E(rot(c.dice,c.flat)||String(c.flat))}${c.area.length?' + área '+rot(c.area,0):''}${c.turno.length?' + '+rot(c.turno,0)+' por turno do alvo':''}</td><td>${num(c.normal)}</td><td>${num(c.esp)}</td><td>${c.max}</td><td>${c.maxCrit}</td></tr>`};
 let rows=linha([]);for(const k of ordem){const e=X.find(x=>x.k===k);if(e){acc.push(e);rows+=linha(acc.slice())}}
 /* alternativas: cada magia de golpe no lugar da Marca e da Saraivada */
 const fixos=['golpe','colosso','furtivo','furia','duelismo','pesada','radiantes'].map(k=>X.find(x=>x.k===k)).filter(Boolean);
 for(const g of X.filter(e=>e.golpe)){rows+=linha([...fixos,g]).replace('<td>+ ','<td>Ou: + ')}
 /* magias de dano */
 const en={};for(const x of(CR.raw('spells')||[]))en[x.k]=(x.en&&x.en.text)||x.text;const SP=CR.spells().o;const seen=new Set();const slot=st.slot||1;
 const mag=book.map(x=>{if(seen.has(x.id))return'';seen.add(x.id);const s=lerMagia(en[x.id]);if(!s)return'';const sp=d.spc[0]||{dc:8+d.pb,atk:d.pb,ab:'SAB'};
  const q=dadosMagia(s,x.c,Math.max(x.c,slot),d.lvl);const ag=x.id==='eldritch-blast'&&JSON.stringify(b.lc||{}).includes('agonizing');const mod=s.mod||ag?d.M[sp.ab]||0:0;
  if(x.id==='magic-missile')q.vezes=Math.max(x.c,slot)+2;if(x.id==='scorching-ray')q.vezes=Math.max(x.c,slot)+1;const dn=[{n:q.n,f:q.f}];const fx=mod+(s.fixo||0);const q2=(q.vezes>1?q.vezes+' × ':'')+rot(dn,fx);
  const soma=x.id==='hunters-mark'||x.id==='hex'||x.id==='divine-smite';const como=soma?'Soma ao ataque com arma':x.id==='magic-missile'?'Acerta sempre':s.ataque?'Ataque '+sg(sp.atk+pen):s.save?'Salvaguarda de '+CR.abN(s.save)+' CD '+sp.dc+(s.metade?' (metade se passar)':''):'Sem rolagem de ataque';
  const tempo=(SP[x.id]||{}).time||'';
  return`<tr><td><a href="${x.lib}" target="_blank" rel="noopener">${E(x.n)}</a><br><small>${x.c?x.c+'º círculo':'Truque'} · ${E(tempo)}</small></td><td>${E(como)}</td><td><button class="pm-roll" data-m="dmgroll" data-arg="${E('Dano: '+x.n)}" data-val="${expr(dn,fx)}">${q2}</button> ${TY[s.ty]||s.ty}</td><td>${num((media(q.n,q.f)+fx)*q.vezes)}</td><td>${maximo(dn,fx)*q.vezes}</td></tr>`}).join('');
 const tb=(head,body)=>`<div class="pm-scroll"><table class="rgt"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
 const box=(t,body)=>`<section class="pm-box"><h3>${t}</h3>${body}</section>`;
 return box('Calculadora de ataque',`<div class="pm-filter">${W.map(x=>chip(x.k===w.k,'atkw',x.k,x.n)).join('')}</div>
   <p class="pm-hint">Somar ao ataque:</p><div class="pm-filter">${X.map(e=>chip(st.on[e.k],'atkon',e.k,e.n)).join('')||'<span class="pm-hint">Nada para somar.</span>'}</div>
   <div class="pm-filter">${chip(st.adv===1,'atkadv','1','Vantagem')}${chip(st.adv===-1,'atkadv','-1','Desvantagem')}${chip(st.crit,'atkcrit','1','Crítico')}</div>
   <div class="pm-atkin"><label>CA do alvo<input type="number" data-mc="atkv" data-arg="ca" value="${E(st.ca||15)}"></label><label>Bônus extra no acerto<input type="number" data-mc="atkv" data-arg="hit" value="${E(st.hit||0)}"></label><label>Bônus extra no dano<input type="number" data-mc="atkv" data-arg="dmg" value="${E(st.dmg||0)}"></label>${maxSlot>1?`<label>Círculo do espaço<input type="number" min="1" max="${maxSlot}" data-mc="atkv" data-arg="slot" value="${slot}"></label>`:''}</div>
   ${res}${on.length?`<p class="pm-hint">${on.map(e=>E(e.n+': '+e.custo)).join(' · ')}</p>`:''}${avisos.map(a=>`<div class="pm-warn">${E(a)}</div>`).join('')}`)
  +box('Combinações',tb(['Combinação','Acerto','Maestria','Dano','Média','Esperado','Máximo','Máx. crítico'],rows))
  +box('Magias de dano',mag?tb(['Magia','Como acerta','Dano','Média','Máximo'],mag):'<p class="pm-hint">Nenhuma magia de dano.</p>')};

/* cliques e campos da aba; devolve true se tratou */
CR.atkAct=function(st,act,arg,val){st.on=st.on||{};
 if(act==='atkw'){st.w=arg;return true}if(act==='atkon'){st.on[arg]=!st.on[arg];return true}
 if(act==='atkadv'){st.adv=st.adv===+arg?0:+arg;return true}if(act==='atkcrit'){st.crit=!st.crit;return true}
 if(act==='atkv'){const n=parseInt(val,10);st[arg]=Number.isFinite(n)?(arg==='slot'?Math.min(9,Math.max(1,n)):n):0;return true}
 return false};
})();
