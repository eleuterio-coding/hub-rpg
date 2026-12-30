/* Ficha completa (tela e PDF) dos personagens e NPCs feitos no passo a passo. */
(function(){
'use strict';
const CR=window.CR,D=window.CRD;const{esc,cap,mod,sg}=CR;const{AB,C}=D;const ABN=new Proxy({},{get:(_,k)=>CR.abN(k)});
const md=t=>window.RG?RG.md(t):`<p>${esc(t)}</p>`;
const lvTxt=n=>n===0?'Truques':n+'º círculo';

const abS=k=>CR.EN()?({FOR:'STR',DES:'DEX',CON:'CON',INT:'INT',SAB:'WIS',CAR:'CHA'})[k]:k;
const TAGN={book:'grimório',prep:'preparada',secrets:'segredo mágico',arcanum:'arcano místico',domain:'domínio',oath:'juramento',circle:'círculo',patron:'patrono',sub:'subclasse',classe:'classe'};
/* magias da ficha, por círculo */
function spellBook(b,d){if(!CR.raw('spells'))return[];const O=CR.spells().o;const out=[];const add=(id,src,tag)=>{const x=O[id];if(!x)return;if(out.some(y=>y.id===id&&y.src===src))return;out.push({id,n:x.n,c:x.c,school:x.school,lib:x.lib,src,tag})};
 const books=new Set();for(const g of d.spells||[])if(g.type==='book')g.picks.forEach(i=>books.add(i));
 for(const g of d.spells||[]){if(g.type==='needlist')continue;const who=g.who.replace(/ Lv\. \d+$/,'');for(const id of[...(g.fixedList||[]),...g.picks]){if(g.type==='book')continue;add(id,who,g.type==='prep'?(g.book?'grimório, preparada':'preparada'):TAGN[g.tag]||'')}}
 for(const id of books)if(!out.some(x=>x.id===id))add(id,CR.nm(C.wizard,b.g),'grimório');
 for(const x of d.raceSp)add(x.id,CR.EN()?'Species':'Raça','');
 return out.sort((a,c)=>a.c-c.c||a.n.localeCompare(c.n))}
CR.spellBook=spellBook;
function choicesTxt(b){const an=CR.annex();const out=[];const nm=(l,id)=>((an[l]||[]).find(x=>x.id===id)||{}).n||id;const fs=CR.feats();const g=b.g;
 const OPT={protector:['Protector','Protetor'],thaumaturge:['Thaumaturge','Taumaturgo'],magician:['Magician','Mago'],warden:['Warden','Guardião'],divine:['Divine Strike','Golpe divino'],potent:['Potent Spellcasting','Conjuração potente'],primal:['Primal Strike','Golpe primal'],_blessed:['Blessed Warrior','Guerreiro abençoado'],_druidic:['Druidic Warrior','Guerreiro druídico']};const on=k=>OPT[k]?OPT[k][CR.EN()?0:1]:k;
 Object.entries(b.lc||{}).sort((a,c)=>+a[0]-+c[0]).forEach(([j,l])=>{const tl=+j+1;if(tl>(b.levels||[]).length)return;
  if(l.order)out.push([tl,'Ordem',on(l.order)]);if(l.opt)out.push([tl,'Opção',on(l.opt)]);if(String(l.style||'').startsWith('_'))out.push([tl,'Estilo de luta',on(l.style)]);
  if((l.mastery||[]).length)out.push([tl,'Maestria com armas',l.mastery.map(id=>{const w=CR.weapons().find(x=>x.id===id);return w?`${w.n} (${CR.mastN(w.mastery)})`:id}).join(', ')]);
  if((l.expert||[]).length)out.push([tl,'Especialização',l.expert.map(CR.skN).join(', ')]);
  if((l.langs||[]).length)out.push([tl,'Idiomas',l.langs.map(CR.langN).join(', ')]);
  if((l.meta||[]).length)out.push([tl,'Metamagia',l.meta.map(i=>nm('metamagic',i)).join(', ')]);
  if((l.invoc||[]).length)out.push([tl,'Invocações',l.invoc.map(i=>nm('invocations',i)).join(', ')]);
  if((l.maneuver||[]).length)out.push([tl,'Manobras',l.maneuver.map(i=>nm('maneuvers',i)).join(', ')]);
  if((l.plans||[]).length)out.push([tl,'Planos',l.plans.map(i=>nm('plans',i)).join(', ')]);
  if(l.plus)out.push([tl,'Progressão universal',`+1 em ${CR.abN(l.plus)}`]);
  if(l.asi&&l.asi.mode!=='feat'&&l.asi.a)out.push([tl,'Melhoria de atributo',Object.entries(l.asi.a).map(([k,v])=>`${CR.abN(k)} +${v}`).join(', ')])});
 void fs;void g;return out}
CR.choicesTxt=choicesTxt;
/* "Kit de Jogos (o mesmo acima)" vira a ferramenta escolhida no antecedente */
function mesmoAcima(x,bg,b){const re=/\s*\((o mesmo acima|a mesma acima|same as above)\)/i;if(!re.test(x))return x;const t=bg.toolPick&&((b.bc||{}).tools||[])[0];return t?CR.toolN(t):x.replace(re,'')}
function eqList(b,d){const{ord}=CR.clsMap(b);const c0=ord[0];const out=[];const cc=(b.cc||{})[c0]||{};
 const o=c0&&C[c0].eq[cc.pack];if(o)for(const x of o.items||[])out.push(CR.itemN(x));
 const bg=CR.bg(b.bg);if(bg&&(b.bc||{}).pack==='A'&&bg.eqAShow)out.push(...bg.eqAShow.split(/,\s*/).filter(x=>!/^\d[\d,.]*\s*(GP|PO)$/i.test(x)).map(x=>mesmoAcima(x,bg,b)));
 for(const x of(b.eq||{}).buy||[])out.push(x.n+(x.q>1?' ×'+x.q:''));
 for(const x of(b.eq||{}).magic||[])out.push(x.n+(x.q>1?' ×'+x.q:''));
 return out}
CR.eqList=eqList;
const dl=rows=>`<dl class="cw-dl">${rows.filter(r=>r[1]!==''&&r[1]!=null).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;

CR.sheetHtml=function(b,d,o){o=o||{};d=d||CR.derive(b);const det=b.det||{};const P=d.P;
 const head=`<div class="cs-head">${o.img?`<div class="cs-av">${o.img}</div>`:''}<div><div class="nlab">${b.kind==='npc'?'NPC':'Personagem'}</div><h2>${esc(b.name||'Sem nome')}</h2><p>${esc([d.raceN,d.clsN.map(x=>x.n+' Lv. '+x.lv+(x.sub?` (${x.sub})`:'')).join(' / '),d.bgN].filter(Boolean).join(' · '))}</p><p class="cs-sub">${esc([d.clsN.length!==1&&'Nível '+d.lvl,det.align,{f:'Mulher',m:'Homem',n:'Outro'}[b.g]].filter(Boolean).join(' · '))}</p></div>${o.actions||''}</div>`;
 const stats=[['CA',d.ac,d.acW],['PV máximos',d.hp,d.hpExtra.join(' ')],['Iniciativa',sg(d.init),''],['Deslocamento',String(d.sp).replace('.',',')+' m',[d.fly?'voo '+d.fly+' m':'',d.swim?'natação '+d.swim+' m':'',d.climb?'escalada '+d.climb+' m':''].filter(Boolean).join(', ')],['Proficiência',sg(d.pb),''],['Percepção passiva',d.passive,''],['Dados de vida',d.hd,''],['Tamanho',d.size,d.dv?`visão no escuro ${d.dv} m`:'']];
 const abil=`<div class="cs-ab">${AB.map(k=>{const s=d.saves.find(x=>x.k===k);return`<div><small>${ABN[k]}</small><b>${d.ab[k]}</b><span>${sg(d.M[k])}</span><em class="${s.p?'p':''}">Salvaguarda ${sg(s.v)}</em></div>`}).join('')}</div>`;
 const skills=`<div class="cs-sk">${d.skills.map(s=>`<div class="${s.e?'e':s.p?'p':''}"><i title="${s.e?'Aptidão':s.p?'Proficiente':''}"></i><span>${esc(s.n)} <small>${abS(s.a)}</small></span><b>${sg(s.v)}</b></div>`).join('')}</div>`;
 const atk=d.atk.length||d.spc.length?`<table class="rgt cs-t"><thead><tr><th>Ataque</th><th>Bônus</th><th>Dano</th><th>Propriedades</th></tr></thead><tbody>${d.atk.map(a=>`<tr><td>${esc(a.n)}${a.prof?'':' <small>(sem prof.)</small>'}</td><td>${sg(a.bonus)}</td><td>${esc(a.dmg)} ${esc(a.ty)}</td><td>${esc(a.props||'—')}${a.mastery?` · <b>${esc(a.mastery)}</b>`:''}</td></tr>`).join('')}${d.spc.map(s=>`<tr><td>Magia (${esc(s.n)})</td><td>${sg(s.atk)}</td><td>CD ${s.dc}</td><td>${ABN[s.ab]}</td></tr>`).join('')}</tbody></table>`:'<p class="cw-hint">Nenhum ataque escolhido.</p>';
 const sb=spellBook(b,d);const byC=new Map();for(const x of sb){if(!byC.has(x.c))byC.set(x.c,[]);byC.get(x.c).push(x)}
 const spells=sb.length||d.spc.length?`<section class="ngrp"><h2>Magias</h2><div class="box">${d.spc.length?`<div class="cw-sl">${d.spc.map(s=>`<div><small>${esc(s.n)}</small><b>CD ${s.dc} · ataque ${sg(s.atk)}</b><span>${ABN[s.ab]}</span></div>`).join('')}${d.slots.sl.length?`<div><small>Espaços</small><b>${d.slots.sl.map((n,i)=>`${i+1}º: ${n}`).join(' · ')}</b></div>`:''}${d.slots.pact?`<div><small>Pacto</small><b>${d.slots.pact.n} × ${d.slots.pact.c}º círculo</b></div>`:''}</div>`:''}
  ${[...byC].map(([c,l])=>`<h4 class="cs-h4">${lvTxt(c)}</h4><div class="cs-spl">${l.map(x=>`<a ${x.lib?`href="${x.lib}" target="_blank" rel="noopener"`:''}>${esc(x.n)}<small>${esc([CR.schN?CR.schN(x.school):x.school,x.src,x.tag].filter(Boolean).join(' · '))}</small></a>`).join('')}</div>`).join('')}</div></section>`:'';
 const lk=l=>l?`<a href="${l}" target="_blank" rel="noopener">Abrir na Biblioteca ↗</a>`:'';
 const feats=CR.featsOf(b).map(fo=>{const f=CR.feats()[fo.f.id];return f?`<details><summary><span class="ntag">${fo.tl?'Nível '+fo.tl:'Origem'}</span> <b>${esc(f.name)}</b> <small>${esc(fo.src)}${fo.f.a?' · +1 '+ABN[fo.f.a]:''}${fo.f.list?' · '+esc(CR.listN(fo.f.list)):''}</small></summary><div class="rgmd">${md(f.md)}</div>${lk(f.lib)}</details>`:''}).join('');
 const rc=CR.speciesOf(b);const bgM=CR.bg(b.bg);
 const ch=choicesTxt(b);
 const traits=`<section class="ngrp"><h2>Características e talentos</h2><div class="box"><div class="cw-feats">${rc?`<details><summary><span class="ntag">Raça</span> <b>${esc(d.raceN)}</b> <small>traços da raça</small></summary><div class="rgmd">${md(CR.daLinhagem?CR.daLinhagem(b,rc.md):rc.md)}</div>${lk(rc.lib)}</details>`:''}${bgM?`<details><summary><span class="ntag">Antecedente</span> <b>${esc(d.bgN)}</b> <small>antecedente</small></summary><div class="rgmd">${md(bgM.md)}</div>${lk(bgM.lib)}</details>`:''}${feats}</div>
  ${ch.length?`<div class="cs-ch">${ch.map(([tl,k,v])=>`<div><small>Nível ${tl} · ${esc(k)}</small><span>${esc(v)}</span></div>`).join('')}</div>`:''}${CR.featList(b)}</div></section>`;
 const prof=dl([['Armaduras',esc(armTxt(P.arm))],['Armas',esc(wpnTxt([...P.wpn]))],['Ferramentas',esc(P.tools.map(CR.toolN).join('; ')||'Nenhuma')],['Idiomas',esc(P.langs.map(CR.langN).join(', ')||'—')]]);
 const eq=eqList(b,d);const inv=`${eq.length?`<ul class="cw-ul">${eq.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${det.inv?`<p class="cs-pre">${esc(det.inv)}</p>`:''}<p><b>Ouro:</b> ${esc(CR.fmtPO(d.gold.total))}</p>`;
 const looks=dl([['Idade',esc(det.age)],['Altura',esc(det.height)],['Peso',esc(det.weight)],['Olhos',esc(det.eyes)],['Cabelo',esc(det.hair)],['Pele',esc(det.skin)],['Fé',esc(det.faith)]]);
 const pers=[['Aparência',det.looks],['Traços de personalidade',det.pers],['Ideais',det.ideal],['Vínculos',det.bond],['Defeitos',det.flaw],['História',det.story]].filter(x=>x[1]);
 return`<div class="cs">${o.nohead?'':head}<div class="cs-stats">${stats.map(([k,v,s])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b>${s?`<span>${esc(s)}</span>`:''}</div>`).join('')}</div>
 <div class="cs-cols"><section class="ngrp"><h2>Atributos</h2><div class="box">${abil}</div></section><section class="ngrp"><h2>Perícias</h2><div class="box">${skills}</div></section></div>
 <section class="ngrp"><h2>Ataques</h2><div class="box">${atk}</div></section>${spells}${b.ring?`<section class="ngrp"><h2>Anel de Armazenamento de Magias</h2><div class="box">${b.ring.length?`<ul class="cw-ul">${b.ring.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>Nenhuma magia guardada.</p>'}</div></section>`:''}${traits}
 <div class="cs-cols"><section class="ngrp"><h2>Proficiências e idiomas</h2><div class="box">${prof}</div></section><section class="ngrp"><h2>Equipamento</h2><div class="box">${inv}</div></section></div>
 ${looks.length>30||pers.length?`<section class="ngrp"><h2>Detalhes</h2><div class="box">${looks}${pers.map(([k,v])=>`<h4 class="cs-h4">${esc(k)}</h4><p class="cs-pre">${esc(v)}</p>`).join('')}</div></section>`:''}</div>`};
const armTxt=set=>CR.armTxt([...set].join(''));const wpnTxt=w=>CR.wpnTxt(w);

/* ---------- PDF (inspirado na ficha oficial: atributos à esquerda, combate no centro, ataques à direita) ---------- */
function loadPdfLib(){return window.jspdf?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='jspdf.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
CR.pdf=async function(b,imgData,look){await loadPdfLib();const need=CR.MODS.all;if(!CR.need(need))await new Promise(r=>{const t=setInterval(()=>{if(CR.need(need)||CR.failed(need)){clearInterval(t);r()}},150)});
 const d=CR.derive(b);const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});const W=210,H=297,M=10;const det=b.det||{};
 /* o PDF segue o visual e a cor escolhidos na ficha */
 look=look||{theme:'cristal',color:'#2578d2'};const th=look.theme;const hx2=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));const mix=(a,c,t)=>a.map((v,i)=>Math.round(v*t+c[i]*(1-t)));
 const PAL={arcano:{bg:[14,19,30],ink:[238,241,246],mute:[150,161,178],line:[62,76,100],font:'helvetica'},grimorio:{bg:[244,233,205],ink:[43,33,22],mute:[118,97,63],line:[166,138,90],font:'times'},cristal:{bg:[255,255,255],ink:[24,28,36],mute:[95,104,118],line:[196,205,218],font:'helvetica'}}[th]||{bg:[255,255,255],ink:[24,28,36],mute:[105,112,124],line:[170,178,190],font:'helvetica'};
 const{bg:paper,ink,mute,line,font}=PAL;const acc=hx2(look.color);const title=th==='arcano'?mix(acc,[255,255,255],.65):mix(acc,[0,0,0],.75);const tint=mix(acc,paper,.18);
 const T=(t,x,y,o)=>{o=o||{};doc.setFont(font,o.b?'bold':'normal');doc.setFontSize(o.s||9);doc.setTextColor(...(o.c||ink));doc.text(Array.isArray(t)?t.map(v=>I18N.t(String(v))):I18N.t(String(t??'')),x,y,{align:o.a||'left',maxWidth:o.w})};
 const boxR=(x,y,w,h,label)=>{doc.setDrawColor(...line);doc.setLineWidth(.3);doc.roundedRect(x,y,w,h,1.6,1.6);if(label)T(I18N.t(label).toUpperCase(),x+w/2,y+h-1.8,{s:5.8,c:mute,a:'center',b:1})};
 const wrap=(t,w,s)=>{doc.setFont(font,'normal');doc.setFontSize(s||8.5);return doc.splitTextToSize(I18N.t(String(t||'')),w)};
 let page=1;const foot=()=>{T(`${b.name||'Personagem'} · Hub de RPG`,M,H-5,{s:6.5,c:mute});T(String(page),W-M,H-5,{s:6.5,c:mute,a:'right'})};
 const paint=()=>{doc.setFillColor(...paper);doc.rect(0,0,W,H,'F');doc.setFillColor(...acc);doc.rect(0,0,W,2.2,'F');if(th==='grimorio'){doc.setDrawColor(...mix(acc,line,.6));doc.setLineWidth(.6);doc.rect(4,4,W-8,H-8);doc.setLineWidth(.2);doc.rect(5.2,5.2,W-10.4,H-10.4)}};
 /* cabeçalho */
 paint();if(th==='cristal'){doc.setFillColor(...mix(acc,[0,0,0],.82));doc.rect(0,0,W,35,'F')}const hc=th==='cristal'?[255,255,255]:title;const hm=th==='cristal'?[232,238,248]:mute;
 const hasImg=imgData&&/^data:image\/(png|jpe?g|webp)/.test(imgData);let hx=M;
 if(hasImg){try{const fmt=/png/.test(imgData)?'PNG':/webp/.test(imgData)?'WEBP':'JPEG';doc.addImage(imgData,fmt,M,6,28,28,undefined,'FAST');doc.setDrawColor(...line);doc.rect(M,6,28,28);hx=M+32}catch(e){hx=M}}
 T(b.name||'Sem nome',hx,15,{s:20,b:1,c:hc});
 T([d.raceN,d.clsN.map(x=>x.n+' Lv. '+x.lv+(x.sub?` (${x.sub})`:'')).join(' / ')].filter(Boolean).join(' · '),hx,22,{s:10.5,w:W-hx-M,c:th==='cristal'?[255,255,255]:ink});
 T([d.bgN&&'Antecedente: '+d.bgN,d.clsN.length!==1&&'Nível '+d.lvl,det.align,{f:'Mulher',m:'Homem',n:'Outro'}[b.g]].filter(Boolean).join(' · '),hx,28,{s:9,c:hm,w:W-hx-M});
 let y=38;
 /* coluna esquerda: atributos */
 const cx=M,cw=28;AB.forEach((k,i)=>{const yy=y+i*25;boxR(cx,yy,cw,23,ABN[k]);T(sg(d.M[k]),cx+cw/2,yy+11,{s:17,b:1,a:'center'});doc.setDrawColor(...line);doc.roundedRect(cx+cw/2-6,yy+13.5,12,5.6,2.6,2.6);T(d.ab[k],cx+cw/2,yy+17.6,{s:9,b:1,a:'center'})});
 /* salvaguardas */
 const sx=M+cw+3,sw=46;boxR(sx,y,sw,44,'Salvaguardas');d.saves.forEach((s,i)=>{const yy=y+5+i*6.2;doc.setDrawColor(...ink);s.p?doc.setFillColor(...ink):doc.setFillColor(...paper);doc.circle(sx+4,yy-1,1.2,s.p?'FD':'S');T(sg(s.v),sx+9,yy,{s:8.5,b:1});T(ABN[s.k],sx+17,yy,{s:8.5})});
 /* perícias */
 const ky=y+46;boxR(sx,ky,sw,104,'Perícias');d.skills.forEach((s,i)=>{const yy=ky+5+i*5.4;doc.setDrawColor(...ink);(s.p||s.e)?doc.setFillColor(...ink):doc.setFillColor(...paper);doc.circle(sx+4,yy-1,1.1,(s.p||s.e)?'FD':'S');if(s.e)doc.circle(sx+4,yy-1,1.9,'S');T(sg(s.v),sx+8,yy,{s:8,b:1});T(`${s.n} (${abS(s.a)})`,sx+15,yy,{s:8})});
 boxR(cx,y+152,cw+3+sw,10,'Percepção passiva');T(d.passive,cx+(cw+3+sw)/2,y+158,{s:11,b:1,a:'center'});
 /* centro: combate */
 const mx=sx+sw+3,mw=56;const st3=[['CA',d.ac],['Iniciativa',sg(d.init)],['Deslocamento',String(d.sp).replace('.',',')+' m']];st3.forEach(([k,v],i)=>{const w=(mw-4)/3;boxR(mx+i*(w+2),y,w,17,k);T(v,mx+i*(w+2)+w/2,y+9,{s:13,b:1,a:'center'})});
 boxR(mx,y+19,mw,20,'Pontos de vida máximos');T(d.hp,mx+mw/2,y+30,{s:16,b:1,a:'center'});
 boxR(mx,y+41,(mw-2)/2,15,'Dados de vida');T(d.hd,mx+(mw-2)/4,y+49,{s:9.5,b:1,a:'center',w:(mw-2)/2-2});boxR(mx+(mw-2)/2+2,y+41,(mw-2)/2,15,'Proficiência');T(sg(d.pb),mx+(mw-2)*3/4+2,y+50,{s:13,b:1,a:'center'});
 boxR(mx,y+58,mw,40,'Proficiências e idiomas');const pl=[['Armaduras',armTxt(d.P.arm)],['Armas',wpnTxt([...d.P.wpn])],['Ferramentas',d.P.tools.map(CR.toolN).join('; ')||'Nenhuma'],['Idiomas',d.P.langs.map(CR.langN).join(', ')]];let py=y+62;
 for(const[k,v]of pl){const l=wrap(`${k}: ${v}`,mw-4,7.2);T(l,mx+2,py,{s:7.2});py+=l.length*2.9+.8;if(py>y+93)break}
 boxR(mx,y+100,mw,62,'Equipamento');const eq=[...eqList(b,d),det.inv].filter(Boolean);let ey=y+104;for(const x of eq){const l=wrap('• '+x,mw-4,7.2);if(ey+l.length*2.9>y+152){T('…',mx+2,ey,{s:7.2});break}T(l,mx+2,ey,{s:7.2});ey+=l.length*2.9+.6}
 T('Ouro: '+CR.fmtPO(d.gold.total),mx+2,y+157,{s:8,b:1});
 /* direita: ataques e características curtas */
 const rx=mx+mw+3,rw=W-M-rx;boxR(rx,y,rw,70,'Ataques e conjuração');T('Nome',rx+2,y+5,{s:6.5,c:mute,b:1});T('Bônus',rx+rw*.55,y+5,{s:6.5,c:mute,b:1});T('Dano',rx+rw*.7,y+5,{s:6.5,c:mute,b:1});
 let ay=y+10;for(const a of d.atk.slice(0,8)){T(a.n,rx+2,ay,{s:7.6,w:rw*.5});T(sg(a.bonus),rx+rw*.55,ay,{s:7.6,b:1});T(`${a.dmg} ${a.ty}`,rx+rw*.7,ay,{s:7,w:rw*.3});ay+=6.4}
 for(const s of d.spc){if(ay>y+64)break;T(`Magia (${s.n})`,rx+2,ay,{s:7.6});T(sg(s.atk),rx+rw*.55,ay,{s:7.6,b:1});T('CD '+s.dc,rx+rw*.7,ay,{s:7.6});ay+=6.4}
 boxR(rx,y+72,rw,90,'Características e talentos');let fy=y+76;const fl=[];
 for(const fo of CR.featsOf(b)){const f=CR.feats()[fo.f.id];if(f)fl.push(`${f.name} (talento${fo.tl?', nível '+fo.tl:', origem'})`)}
 for(const[tl,k,v]of choicesTxt(b))fl.push(`${k}: ${v}`);
 for(const t of CR.timeline(b)){if(!t.c)continue;for(const f of C[t.c].f.filter(f=>f[0]===t.k&&!/ Subclass$/.test(f[1])))fl.push(`${CR.featureN(f[1])} (${CR.nm(C[t.c],b.g)} Lv. ${t.k})`)}
 for(const x of fl){const l=wrap('• '+x,rw-4,7);if(fy+l.length*2.8>y+156){T('… continua na página 2',rx+2,fy,{s:7,c:mute});break}T(l,rx+2,fy,{s:7});fy+=l.length*2.8+.5}
 foot();
 /* página 2: características completas */
 const newPage=t=>{doc.addPage();page++;paint();T(t,M,12,{s:14,b:1,c:title});foot();return 20};
 const flow=(items,y0)=>{let yy=y0;for(const[t,body]of items){const l=wrap(body,W-2*M,8.3);const need=5+l.length*3.4;if(yy+Math.min(need,30)>H-12){yy=newPage('Continuação')}T(t,M,yy,{s:9.5,b:1});yy+=4.4;for(const ln of l){if(yy>H-12)yy=newPage('Continuação');T(ln,M,yy,{s:8.3});yy+=3.4}yy+=2.5}return yy};
 const plain=t=>String(t||'').replace(/<[^>]+>/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_#]+/g,'').replace(/\s+/g,' ').trim();
 y=newPage('Características e talentos');
 const it=[];for(const fo of CR.featsOf(b)){const f=CR.feats()[fo.f.id];if(f)it.push([`${f.name} (${fo.src}${fo.tl?', nível '+fo.tl:''})`,plain(f.md).slice(0,1400)])}
 for(const[tl,k,v]of choicesTxt(b))it.push([`${k} (nível ${tl})`,v]);
 const cl=CR.classes();for(const t of CR.timeline(b)){if(!t.c)continue;const x=cl[t.c]||{};for(const f of(x.secs||[]).filter(f=>f.lv===t.k&&!/^(Ability Score Improvement|Epic Boon)$|Subclass( Feature)?$/.test(f.n)))it.push([`${CR.featureN(f.n)} (${CR.nm(C[t.c],b.g)} Lv. ${t.k})`,plain(f.md).slice(0,900)]);
  const sub=CR.subOf(b,t.c);const sxx=sub&&CR.subclasses(t.c).find(z=>z.id===sub);if(sxx)for(const f of sxx.secs.filter(f=>f.lv===t.k))it.push([`${CR.featureN(f.n)} (${sxx.name})`,plain(f.md).slice(0,900)])}
 y=flow(it,y);
 /* anel de armazenar magias */
 if(b.ring){y+=2;T('Anel de Armazenamento de Magias',M,y,{s:10,b:1});y+=5;for(const l of(b.ring.length?b.ring:['Nenhuma magia guardada.'])){T(l,M,y,{s:8.5,w:W-2*M});y+=4.2}}
 /* magias */
 const sb=spellBook(b,d);if(sb.length||d.spc.length){y=newPage('Magias');let line2=d.spc.map(s=>`${s.n}: CD ${s.dc}, ataque ${sg(s.atk)} (${ABN[s.ab]})`).join('   ');T(line2,M,y,{s:9,w:W-2*M});y+=6;
  if(d.slots.sl.length){T('Espaços de magia: '+d.slots.sl.map((n,i)=>`${i+1}º ${n}`).join(' · '),M,y,{s:9});y+=5}if(d.slots.pact){T(`Magia de pacto: ${d.slots.pact.n} ${d.slots.pact.n===1?'espaço':'espaços'} de ${d.slots.pact.c}º círculo`,M,y,{s:9});y+=5}
  y+=2;const colW=(W-2*M-6)/3;let col=0,cy=y;const by={};for(const x of sb)(by[x.c]=by[x.c]||[]).push(x);
  for(const c of Object.keys(by).sort((a,c2)=>a-c2)){const l=by[c];const h=6+l.reduce((t,x)=>t+4.2+(wrap(x.n+(x.tag?` (${x.tag})`:''),colW-3,7.8).length-1)*3.2,0);if(cy+h>H-14){col++;cy=y;if(col>2){y=newPage('Magias (continuação)');col=0;cy=y}}
   const x0=M+col*(colW+3);doc.setFillColor(...tint);doc.rect(x0,cy-3.6,colW,5,'F');T(lvTxt(+c)+(+c>0&&d.slots.sl[c-1]?` · ${d.slots.sl[c-1]} ${d.slots.sl[c-1]===1?'espaço':'espaços'}`:''),x0+1.5,cy,{s:8.5,b:1});cy+=5;
   for(const x of l){const ln=wrap(x.n+(x.tag?` (${x.tag})`:''),colW-3,7.8);T(ln,x0+1.5,cy,{s:7.8});cy+=4.2+(ln.length-1)*3.2}cy+=3}}
 /* detalhes */
 const di=[['Aparência',[det.age&&'Idade: '+det.age,det.height&&'Altura: '+det.height,det.weight&&'Peso: '+det.weight,det.eyes&&'Olhos: '+det.eyes,det.hair&&'Cabelo: '+det.hair,det.skin&&'Pele: '+det.skin].filter(Boolean).join(' · ')+(det.looks?'\n'+det.looks:'')],['Fé',det.faith],['Traços de personalidade',det.pers],['Ideais',det.ideal],['Vínculos',det.bond],['Defeitos',det.flaw],['História',det.story]].filter(x=>x[1]);
 if(di.length){y=newPage('Detalhes e história');flow(di,y)}
 doc.save((String(b.name||'personagem').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').replace(/^-|-$/g,'')||'personagem')+'.pdf')};

/* ---------- estilos ---------- */
const css=`.cw{display:flex;flex-direction:column;gap:14px}.cw-top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}.cw-top h1{font-size:28px}.cw-top p{margin:4px 0 0;color:var(--ink2)}
.cw-sum{display:flex;gap:10px;align-items:center;border:var(--bd);border-radius:10px;padding:8px 12px;background:var(--s1,#0e1822);max-width:420px}.cw-sum b{display:block;font:700 18px var(--serif)}.cw-sum small{color:var(--ink2)}
.cw-av{width:44px;height:44px;border-radius:8px;overflow:hidden;flex:none;background:var(--k8)}.cw-av img{width:100%;height:100%;object-fit:cover}
.cw-grid{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:start}
.cw-nav{position:sticky;top:76px;display:flex;flex-direction:column;gap:4px;border:var(--bd);border-radius:10px;padding:8px;background:var(--s1,#0e1822)}
.cw-st{display:flex;align-items:center;gap:10px;justify-content:flex-start;background:transparent;border:1px solid transparent;text-align:left;font-weight:600;color:var(--ink2);min-height:40px}.cw-st i{font-style:normal;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12.5px;background:#ffffff12;flex:none}
.cw-st.ok i{background:#2fae6a33;color:#7fe0b0}.cw-st.on{background:color-mix(in srgb,var(--blue) 14%,transparent);border-color:color-mix(in srgb,var(--blue) 45%,transparent);color:#fff}
.cw-main{display:flex;flex-direction:column;gap:12px;min-width:0}.cw-pane{display:flex;flex-direction:column;gap:12px}.cw-pane h2{font-size:22px}
.cw-box{border:var(--bd);border-radius:10px;padding:14px;background:var(--s1,#0e1822);display:flex;flex-direction:column;gap:10px}.cw-box h3{font:700 17px var(--serif)}.cw-box label{display:block}
.cw-two{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px}
.cw-chips{display:flex;flex-wrap:wrap;gap:6px}.cw-chip{min-height:34px;padding:4px 12px;font-size:14px;border-radius:99px;display:inline-flex;flex-direction:column;align-items:flex-start;line-height:1.2}.cw-chip small{font-size:11px;color:var(--mute);font-weight:500}.cw-spk{flex-direction:row;align-items:center;gap:12px;border-radius:10px}.cw-spk span{display:flex;flex-direction:column;align-items:flex-start}.cw-spk i{font-style:normal;font-size:16px;opacity:.75}
.cw-chip.on{background:color-mix(in srgb,var(--blue) 22%,transparent);border-color:var(--blue);color:#fff}.cw-cnt{font-size:12.5px;color:var(--mute)}
.cw-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}.cw-card{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:10px 12px;min-height:72px}.cw-card b{font:700 17px var(--serif)}.cw-card small{color:var(--ink2);font-weight:500}.cw-card .cw-mod{color:var(--mute);font-size:12px}.cw-card.on{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 14%,transparent)}
.cw-gh{font-size:15px;color:var(--mute);margin-top:6px}
.cw-pick{display:flex;justify-content:space-between;align-items:center;gap:10px;border:var(--bd);border-radius:10px;padding:12px 14px;background:color-mix(in srgb,var(--blue) 7%,var(--s1,#0e1822))}.cw-pick b{display:block;font:700 22px var(--serif)}.cw-pick small{color:var(--ink2)}
.cw-txt{border:var(--bd);border-radius:8px;padding:8px 12px;background:var(--k7)}.cw-txt summary{cursor:pointer;font-weight:600;color:var(--link,#58a8ff)}.cw-txt .rgmd{margin-top:8px;max-height:420px;overflow:auto}.cw-txt a{font-size:14px}
.cw-hint{color:var(--mute);font-size:13.5px;margin:0}.cw-why{color:var(--ink2);font-size:13.5px;line-height:1.45;margin:0}.cw-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.cw-row label{flex:1 1 160px}
.cw-dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 14px;margin:0}.cw-dl dt{color:var(--mute);font-weight:600;font-size:13.5px}.cw-dl dd{margin:0}
.cw-lvls{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.cw-lvls label span{display:block;font-size:12.5px;color:var(--mute)}.cw-lvls b{display:block;padding:9px 0}
.cw-feats{display:flex;flex-direction:column;gap:6px}.cw-feats details{border:var(--bd);border-radius:8px;padding:7px 10px;background:var(--k7)}.cw-feats summary{cursor:pointer;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cw-feats summary small{color:var(--mute)}.cw-feats .rgmd{margin-top:8px;max-height:360px;overflow:auto}.cw-feats a{font-size:14px}
.cw-house,.cw-note{border:var(--bd);border-radius:10px;padding:10px 14px;background:color-mix(in srgb,var(--blue) 8%,var(--s1,#0e1822));color:var(--ink2);font-size:14px}.cw-house b{color:var(--ink)}
.cw-bud{font-weight:600;padding:8px 12px;border-radius:8px}.cw-bud.ok{background:#2fae6a18;color:#9fe8c4}.cw-bud.bad{background:#d9434f1c;color:#ffb3b8}
.cw-abt{display:flex;flex-direction:column;border:var(--bd);border-radius:10px;overflow:hidden}.cw-abh,.cw-abr{display:grid;grid-template-columns:1.2fr 150px repeat(2,minmax(0,.8fr)) 60px 50px;gap:8px;align-items:center;padding:8px 12px}.cw-abh{background:var(--k8);font-size:12.5px;color:var(--mute);font-weight:600}.cw-abr+.cw-abr{border-top:var(--bd)}
.cw-step{display:flex;gap:4px;align-items:center}.cw-step input{width:58px;text-align:center;padding:6px}.cw-step button{min-width:34px;padding:2px}.cw-tot{font-size:20px}.cw-mod2{color:var(--ink2);font-weight:600}
.cw-lv{border:var(--bd);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;background:var(--s1,#0e1822)}.cw-lv header{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cw-lv header b{font:700 18px var(--serif)}.cw-lv header span{color:var(--ink2)}
.cw-lv.lock{opacity:.6}.cw-lv.done{border-color:#2fae6a55}.cw-lv .cw-box{background:var(--k7)}.cw-gain{margin:0;color:var(--ink2);font-size:14px}
.cw-sl{display:flex;flex-wrap:wrap;gap:8px}.cw-sl>div{border:var(--bd);border-radius:8px;padding:8px 12px;display:flex;flex-direction:column;background:var(--k7)}.cw-sl small{color:var(--mute);font-size:12px}.cw-sl span{color:var(--ink2);font-size:13px}
.cw-spf{display:flex;gap:8px;flex-wrap:wrap}.cw-spf input{flex:1 1 220px}.cw-spf select{width:auto;min-width:170px}
.cw-spl{display:flex;flex-direction:column;max-height:360px;overflow:auto;border:var(--bd);border-radius:8px}.cw-spr{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:10px;align-items:center;padding:5px 10px}.cw-spr+.cw-spr{border-top:var(--bd)}.cw-spr small{color:var(--mute)}.cw-spr button{min-height:30px;padding:0}
.cw-eq{display:flex;flex-direction:column;gap:8px}.cw-eq small{color:var(--mute);font-size:12.5px}.cw-eq p{margin:2px 0}
.cw-pl{border:1px solid #d9a44166;border-radius:10px;padding:10px 14px;background:#d9a4410f}.cw-pl ul{margin:6px 0 0;padding-left:20px;color:var(--ink2)}.cw-ok{border:1px solid #2fae6a66;border-radius:10px;padding:10px 14px;background:#2fae6a14;color:#9fe8c4}
.cw-foot{display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:var(--bd);padding-top:12px}.cw-bad{color:#ff9aa1}.cw-dup{text-decoration:line-through;opacity:.7}.cw-ul{margin:0;padding-left:20px}.cw-ul li{margin:3px 0}
.cw-avbig{width:140px;height:140px;border-radius:12px;overflow:hidden;background:var(--k8);display:grid;place-items:center;color:var(--mute)}.cw-avbig img{width:100%;height:100%;object-fit:cover}
.cs{display:flex;flex-direction:column;gap:14px}.cs-head{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.cs-head h2{font:700 30px var(--serif)}.cs-head p{margin:2px 0;color:var(--ink2)}.cs-sub{color:var(--mute)!important}.cs-av{width:96px;height:96px;border-radius:12px;overflow:hidden;background:var(--k8)}.cs-av img{width:100%;height:100%;object-fit:cover}.cs-head .row{margin-left:auto}
.cs-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.cs-stats>div{border:var(--bd);border-radius:10px;padding:8px 12px;background:var(--s1,#0e1822);display:flex;flex-direction:column}.cs-stats small{color:var(--mute);font-size:12px;font-weight:600}.cs-stats b{font-size:22px}.cs-stats span{font-size:12px;color:var(--ink2)}
.cs-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.cs-ab{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cs-ab>div{border:var(--bd);border-radius:10px;padding:8px;text-align:center;display:flex;flex-direction:column;background:var(--k7)}.cs-ab small{color:var(--mute);font-size:12px;font-weight:600}.cs-ab b{font-size:26px}.cs-ab span{font-weight:700;color:var(--ink2)}.cs-ab em{font-style:normal;font-size:12px;color:var(--mute)}.cs-ab em.p{color:#9fe8c4}
.cs-sk{display:flex;flex-direction:column}.cs-sk>div{display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:8px;align-items:center;padding:3px 0}.cs-sk i{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--mute)}.cs-sk .p i{background:var(--blue);border-color:var(--blue)}.cs-sk .e i{background:#e0b04f;border-color:#e0b04f;box-shadow:0 0 0 2px #e0b04f55}.cs-sk small{color:var(--mute)}
.cs-t td small{color:var(--mute)}.cs-h4{font:700 16px var(--serif);margin:12px 0 6px}.cs-spl{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px}.cs-spl a{border:var(--bd);border-radius:8px;padding:6px 10px;display:flex;flex-direction:column;color:var(--ink);background:var(--k7)}.cs-spl small{color:var(--mute);font-size:12px}
.cs-ch{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin:10px 0}.cs-ch>div{border:var(--bd);border-radius:8px;padding:6px 10px;display:flex;flex-direction:column;background:var(--k7)}.cs-ch small{color:var(--mute);font-size:12px}
.cs-pre{white-space:pre-wrap;margin:0 0 8px;color:var(--ink2)}
.clog{display:flex;flex-direction:column;gap:8px}.clog>div{border:var(--bd);border-radius:8px;padding:8px 12px;background:var(--s1,#0e1822)}.clog small{color:var(--mute)}.clog-h{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.clog ul{margin:4px 0 0;padding-left:18px;color:var(--ink2)}
@media(max-width:860px){.cw-grid{grid-template-columns:1fr}.cw-nav{top:58px;z-index:5;flex-direction:row;overflow-x:auto;padding:6px}.cw-st{flex:none}.cw-st span{white-space:nowrap}.cw-two,.cs-cols{grid-template-columns:1fr}.cw-abh{display:none}.cw-abr{grid-template-columns:1fr auto auto;grid-template-areas:'n s t' 'r b l'}.cw-abr>:nth-child(3),.cw-abr>:nth-child(4){font-size:12px;color:var(--mute)}.cs-ab{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
})();
