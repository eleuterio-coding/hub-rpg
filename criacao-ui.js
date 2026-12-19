/* Criação passo a passo (personagens e NPCs): menu fixo de passos, só o que é pertinente ao personagem,
   e as escolhas de cada nível só liberam quando o nível anterior está completo. */
(function(){
'use strict';
const CR=window.CR,D=window.CRD;const{esc,norm,cap,mod,sg}=CR;const{AB,ABN,SK,C,R,B,F,HOUSE,STYLES,META,PACTS,ENEMIES,TERRAINS,DRAGONS,TOOLS,LANGS,SUBX}=D;
const md=t=>window.RG?RG.md(t):`<p>${esc(t)}</p>`;
const GN={f:'Mulher',m:'Homem',n:'Outro'};
const STEPS=[['inicio','Início'],['raca','Raça'],['classe','Classe'],['antecedente','Antecedente'],['atributos','Atributos'],['evolucao','Evolução por nível'],['magias','Magias'],['equipamento','Equipamento'],['detalhes','Detalhes'],['resumo','Resumo']];
let st=null,host=null;
CR.st=()=>st;
CR.reset=()=>{st=null;host=null};

/* ---------- caminho de dados (lc.3.feat.id) ---------- */
const get=(o,p)=>String(p).split('.').reduce((a,k)=>a==null?undefined:a[k],o);
function set(o,p,v){const ks=String(p).split('.');let a=o;ks.slice(0,-1).forEach((k,i)=>{if(a[k]==null||typeof a[k]!=='object')a[k]=/^\d+$/.test(ks[i+1])&&false?[]:{};a=a[k]});const last=ks[ks.length-1];if(v===undefined)delete a[last];else a[last]=v}
const arr=p=>{const v=get(st.b,p);return Array.isArray(v)?v:[]};

/* ---------- montagem ---------- */
CR.mount=function(el,ctx){host=el;const key=ctx.key;
 if(!st||st.key!==key){let b=ctx.b?JSON.parse(JSON.stringify(ctx.b)):null;let draft=null;try{draft=JSON.parse(localStorage.getItem('rpg.cr.'+key)||'null')}catch(e){}
  if(draft&&draft.b&&(!b||draft.at>(ctx.upd||0)))b=draft.b;
  st={key,ctx,b:b||{v:1,kind:ctx.kind,levels:[{c:''}],g:'',name:'',base:{FOR:12,DES:12,CON:12,INT:12,SAB:12,CAR:12},cc:{},lc:{},rc:{},bc:{},sp:{},eq:{},det:{},npc:{}},step:'inicio',file:null,prev:'',q:{},restored:!!(draft&&draft.b&&draft.b!==ctx.b)}}
 else st.ctx=ctx;
 if(!st.b.levels||!st.b.levels.length)st.b.levels=[{c:''}];
 st.oldRules=!!ctx.b&&D.version==='2024'&&ctx.b.rulesEdition!=='2024';
 draw()};
CR.onload=()=>{if(host&&document.body.contains(host))draw();if(CR.onSheet)CR.onSheet()};
function saveDraft(){try{localStorage.setItem('rpg.cr.'+st.key,JSON.stringify({at:Date.now(),b:st.b}))}catch(e){}}
CR.dropDraft=key=>{try{localStorage.removeItem('rpg.cr.'+key)}catch(e){}};

function visible(d){const gs=d.spells||[];const hasSp=gs.length||d.raceSp.length||d.spc.length;return STEPS.filter(([k])=>k!=='magias'||hasSp)}
function draw(){if(!host)return;const need=[...CR.MODS.base,...CR.MODS.gear,'regras-da-casa'];const spNeed=['magias'];
 const ok=CR.need(need);CR.need(spNeed);
 if(CR.failed(need)){host.innerHTML='<div class="empty">Não consegui abrir os módulos de regras. Recarregue a página.</div>';return}
 if(!ok){host.innerHTML='<div class="rgload"><span class="rgspin"></span>Carregando as regras dos módulos…</div>';return}
 clean();const b=st.b;b._lvl=b.levels.length;const d=CR.derive(b);const pend=CR.pending(b);const vis=visible(d);if(!vis.some(s=>s[0]===st.step))st.step='resumo';
 const a=document.activeElement;const focus=a&&host.contains(a)&&a.dataset&&a.dataset.f?{f:a.dataset.f,s:a.selectionStart}:null;const y=scrollY;
 const i=vis.findIndex(s=>s[0]===st.step);
 const nav=vis.map(([k,n],j)=>{const p=(pend[k]||[]).length;return`<button class="cw-st${k===st.step?' on':''}${p?' pend':' ok'}" data-cr="step" data-v="${k}" aria-current="${k===st.step?'step':'false'}"><i>${p?j+1:'✓'}</i><span>${n}</span></button>`}).join('');
 const title=st.ctx.kind==='npc'?(st.ctx.cur?'Editar NPC':'Criar NPC'):(st.ctx.cur?'Editar personagem':'Criar personagem');
 const sum=`<div class="cw-sum">${st.prev||st.ctx.img?`<div class="cw-av">${st.prev?`<img src="${esc(st.prev)}" alt="">`:st.ctx.img}</div>`:''}<div><b>${esc(b.name||'Sem nome')}</b><small>${esc([d.raceN,d.clsTxt,d.bgN].filter(Boolean).join(' · ')||'Comece pelo Início')}${d.lvl?` · Nível ${d.lvl}`:''}</small></div></div>`;
 host.innerHTML=`<div class="cw"><div class="cw-top"><div><h1>${title}</h1><p>${st.ctx.kind==='npc'?'Mesmas regras da criação de personagem. As Regras da Casa valem acima de tudo.':'Passo a passo com as regras dos módulos. As Regras da Casa valem acima de tudo.'}</p>${I18N.switchHtml()}</div>${sum}</div>
 ${st.oldRules?`<div class="cw-note"><b>Ficha anterior à revisão de 2024.</b> Seus dados foram preservados, mas as escolhas e os cálculos devem ser conferidos com o SRD 5.2.1 antes de salvar. O acervo legado pode ser consultado no seletor de edição da Biblioteca.</div>`:''}
 ${st.restored?`<div class="cw-note">Continuei de onde você parou neste aparelho. <button class="sm s" data-cr="discard">Descartar e recomeçar</button></div>`:''}
 <div class="cw-grid"><nav class="cw-nav" aria-label="Passos da criação">${nav}</nav><div class="cw-main"><section class="cw-pane">${PANE[st.step](d,pend)}</section>
 ${(pend[st.step]||[]).length&&st.step!=='resumo'?`<div class="cw-pl"><b>Falta neste passo</b><ul>${pend[st.step].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
 <div class="cw-foot">${i>0?`<button data-cr="step" data-v="${vis[i-1][0]}">‹ ${vis[i-1][1]}</button>`:'<span></span>'}<button class="s" data-cr="cancel">Cancelar</button>${i<vis.length-1?`<button class="p" data-cr="step" data-v="${vis[i+1][0]}">${vis[i+1][1]} ›</button>`:''}</div></div></div></div>`;
 if(window.CRhydrate)CRhydrate(host);
 scrollTo(0,y);if(focus){const e=host.querySelector(`[data-f="${focus.f}"]`);if(e){e.focus();try{if(focus.s!=null)e.setSelectionRange(focus.s,focus.s)}catch(_){}}}}
CR.redraw=draw;

/* remove escolhas que deixaram de valer (outra classe, outro nível…) */
const KEYS={mastery:['mastery'],order:['order'],feat:['feat'],plus:['plus'],asi:['asi'],style:['style'],expert:['expert'],meta:['meta'],invoc:['invoc'],pact:['pact'],maneuver:['maneuver'],discipline:['disc'],infusion:['infusion'],enemy:['enemy'],terrain:['terrain'],mcskill:['mcsk'],tool:['mctools'],skillpick:['skillpick','spExpert']};
function clean(){const b=st.b;b.lc=b.lc||{};const lcs=CR.levelChoices(b);
 for(const k of Object.keys(b.lc)){const t=lcs[+k];if(!t){delete b.lc[k];continue}const keep=new Set(t.L.flatMap(x=>KEYS[x.t]||[]));for(const f of Object.keys(b.lc[k]))if(!keep.has(f))delete b.lc[k][f]}
 const{ord}=CR.clsMap(b);for(const c of Object.keys(b.cc||{}))if(!ord.includes(c))delete b.cc[c];
 if(CR.raw('magias')){const keys=new Set(CR.spellGroups(b).map(g=>g.key));for(const k of Object.keys(b.sp||{}))if(!keys.has(k))delete b.sp[k]}
 const P=CR.profs(b);for(const l of Object.values(b.lc))if(l.expert)l.expert=l.expert.filter(k=>P.sk[k]||k==='thieves')}

/* ---------- peças de interface ---------- */
function chips(p,opts,max,o){o=o||{};const cur=o.single?[get(st.b,p)].filter(x=>x!=null&&x!==''):arr(p);const full=!o.single&&cur.length>=max;
 return`<div class="cw-chips${o.cls?' '+o.cls:''}">${opts.map(([v,l,dis,tip])=>{const on=cur.map(String).includes(String(v));const off=!on&&(dis||full&&max>1);return`<button type="button" class="cw-chip${on?' on':''}" data-cr="${o.single?'one':'pick'}" data-p="${p}" data-v="${esc(v)}" data-max="${max||1}"${off?' disabled':''} aria-pressed="${on}"${tip?` title="${esc(tip)}"`:''}>${esc(l)}${dis&&tip&&!on?`<small>${esc(tip)}</small>`:''}</button>`}).join('')}</div>${!o.single&&max>1?`<div class="cw-cnt">${cur.length} de ${max}</div>`:''}`}
const one=(p,opts,o)=>chips(p,opts,1,{...(o||{}),single:1});
const txt=(t,lib,label)=>t?`<details class="cw-txt"><summary>${label||'Ler o texto do módulo'}</summary><div class="rgmd">${md(t)}</div>${lib?`<a href="${lib}" target="_blank" rel="noopener">Abrir na Biblioteca ↗</a>`:''}</details>`:'';
const box=(h,body,cls)=>`<div class="cw-box${cls?' '+cls:''}">${h?`<h3>${h}</h3>`:''}${body}</div>`;
const sel=(p,opts,ph)=>{const v=get(st.b,p)??'';return`<select data-f="${p}" data-redraw="1">${ph!=null?`<option value="">${esc(ph)}</option>`:''}${opts.map(([k,l,dis])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}${dis?' disabled':''}>${esc(l)}</option>`).join('')}</select>`};
const inp=(p,ph,type)=>`<input data-f="${p}" value="${esc(get(st.b,p)??'')}"${ph?` placeholder="${esc(ph)}"`:''}${type?` type="${type}"`:''}${type==='number'?' data-redraw="1"':''}>`;
const area=(p,ph)=>`<textarea data-f="${p}"${ph?` placeholder="${esc(ph)}"`:''}>${esc(get(st.b,p)??'')}</textarea>`;
const gn=n=>CR.gname(n,st.b.g||'m');
const skOpts=(list,have,o)=>list.map(k=>[k,SK[k][0],have&&have.has(k),have&&have.has(k)?'já tem':'']);
const abOpts=(list,a)=>(list||AB).map(k=>[k,ABN[k]+(a?` (${a[k]})`:''),a&&a[k]>=20,a&&a[k]>=20?'já em 20':'']);
const toolOpts=g=>{const gs=String(g).split('|');return gs.flatMap(x=>TOOLS[x]||[]).map(t=>[t,t])};
const lvTxt=n=>n===0?'Truque':n+'º círculo';

/* ---------- passos ---------- */
const PANE={};
PANE.inicio=d=>{const b=st.b,npc=st.ctx.kind==='npc';const x=st.ctx;
 const ex=b.g?`<p class="cw-hint">Na ficha, os termos aparecem assim: <b>${esc([d.raceN||gn(R[84].n),d.clsN.length?d.clsTxt:gn(C.wizard.n),d.bgN||gn(B.acolyte.n)].join(' · '))}</b>${b.g==='n'?'. Para Outro, uso a linguagem neutra com terminação em “e” (sistema Elu), como Elfe, Acólite e Guerreire.':'.'}</p>`:'';
 return`<h2>Início</h2><div class="cw-two">${box('Quem é',`<label>Nome${inp('name','Ex.: Lyra Vensari')}</label>
 <label>Gênero</label>${one('g',[['f','Mulher'],['m','Homem'],['n','Outro']])}${ex}
 <label>Nível do ${npc?'NPC':'personagem'}${sel('_lvl',[...Array(20)].map((_,i)=>[i+1,'Nível '+(i+1)]))}</label><p class="cw-hint">Você escolhe classe, talentos, pontos de vida e magias nível por nível, na ordem.</p>`)}
 ${box('Avatar',`<div class="cw-avbig">${st.prev?`<img src="${esc(st.prev)}" alt="">`:x.img||'<span>Sem imagem</span>'}</div><label>Enviar imagem<input type="file" accept="image/*" id="cwImg"></label>${st.prev||x.img?`<label class="cb"><input type="checkbox" data-cr="imgdel"${st.imgDel?' checked':''}> Remover imagem</label>`:''}<p class="cw-hint">A imagem é reduzida e comprimida antes de enviar.</p>`)}</div>
 ${npc?box('Na mesa',`<div class="fields"><label>Papel${sel('npc.role',(x.roles||[]).map(r=>[r,r]),'Neutro')}</label><label>Facção${inp('npc.faction')}</label><label>Campanha${sel('npc.campaign',(x.camps||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Aventura${sel('npc.adventure',(x.advs||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label>
  <label class="full">O que os jogadores sabem${area('npc.summary')}</label><label class="full">Segredos do mestre (nunca liberados)${area('npc.secret')}</label><label class="full">Quem pode ver${sel('npc.reveal',[['none','Só o mestre'],['all','Todos os jogadores'],...(x.revealSome?[['some','Jogadores escolhidos (como está hoje)']]:[])])}</label></div>`)
 :box('Vínculo',`<div class="fields"><label>Campanha${sel('link.campaign',(x.camps||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Aventura${sel('link.adventure',(x.advs||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Sessão${sel('link.session',(x.sess||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Status${sel('link.status',['Ativo','Aposentado','Desaparecido','Morto'].map(s=>[s,s]))}</label></div>`)}`};

PANE.raca=d=>{const b=st.b;const rs=CR.races();const r=R[b.race];
 if(!r||st.q.pickRace){const g=new Map();for(const x of rs){if(!g.has(x.grp))g.set(x.grp,[]);g.get(x.grp).push(x)}
  return`<h2>Raça</h2><p class="cw-hint">Escolha a raça. Os números vêm dos dados da criação e o texto vem do módulo Raças.</p>${[...g].map(([k,l])=>`<h3 class="cw-gh">${esc(k)}</h3><div class="cw-cards">${l.map(x=>{const rr=R[x.key];const asi=D.version==='2024'?'Atributos pelo antecedente':rr.flex?'+2/+1 à escolha':Object.entries(rr.asi||{}).map(([a,v])=>a+' +'+v).join(', ');return`<button class="cw-card${+b.race===x.key?' on':''}" data-cr="race" data-v="${x.key}"><b>${esc(gn(rr.n))}</b><small>${esc(asi)} · ${esc(rr.sz)} · ${String(rr.sp).replace('.',',')} m</small><small class="cw-mod">Módulo: ${esc(x.mod)}</small></button>`}).join('')}</div>`).join('')}`}
 const x=rs.find(y=>y.key===+b.race);const s=(r.sub||[]).find(y=>y.k===b.sub);const rc=b.rc||{};const a0=CR.abAt({...b,levels:[]},0);
 let h=`<h2>Raça</h2><div class="cw-pick"><div><b>${esc(d.raceN||gn(r.n))}</b><small>${esc([r.sz,String((s&&s.sp)||r.sp).replace('.',',')+' m de deslocamento',(s&&s.dv)||r.dv?`visão no escuro ${(s&&s.dv)||r.dv} m`:'',r.fly?`voo ${r.fly} m`:'',r.swim?`natação ${r.swim} m`:''].filter(Boolean).join(' · '))}</small></div><button class="sm" data-cr="repick" data-v="race">Trocar raça</button></div>${txt(x&&x.md,x&&x.lib)}`;
 if(r.sub)h+=box('Sub-raça',one('sub',r.sub.map(y=>[y.k,gn(y.n)+(y.asi&&Object.keys(y.asi).length?' ('+Object.entries(y.asi).map(([a,v])=>a+' +'+v).join(', ')+')':'')])));
 if(r.flex){const mode=rc.flexMode||'21';h+=box('Aumento de atributos',`${one('rc.flexMode',[['21','+2 em um e +1 em outro'],['111','+1 em três']])}<div class="cw-row">${(mode==='21'?[['A','+2'],['B','+1']]:[['A','+1'],['B','+1'],['C','+1']]).map(([k,l])=>`<label>${l}${sel('rc.flexP.'+k,AB.map(z=>[z,ABN[z],Object.entries(rc.flexP||{}).some(([kk,vv])=>kk!==k&&vv===z&&['A','B','C'].slice(0,mode==='21'?2:3).includes(kk))]),'Escolha')}</label>`).join('')}</div>`)}
 const p=(s&&s.pick)||r.pick;if(p)h+=box(`Escolha ${p.n} ${p.n===1?"atributo":"atributos"} para +${p.v}`,chips('rc.pick',abOpts(AB.filter(k=>!(p.not||[]).includes(k))),p.n));
 const skp=(s&&s.skPick)||r.skPick;if(skp){const{ord}=CR.clsMap(b);h+=box('Perícias da raça',chips('rc.sk',skOpts(skp[1]),skp[0]))}
 const lp=((s&&s.langPick)||0)+(r.langPick||0);if(lp){const have=new Set([...(r.lang||[])]);h+=box(`Idiomas (${(r.lang||[]).map(CR.langN).join(', ')} e mais ${lp})`,chips('rc.lang',LANGS.filter(l=>!have.has(l)).map(l=>[l,CR.langN(l)]),lp))}
 else h+=box('Idiomas',`<p>${esc((r.lang||[]).join(', '))}</p>`);
 const tp=(s&&s.toolPick)||r.toolPick;if(tp)h+=box('Ferramenta',chips('rc.tools',(Array.isArray(tp[1])?tp[1]:toolOpts(tp[1]).map(z=>z[0])).map(t=>[t,t]),tp[0]));
 if(r.dragon)h+=box('Ancestralidade dracônica',sel('rc.dragon',DRAGONS.map(([n,t],i)=>[i,`${n} (dano ${t})`]),'Escolha'));
 const sps=[...(r.spells||[]),...((s&&s.spells)||[])];if(sps.length){const O=(CR.spells().o)||{};h+=box('Magias da raça',`<ul class="cw-ul">${sps.map(([l,id,n])=>`<li><b>${esc((O[id]||{}).n||id)}</b> ${l>1?`<span class="ntag">a partir do nível ${l}</span>`:''} ${n?`<small>${esc(n)}</small>`:''}${d.lvl<l?' <small>(ainda não liberada no seu nível)</small>':''}</li>`).join('')}</ul>${r.spAbPick?`<label>Atributo de conjuração${sel('rc.spAb',[['INT','Inteligência'],['SAB','Sabedoria'],['CAR','Carisma']],'Escolha')}</label>`:''}`)}
 if(s&&s.cantrip)h+=box(st.b.g==='f'?'Truque da alta elfa':st.b.g==='n'?'Truque de alte elfe':'Truque do alto elfo','<p class="cw-hint">Você escolhe o truque da lista de mago no passo Magias.</p>');
 if(s&&s.feat||D.version==='2024'&&r.feat)h+=box(D.version==='2024'?'Talento de origem adicional (Humano)':'Talento do humano variante',featPick('rc.feat',0,D.version==='2024'?{origin:1}:{}));
 return h};

PANE.classe=d=>{const b=st.b;const cl=CR.classes();const{m,ord}=CR.clsMap(b);const c0=ord[0];
 if(!c0||st.q.pickClass)return`<h2>Classe</h2><p class="cw-hint">Escolha a classe principal (a do 1º nível). Multiclasse vem logo depois.</p><div class="cw-cards">${Object.keys(C).map(k=>{const c=C[k];return`<button class="cw-card${c0===k?' on':''}" data-cr="cls0" data-v="${k}"><b>${esc(gn(c.n))}</b><small>d${c.hd} · ${c.prim.map(a=>ABN[a]).join(' ou ')}${c.cast||k==='fighter'||k==='rogue'?'':''}</small><small class="cw-mod">Módulo: ${esc((cl[k]||{}).mod||'')}</small></button>`}).join('')}</div>`;
 const c=C[c0];const x=cl[c0]||{};const cc=(b.cc||{})[c0]||{};
 let h=`<h2>Classe</h2><div class="cw-pick"><div><b>${esc(gn(c.n))}</b><small>Dado de vida d${c.hd} · Salvaguardas: ${c.sv.map(a=>ABN[a]).join(' e ')}</small></div><button class="sm" data-cr="repick" data-v="cls">Trocar classe</button></div>${txt(x.md,x.lib)}`;
 h+=box('Proficiências',`<dl class="cw-dl"><dt>Armaduras</dt><dd>${esc(armTxt(c.arm))}</dd><dt>Armas</dt><dd>${esc(wpnTxt(c.wpn))}</dd><dt>Ferramentas</dt><dd>${esc(c.tools||'Nenhuma')}</dd></dl>`);
 const have=new Set();const{r,s}={r:R[b.race],s:R[b.race]&&(R[b.race].sub||[]).find(y=>y.k===b.sub)};for(const k of[...((r&&r.sk)||[]),...((s&&s.sk)||[]),...((b.rc||{}).sk||[])])have.add(k);
 h+=box(`Perícias da classe (escolha ${c.sk[0]})`,chips(`cc.${c0}.sk`,skOpts(c.sk[1],have),c.sk[0]));
 if(c.toolPick)h+=box('Ferramentas ou instrumentos',chips(`cc.${c0}.tools`,toolOpts(c.toolPick[1]),c.toolPick[0]));
 /* multiclasse */
 const lv=b.levels.length;
 h+=box('Multiclasse',lv<2?'<p class="cw-hint">Com nível 2 ou mais você pode dividir os níveis entre classes. Ajuste o nível no passo Início.</p>':`<p class="cw-hint">Escolha a classe de cada nível, na ordem em que ele foi ganho. Para entrar numa nova classe (e para sair da atual) é preciso ter os atributos mínimos naquele momento.</p>
  <div class="cw-lvls">${b.levels.map((l,i)=>`<label><span>Nível ${i+1}</span>${i===0?`<b>${esc(gn(c.n))}</b>`:sel(`levels.${i}.c`,Object.keys(C).map(k=>[k,gn(C[k].n)]))}</label>`).join('')}</div>
  <p class="cw-hint">Requisitos: ${Object.keys(C).filter(k=>m[k]).map(k=>`${esc(gn(C[k].n))} ${C[k].mc.req.map(([a,v])=>a+' '+v).join(' e ')}${C[k].mc.alt?' (ou '+C[k].mc.alt.map(([a,v])=>a+' '+v).join(' e ')+')':''}`).join(' · ')}</p>`);
 if(ord.length>1)for(const k of ord.slice(1)){const mc=C[k].mc;h+=box(`${esc(gn(C[k].n))} (multiclasse)`,`<dl class="cw-dl"><dt>Ganha</dt><dd>${esc([mc.arm?armTxt(mc.arm):'',mc.wpn.length?wpnTxt(mc.wpn):'',mc.tools||''].filter(Boolean).join('; ')||'Nenhuma proficiência')}</dd></dl>${mc.skill?'<p class="cw-hint">A perícia da multiclasse fica no passo Evolução, no nível em que entra na classe.</p>':''}`)}
 /* características até o nível */
 h+=box('Características por nível',featList(b,d));
 return h};
function armTxt(a){a=String(a||'').replace(/ /g,'');if(!a)return'Nenhuma';const m={L:'leves',M:'médias',H:'pesadas'};const l=[...a].filter(x=>m[x]).map(x=>m[x]);return(l.length?'Armaduras '+l.join(', '):'')+(a.includes('S')?(l.length?' e escudos':'Escudos'):'')}
function wpnTxt(w){const W=CR.weapons();return(w||[]).map(x=>x==='simples'?'Armas simples':x==='marciais'?'Armas marciais':(W.find(y=>y.id===x)||{}).n||x).join(', ')||'Nenhuma'}
function featList(b,d){const cl=CR.classes();const rows=[];for(const t of CR.timeline(b)){if(!t.c)continue;const c=C[t.c];const x=cl[t.c]||{};
  for(const f of c.f.filter(f=>f[0]===t.k)){const part=findPart(x.p,f[2],f[1]);rows.push([t.tl,CR.gname(c.n,b.g||"m")+' '+t.k,f[1],part&&part.t,x.lib])}
  const sub=((b.cc||{})[t.c]||{}).sub;if(sub){const sx=CR.subclasses(t.c).find(y=>y.slug===sub);if(sx)for(const f of sx.feats.filter(f=>f.lv===t.k))rows.push([t.tl,sx.mod,f.n,f.md,sx.lib])}}
 return rows.length?`<div class="cw-feats">${rows.map(([tl,w,n,t,l])=>`<details><summary><span class="ntag">Nível ${tl}</span> <b>${esc(n)}</b> <small>${esc(w)}</small></summary>${t?`<div class="rgmd">${md(t)}</div>`:''}${l?`<a href="${l}" target="_blank" rel="noopener">Abrir na Biblioteca ↗</a>`:''}</details>`).join('')}</div>`:'<p class="cw-hint">Escolha a classe primeiro.</p>'}
CR.featList=featList;
function findPart(p,keys,name){if(!p)return null;const ks=CR.fkeys(keys,name);return p.list.find(x=>ks.some(k=>x.k.startsWith(k)))||p.list.find(x=>ks.some(k=>x.k.slice(0,40).includes(k)))}

PANE.antecedente=d=>{const b=st.b;const bgs=CR.bgs();const bg=CR.bg(b.bg);
 if(!bg||st.q.pickBg){const q=norm(st.q.bgq||'');const l=bgs.filter(x=>!q||norm(gn(B[x.key].n)+' '+x.mod).includes(q));
  return`<h2>Antecedente</h2><div class="ntool"><label class="srch"><input data-q="bgq" value="${esc(st.q.bgq||'')}" placeholder="Buscar antecedente…" aria-label="Buscar antecedente"></label></div><div class="cw-cards">${l.map(x=>{const y=CR.bg(x.key);return`<button class="cw-card${b.bg===x.key?' on':''}" data-cr="bg" data-v="${esc(x.key)}"><b>${esc(gn(y.n))}</b><small>${esc([(y.sk||[]).map(k=>SK[k][0]).join(', '),y.skPick?`+${y.skPick[0]} ${y.skPick[0]===1?'perícia':'perícias'}`:''].filter(Boolean).join(' '))}</small><small class="cw-mod">Módulo: ${esc(x.mod)}${x.var?' (variante)':''}</small></button>`}).join('')}</div>`}
 const x=bgs.find(y=>y.key===b.bg);const bc=b.bc||{};const H=CR.house();
 let h=`<h2>Antecedente</h2><div class="cw-pick"><div><b>${esc(gn(bg.n))}</b><small>Faixa econômica: ${esc(bg.band||'Regular')}</small></div><button class="sm" data-cr="repick" data-v="bg">Trocar antecedente</button></div>${txt(x&&x.md,x&&x.lib)}`;
 const rep=CR.bgOverlap(b);
 h+=box('Perícias',`${(bg.sk||[]).length?`<p>${(bg.sk||[]).map(k=>`<span class="pill${rep.includes(k)?' cw-dup':''}">${esc(SK[k][0])}</span>`).join(' ')}</p>`:''}${bg.skPick?chips('bc.sk',skOpts(bg.skPick[1],new Set([...(bg.sk||[])])),bg.skPick[0]):''}
  ${rep.length?`<p class="cw-hint">Você já tem ${rep.map(k=>SK[k][0]).join(' e ')} por outra fonte. Escolha ${rep.length===1?'outra perícia':'outras perícias'} no lugar:</p>${chips('bc.rep',skOpts(Object.keys(SK),new Set(Object.keys(CR.profs({...b,bc:{...bc,rep:[]}}).sk))),rep.length)}`:''}`);
 if(bg.tools||bg.toolPick)h+=box('Ferramentas',`${bg.tools?`<p>${esc(bg.tools)}</p>`:''}${bg.toolPick?chips('bc.tools',(Array.isArray(bg.toolPick[1])?bg.toolPick[1].map(t=>[t,t]):toolOpts(bg.toolPick[1])),bg.toolPick[0]):''}`);
 if(bg.lang||bg.langFix){const known=new Set(CR.profs({...b,bc:{...bc,lang:[]}}).langs);h+=box('Idiomas',`${bg.langFix?`<p>${esc(bg.langFix.map(CR.langN).join(', '))}</p>`:''}${bg.lang?chips('bc.lang',LANGS.filter(l=>!known.has(l)).map(l=>[l,CR.langN(l)]),bg.lang):''}`)}
 /* Regras da Casa 08 */
 const at=bg.at||[];const mode=bc.asiMode||'21';
 h+=box('Aumento de atributos (Regra da Casa 08)',`<p class="cw-hint">Os bônus vão só para os três atributos associados a este antecedente: <b>${at.map(a=>ABN[a]).join(', ')}</b>. Nenhum atributo passa de 20 por esta escolha. ${H['08']?`<a href="${H['08'].lib}" target="_blank" rel="noopener">Ler a regra ↗</a>`:''}</p>
  ${one('bc.asiMode',[['21','+2 em um e +1 em outro'],['111','+1 em cada um dos três']])}
  ${mode==='21'?`<div class="cw-row"><label>+2${sel('bc.asiP.A',at.map(a=>[a,ABN[a],(bc.asiP||{}).B===a]),'Escolha')}</label><label>+1${sel('bc.asiP.B',at.map(a=>[a,ABN[a],(bc.asiP||{}).A===a]),'Escolha')}</label></div>`:`<p>${at.map(a=>`<span class="pill">${ABN[a]} +1</span>`).join(' ')}</p>`}`);
 h+=box('Talento de origem (Regra da Casa 03)',`<p class="cw-hint">${D.version==='2024'&&bg.originFeat?'Talento previsto no antecedente: '+(CR.feats()[bg.originFeat]?.mod||bg.originFeat)+(bg.originList?' ('+bg.originList+')':'')+'. A Regra da Casa 03 permite outro talento de origem coerente com a história.':'Qualquer talento de origem, desde que faça sentido com a história do personagem.'}</p>${featPick('bc.feat',0,{origin:1})}`);
 return h};

/* seletor de talento: path do objeto {id, a, sk, lang, list} */
function featPick(p,i,o){const b=st.b;const fs=CR.feats();const cur=get(b,p)||{};
 let ids=Object.keys(fs);if(o.origin)ids=ids.filter(id=>HOUSE.origins.includes(id));
 const opts=ids.map(id=>{const bad=CR.featBlock(b,id,i,p);return[id,fs[id].mod+(fs[id].racial?' (racial)':''),!!bad&&id!==cur.id,bad]}).sort((a,c)=>a[2]-c[2]||a[1].localeCompare(c[1],'pt'));
 let h=`<select data-f="${p}.id" data-redraw="1" data-reset="${p}"><option value="">Escolha um talento…</option>${opts.map(([id,n,dis,why])=>`<option value="${esc(id)}"${id===cur.id?' selected':''}${dis?' disabled':''}>${esc(n)}${dis?' · '+esc(why):''}</option>`).join('')}</select>`;
 const f=fs[cur.id];if(f){if(f.pre)h+=`<p class="cw-hint">Pré-requisito no módulo: ${esc(f.pre)}</p>`;h+=txt(f.md,f.lib);
  const ab=CR.abAt(b,i);if(f.asi&&f.asi.length)h+=f.asi.length===1?`<p class="cw-hint">+1 em ${ABN[f.asi[0]]}.</p>`:`<label>Atributo +1</label>${one(p+'.a',abOpts(f.asi,ab))}`;
  if(f.save)h+='<p class="cw-hint">Você também ganha proficiência na salvaguarda do atributo escolhido.</p>';
  if(f.skPick){const P=CR.profs({...b});h+=`<label>Perícias do talento</label>${chips(p+'.sk',skOpts(Object.keys(SK),new Set(Object.keys(P.sk).filter(k=>!(cur.sk||[]).includes(k)))),f.skPick)}`;
   if(f.expert){h+=`<label>Aptidão (dobra o bônus) em uma perícia</label>${one(p+'.ex',Object.keys(P.sk).map(k=>[k,SK[k][0]]))}`}}
  if(f.langPick)h+=`<label>Idiomas</label>${chips(p+'.lang',LANGS.map(l=>[l,CR.langN(l)]),f.langPick)}`;
  if(f.spells&&f.spells.lists)h+=`<label>Lista de magias</label>${sel(p+'.list',f.spells.lists.map(l=>[l,{Bard:'Bardo',Cleric:'Clérigo',Druid:'Druida',Sorcerer:'Feiticeiro',Warlock:'Bruxo',Wizard:'Mago'}[l]]),'Escolha')}<p class="cw-hint">As magias do talento ficam no passo Magias.</p>`;
  else if(f.spells)h+='<p class="cw-hint">As magias do talento ficam no passo Magias.</p>'}
 return h}

PANE.atributos=d=>{const b=st.b;const{bud,sum}=CR.budget(b.base);const H=CR.house();const err=CR.baseCheck(b.base);
 const base={...b,levels:[]};const a0=CR.abAt({...base,rc:{},bc:{},race:null},0);const aR=CR.abAt({...base,bc:{}},0);const aRB=CR.abAt(base,0);
 return`<h2>Atributos</h2><div class="cw-house"><b>Regra da Casa 06.</b> A referência de cada atributo é 10 e a soma dos seis valores-base é ${HOUSE.base.cases[0][2]}. Nenhum valor-base passa de 18 nem fica abaixo de 10, com estas exceções: um atributo em 9 (soma 73), dois em 9 (soma 74) ou um em 8 (soma 74); não dá para combinar 8 com 9. Os bônus de raça, antecedente, talentos e níveis vêm depois. ${H['06']?`<a href="${H['06'].lib}" target="_blank" rel="noopener">Ler a regra ↗</a>`:''}</div>
 <div class="cw-bud ${err?'bad':'ok'}">Soma dos valores-base: <b>${sum}</b> de <b>${bud??'—'}</b>${err?` · ${esc(err)}`:' · Tudo certo'}</div>
 <div class="cw-abt"><div class="cw-abh"><span>Atributo</span><span>Base</span><span>Raça</span><span>Antecedente</span><span>Talentos e níveis</span><span>Total</span><span>Mod.</span></div>
 ${AB.map(k=>{const v=+((b.base||{})[k])||10;const r=aR[k]-a0[k],bg=aRB[k]-aR[k],lv=d.ab[k]-aRB[k];return`<div class="cw-abr"><b>${ABN[k]}</b><span class="cw-step"><button class="sm" data-cr="base" data-k="${k}" data-v="-1" aria-label="Diminuir ${ABN[k]}"${v<=8?' disabled':''}>−</button><input type="number" min="8" max="18" data-f="base.${k}" data-redraw="1" value="${v}" aria-label="Base de ${ABN[k]}"><button class="sm" data-cr="base" data-k="${k}" data-v="1" aria-label="Aumentar ${ABN[k]}"${v>=18?' disabled':''}>+</button></span><span>${r?sg(r):'—'}</span><span>${bg?sg(bg):'—'}</span><span>${lv?sg(lv):'—'}</span><b class="cw-tot">${d.ab[k]}</b><span class="cw-mod2">${sg(d.M[k])}</span></div>`}).join('')}</div>
 <p class="cw-hint">Os bônus de talentos e níveis entram no passo Evolução. Nenhuma fonte leva um atributo acima de 20.</p>`};

PANE.evolucao=d=>{const b=st.b;const lcs=CR.levelChoices(b);if(!lcs.some(t=>t.c))return'<h2>Evolução por nível</h2><div class="empty">Escolha a classe primeiro.</div>';
 const cl=CR.classes();let open=true;let h=`<h2>Evolução por nível</h2><p class="cw-hint">Cada nível libera quando o anterior está completo. As Regras da Casa trocam as melhorias de atributo das classes por uma progressão universal: talento nos níveis totais ${HOUSE.featLv.join(', ')} e +1 em um atributo nos níveis ${HOUSE.plusLv.join(', ')}.</p>`;
 for(const t of lcs){if(!t.c)continue;const c=C[t.c];const l=(b.lc||{})[t.i]||{};const miss=t.L.map(x=>CR.choiceMissing(b,t,x,l)).filter(Boolean);
  const feats=c.f.filter(f=>f[0]===t.k).map(f=>f[1]);const sub=((b.cc||{})[t.c]||{}).sub;const sx=sub&&CR.subclasses(t.c).find(y=>y.slug===sub);if(sx)for(const f of sx.feats.filter(f=>f.lv===t.k))feats.push(f.n);
  h+=`<section class="cw-lv${open?'':' lock'}${miss.length?'':' done'}"><header><b>Nível ${t.tl}</b><span>${esc(gn(c.n))} ${t.k}</span>${miss.length?'':'<span class="ntag on">Completo</span>'}</header>${feats.length?`<p class="cw-gain">Ganha: ${feats.map(esc).join(', ')}</p>`:''}`;
  if(!open){h+=`<p class="cw-hint">Complete o nível ${t.tl-1} para liberar este.</p></section>`;continue}
  for(const x of t.L)h+=choiceHtml(b,t,x,l,d);
  h+='</section>';if(miss.length)open=false}
 return h};
function choiceHtml(b,t,x,l,d){const p=`lc.${t.i}`;const c=C[t.c];const ab=CR.abAt(b,t.i);const an=CR.annex();const all=(k)=>Object.entries(b.lc||{}).filter(([j])=>+j!==t.i).flatMap(([,v])=>v[k]||[]);
 switch(x.t){
 case'mastery':{const P=CR.profs(b);const taken=new Set(all('mastery'));const opts=CR.weapons().filter(w=>w.cat==='simples'||P.wpn.has('marciais')).map(w=>[w.id,w.n+' ('+w.mastery+')',taken.has(w.id),'já escolhido em outro nível']);return box('Maestria em Arma (escolha '+x.n+')',chips(p+'.mastery',opts,x.n))}
 case'order':return box(t.c==='cleric'?'Ordem Divina':'Ordem Primordial',one(p+'.order',x.values.map(v=>[v,v])));
 case'sub':{const l2=CR.subclasses(t.c);const cur=((b.cc||{})[t.c]||{}).sub;const sx=l2.find(y=>y.slug===cur);return box(esc(c.subN),`${sel(`cc.${t.c}.sub`,l2.map(y=>[y.slug,y.mod+(y.book?` (${y.book})`:'')]),'Escolha…')}${sx?txt(sx.md,sx.lib):''}`)}
 case'feat':return box('Talento (progressão universal)',featPick(p+'.feat',t.i,{}));
 case'plus':return box('+1 em um atributo (progressão universal)',one(p+'.plus',abOpts(AB,ab)));
 case'asi':{const m=(l.asi||{}).mode||'asi';return box('Melhoria de atributo (extra da classe)',`${one(p+'.asi.mode',[['asi','+2 em um ou +1 em dois'],['feat','Talento']])}${m==='asi'?`<div class="cw-row">${['A','B'].map(k=>`<label>${k==='A'?'Primeiro atributo':'Segundo (deixe igual para +2)'}${sel(`${p}.asi.p${k}`,AB.map(z=>[z,ABN[z]+` (${ab[z]})`]),'Escolha')}</label>`).join('')}</div>`:featPick(p+'.asi.f',t.i,{})}`)}
 case'style':return box('Estilo de luta',one(p+'.style',STYLES.filter(s=>s[2].includes(x.set)).map(s=>[s[0],s[0],all('style').includes(s[0]),'já escolhido'])));
 case'expert':{const P=CR.profs(b);const opts=Object.keys(P.sk).map(k=>[k,SK[k][0],all('expert').includes(k),'já tem aptidão']);if(x.thieves)opts.push(['thieves','Ferramentas de ladrão',all('expert').includes('thieves'),'já tem aptidão']);return box(`Aptidão (escolha ${x.n})`,chips(p+'.expert',opts,x.n))}
 case'meta':return box(`Metamagia (escolha ${x.n})`,chips(p+'.meta',META.map(n=>[n,n,all('meta').includes(n),'já escolhida']),x.n));
 case'pact':return box('Dádiva do pacto',one(p+'.pact',PACTS.map(n=>[n,n])));
 case'invoc':{const wl=t.k;const pact=Object.values(b.lc||{}).map(v=>v.pact).find(Boolean)||'';const knowsEB=Object.values(b.sp||{}).some(v=>v.includes('eldritch-blast'));
  const opts=an.invocations.map(v=>{let why='';if(v.lv>wl)why=`pede nível ${v.lv} de bruxo`;else if(v.pact&&v.pact!==pact)why=`pede ${v.pact}`;else if(v.eb&&!knowsEB)why='pede o truque explosão mística';else if(D.version==='2024'&&v.pa&&!new Set([...all('invoc'),...(l.invoc||[])]).has('pact-of-the-'+v.pa.toLowerCase()))why='pede Pacto da '+v.pa;else if(all('invoc').includes(v.id))why='já escolhida';return[v.id,v.n,!!why,why]});
  const chosen=(l.invoc||[]).map(id=>an.invocations.find(v=>v.id===id)).filter(Boolean);
  return box(`Invocações místicas (escolha ${x.n})`,chips(p+'.invoc',opts,x.n)+chosen.map(v=>txt(v.md,v.lib,'Ler: '+v.n)).join(''))}
 case'maneuver':{const opts=an.maneuvers.map(v=>[v.id,v.n,all('maneuver').includes(v.id),'já escolhida']);const chosen=(l.maneuver||[]).map(id=>an.maneuvers.find(v=>v.id===id)).filter(Boolean);return box(`Manobras (escolha ${x.n})`,chips(p+'.maneuver',opts,x.n)+chosen.map(v=>txt(v.md,v.lib,'Ler: '+v.n)).join(''))}
 case'discipline':{const opts=an.disciplines.map(v=>[v.id,v.n,all('disc').includes(v.id)||v.lv>t.k,v.lv>t.k?`pede nível ${v.lv}`:'já escolhida']);return box('Disciplina elemental',chips(p+'.disc',opts,x.n))}
 case'infusion':{const opts=an.infusions.map(v=>[v.id,v.n,all('infusion').includes(v.id)||v.lv>t.k,v.lv>t.k?`pede nível ${v.lv}`:'já conhecida']);const chosen=(l.infusion||[]).map(id=>an.infusions.find(v=>v.id===id)).filter(Boolean);return box(`Infusões (escolha ${x.n})`,chips(p+'.infusion',opts,x.n)+chosen.map(v=>txt(v.md,v.lib,'Ler: '+v.n)).join(''))}
 case'enemy':return box('Inimigo favorito',sel(p+'.enemy',ENEMIES.map(n=>[n,n,all('enemy').includes(n)]),'Escolha'));
 case'terrain':return box('Terreno favorito',sel(p+'.terrain',TERRAINS.map(n=>[n,n,all('terrain').includes(n)]),'Escolha'));
 case'mcskill':{const P=CR.profs(b);return box('Perícia da multiclasse',chips(p+'.mcsk',skOpts(x.from,new Set(Object.keys(P.sk).filter(k=>!(l.mcsk||[]).includes(k)))),x.n))}
 case'tool':return box('Ferramenta da multiclasse',chips(p+'.mctools',toolOpts(x.grp),x.n));
 case'skillpick':{const P=CR.profs(b);return box(`Perícias da subclasse (escolha ${x.n})`,chips(p+'.skillpick',skOpts(x.from,new Set(Object.keys(P.sk).filter(k=>!(l.skillpick||[]).includes(k)))),x.n)+(x.expert?'<p class="cw-hint">Você também ganha aptidão nessas perícias.</p>':''))}
 case'hp':{const hd=c.hd;const L=b.levels[t.i]||{};const avg=hd/2+1;return box(`Pontos de vida (d${hd})`,`${one(`levels.${t.i}.hpMode`,[['avg',`Média (${avg})`],['roll','Rolar o dado']])}${L.hpMode==='roll'?`<div class="cw-row"><button class="sm" data-cr="rollhp" data-i="${t.i}" data-d="${hd}">${L.hp!=null?'Rolar de novo':'Rolar 1d'+hd}</button>${L.hp!=null?`<span class="pill on">Resultado: ${L.hp}</span>`:''}</div>`:''}<p class="cw-hint">Mais o modificador de Constituição (${sg(d.M.CON)}) em cada nível.</p>`)}
 }return''}

PANE.magias=d=>{const b=st.b;const O=CR.spells().o;if(!CR.raw('magias'))return'<h2>Magias</h2><div class="rgload"><span class="rgspin"></span>Carregando o módulo Magias…</div>';
 let h=`<h2>Magias</h2>`;
 if(d.spc.length)h+=`<div class="cw-sl">${d.spc.map(s=>`<div><small>${esc(s.n)}</small><b>CD ${s.dc}</b><span>Ataque ${sg(s.atk)} · ${ABN[s.ab]}</span></div>`).join('')}${d.slots.sl.length?`<div><small>Espaços de magia</small><b>${d.slots.sl.map((n,i)=>`${i+1}º: ${n}`).join(' · ')}</b></div>`:''}${d.slots.pact?`<div><small>Magia de pacto</small><b>${d.slots.pact.n} ${d.slots.pact.n===1?'espaço':'espaços'} de ${d.slots.pact.c}º círculo</b></div>`:''}</div>`;
 if(d.raceSp.length)h+=box('Magias da raça',`<ul class="cw-ul">${d.raceSp.map(x=>`<li>${spLink(x.id)} ${x.note?`<small>${esc(x.note)}</small>`:''}</li>`).join('')}</ul>`);
 if(!d.spells.length&&!d.raceSp.length)return h+'<div class="empty">Este personagem não tem escolhas de magia.</div>';
 h+=`<p class="cw-hint">Escolha na ordem dos níveis. O próximo grupo só libera quando o anterior está completo, e cada grupo só mostra magias que você pode aprender naquele nível.</p>`;
 for(const g of d.spells){const lock=!g.open;const P1=g.need===1;const lab=g.type==='cant'?(P1?'truque':'truques'):g.type==='book'?(P1?'magia para o grimório':'magias para o grimório'):g.type==='prep'?(P1?'magia preparada':'magias preparadas'):(P1?'magia':'magias');
  const lim=g.type==='cant'?'':g.exactC?` (${g.exactC}º círculo)`:` (até o ${g.maxC}º círculo)`;
  h+=`<section class="cw-lv${lock?' lock':''}${g.done?' done':''}"><header><b>${g.tl%1?'Depois do último nível':'Nível '+g.tl}</b><span>${esc(g.who)}</span>${g.done?'<span class="ntag on">Completo</span>':''}</header>`;
  if(lock){h+='<p class="cw-hint">Complete o grupo anterior para liberar este.</p></section>';continue}
  if(g.type==='needlist'){h+=`<p class="cw-hint">Escolha a lista de magias do talento no passo onde ele foi escolhido.</p></section>`;continue}
  h+=`<p>Escolha <b>${g.need}</b> ${lab}${lim}${g.school&&g.type==='known'?` de ${g.school.join(' ou ')}${g.free?' (uma delas pode ser de qualquer escola)':''}`:''}.</p>`;
  if(g.fixedList&&g.fixedList.length)h+=`<p class="cw-hint">Já vem: ${g.fixedList.map(spLink).join(', ')}</p>`;
  h+=`<div class="cw-chips">${g.picks.map(id=>`<button class="cw-chip on cw-spk" data-cr="sprm" data-g="${esc(g.key)}" data-v="${esc(id)}" title="Remover" aria-label="Remover ${esc((O[id]||{}).n||id)}"><span>${esc((O[id]||{}).n||id)}<small>${lvTxt((O[id]||{}).c)}</small></span><i aria-hidden="true">×</i></button>`).join('')||'<span class="cw-hint">Nenhuma escolhida ainda.</span>'}</div>`;
  if(!g.done)h+=spellPicker(b,g);
  h+='</section>'}
 return h};
function spLink(id){const x=CR.spells().o[id];return x?`<a href="${x.lib}" target="_blank" rel="noopener">${esc(x.n)}</a>`:esc(id)}
function spellPicker(b,g){const{o,lists}=CR.spells();const q=norm(st.q['sq:'+g.key]||'');const fc=st.q['sc:'+g.key]||'';
 let ids;if(g.list)ids=[...new Set(g.list.flatMap(l=>[...(lists[l]||[])]))];else ids=Object.keys(o);
 const taken=new Set();if(g.type!=='prep')for(const x of CR.derive(b).spells)if(x.key!==g.key&&x.type!=='prep')x.picks.forEach(i=>taken.add(i));
 ids=ids.filter(id=>!g.picks.includes(id)&&!taken.has(id)&&CR.spellOk(b,g,id)&&!o[id].ua);
 const known=new Set(Object.entries(b.sp||{}).filter(([k])=>k!==g.key&&g.src&&k.startsWith(g.src+':')&&!k.endsWith(':prep')).flatMap(([,v])=>v));if(g.type!=='prep')ids=ids.filter(id=>!known.has(id));
 const circles=[...new Set(ids.map(id=>o[id].c))].sort((a,c)=>a-c);
 let l=ids.map(id=>o[id]).filter(x=>(!q||norm(x.n+' '+x.school).includes(q))&&(fc===''||String(x.c)===fc)).sort((a,c)=>a.c-c.c||a.n.localeCompare(c.n,'pt'));const tot=l.length;l=l.slice(0,120);
 return`<div class="cw-spf"><input data-q="sq:${esc(g.key)}" value="${esc(st.q['sq:'+g.key]||'')}" placeholder="Buscar magia…" aria-label="Buscar magia">${circles.length>1?`<select data-q="sc:${esc(g.key)}" data-redraw="1" aria-label="Círculo"><option value="">Todos os círculos</option>${circles.map(c=>`<option value="${c}"${String(c)===fc?' selected':''}>${lvTxt(c)}</option>`).join('')}</select>`:''}</div>
 <div class="cw-spl">${l.map(x=>`<div class="cw-spr"><button class="sm" data-cr="spadd" data-g="${esc(g.key)}" data-v="${esc(x.id)}" aria-label="Escolher ${esc(x.n)}">+</button><a href="${x.lib}" target="_blank" rel="noopener">${esc(x.n)}</a><small>${lvTxt(x.c)} · ${esc(x.school)}</small></div>`).join('')||'<p class="cw-hint">Nenhuma magia encontrada.</p>'}${tot>120?`<p class="cw-hint">Mostrando 120 de ${tot}. Use a busca para achar outras.</p>`:''}</div>`}

PANE.equipamento=d=>{const b=st.b;const{ord}=CR.clsMap(b);const c0=ord[0];const bg=CR.bg(b.bg);const H=CR.house();let h='<h2>Equipamento</h2>';
 if(c0){const c=C[c0];const cc=(b.cc||{})[c0]||{};const avg=D.version==='2024'?(c.gold2024||0):c.gold[0]*(c.gold[1]+1)/2*c.gold[2];
  h+=box(`Classe: ${esc(gn(c.n))}`,`${one(`cc.${c0}.pack`,[['pack','Pacote de equipamento'],['gold',D.version==='2024'?`Ouro fixo: ${c.gold2024||0} PO`:`Ouro: ${c.gold[0]}d${c.gold[1]}${c.gold[2]>1?' × '+c.gold[2]:''} PO`]])}
  ${cc.pack==='pack'?`<div class="cw-eq">${c.eq.map((o,i)=>o.length>1?`<div><small>Escolha ${i+1}</small>${one(`cc.${c0}.eq.${i}`,o.map((x,j)=>[j,x[0]]))}</div>`:`<div><small>Inclui</small><p>${esc(o[0][0])}</p></div>`).join('')}</div>`:''}
  ${cc.pack==='gold'&&D.version!=='2024'?`<div class="cw-row"><button class="sm" data-cr="rollgold">Rolar ${c.gold[0]}d${c.gold[1]}</button><button class="sm" data-cr="avggold">Usar a média (${avg})</button>${cc.goldRoll!=null?`<span class="pill on">${cc.goldRoll} PO</span>`:''}</div>`:''}`)}
 if(bg)h+=box(`Antecedente: ${esc(gn(bg.n))}`,one('bc.pack',[['pack',`Pacote: ${bg.eq} e ${fmtPO(bg.gold||0)}`],['gold',`${HOUSE.bgGold} PO no lugar do pacote`]]));
 const g=d.gold;h+=box('Ouro (Regra da Casa 07)',`<dl class="cw-dl"><dt>Ouro da classe</dt><dd>${fmtPO(g.cls)}</dd><dt>Ouro do antecedente</dt><dd>${fmtPO(g.bg)}</dd><dt>Riqueza adicional do nível ${d.lvl}</dt><dd>${d.lvl>=2?`${fmtPO(HOUSE.wealth[d.lvl])} × ${HOUSE.bands[g.band].toFixed(2).replace('.',',')} (faixa ${esc(g.band)}) = ${fmtPO(g.extra)}`:'Nenhuma no nível 1'}</dd><dt>Compras</dt><dd>− ${fmtPO(g.spent)}</dd><dt>Saldo</dt><dd><b class="${g.total<0?'cw-bad':''}">${fmtPO(g.total)}</b></dd></dl>${H['07']?`<a href="${H['07'].lib}" target="_blank" rel="noopener">Ler a regra ↗</a>`:''}`);
 /* compras */
 const q=norm(st.q.buyq||'');const cat=[...CR.weapons().map(w=>({k:'w:'+w.id,n:w.n,cost:w.cost,grp:'Armas',lib:'#biblioteca/Armas'})),...CR.armors().map(a=>({k:'a:'+a.id,n:a.n,cost:a.cost,grp:'Armaduras',lib:'#biblioteca/Armaduras'})),...CR.gear().map(x=>({k:'g:'+x.id,n:x.n,cost:x.cost,grp:x.grp,lib:'#biblioteca/'+encodeURIComponent('Equipamentos de Aventura')}))].filter(x=>x.cost!=null);
 const found=q?cat.filter(x=>norm(x.n+' '+x.grp).includes(q)).slice(0,40):[];
 h+=box('Comprar itens',`<div class="cw-spf"><input data-q="buyq" value="${esc(st.q.buyq||'')}" placeholder="Buscar arma, armadura ou equipamento…" aria-label="Buscar item para comprar"></div>
  ${found.length?`<div class="cw-spl">${found.map(x=>`<div class="cw-spr"><button class="sm" data-cr="buy" data-v="${esc(x.k)}"${x.cost>g.total?' disabled':''} aria-label="Comprar ${esc(x.n)}">+</button><span>${esc(x.n)}</span><small>${esc(x.grp)} · ${fmtPO(x.cost)}</small></div>`).join('')}</div>`:q?'<p class="cw-hint">Nada encontrado.</p>':''}
  ${(b.eq.buy||[]).length?`<h4>Comprados</h4><div class="cw-spl">${b.eq.buy.map((x,i)=>`<div class="cw-spr"><button class="sm" data-cr="unbuy" data-i="${i}" aria-label="Devolver ${esc(x.n)}">−</button><span>${esc(x.n)}${x.q>1?' ×'+x.q:''}</span><small>${fmtPO(x.cost*(x.q||1))}</small></div>`).join('')}</div>`:''}`);
 /* em uso */
 const P=d.P;const arms=CR.armors();h+=box('Em uso',`<div class="fields"><label>Armadura vestida${sel('eq.armor',arms.filter(a=>a.k!=='S').map(a=>[a.id,`${a.n} (${{L:'leve',M:'média',H:'pesada'}[a.k]}, CA ${a.ac}${a.k==='L'?' + Des':a.k==='M'?' + Des máx. 2':''})${P.arm.has(a.k)?'':' · sem proficiência'}`]),'Nenhuma')}</label><label class="cb"><input type="checkbox" data-f="eq.shield" data-redraw="1"${b.eq.shield?' checked':''}> Escudo (+2 CA)${P.arm.has('S')?'':' · sem proficiência'}</label></div>
  <label>Armas que o personagem usa (aparecem como ataques)</label>${chips('eq.weapons',CR.weapons().map(w=>[w.id,w.n+(P.wpn.has(w.cat)||P.wpn.has(w.id)?'':' (sem prof.)')]),12)}
  <p class="cw-hint">CA atual: <b>${d.ac}</b> (${esc(d.acW)}).</p>`);
 h+=box('Outros itens',area('det.inv','Itens que não estão nos módulos, presentes, tesouros…'));
 return h};
const fmtPO=v=>{v=Math.round((+v||0)*100)/100;return v.toLocaleString(I18N.loc)+' PO'};
CR.fmtPO=fmtPO;

PANE.detalhes=d=>{const bg=CR.bgs().find(x=>x.key===st.b.bg);const AL=['Leal e bom','Neutro e bom','Caótico e bom','Leal e neutro','Neutro','Caótico e neutro','Leal e mau','Neutro e mau','Caótico e mau'];
 return`<h2>Detalhes</h2>${box('Aparência',`<div class="fields"><label>Idade${inp('det.age')}</label><label>Altura${inp('det.height')}</label><label>Peso${inp('det.weight')}</label><label>Olhos${inp('det.eyes')}</label><label>Cabelo${inp('det.hair')}</label><label>Pele${inp('det.skin')}</label><label class="full">Descrição${area('det.looks')}</label></div>`)}
 ${box('Personalidade',`<div class="fields"><label>Tendência${sel('det.align',AL.map(a=>[a,a]),'Escolha')}</label><label>Fé ou divindade${inp('det.faith')}</label><label class="full">Traços de personalidade${area('det.pers')}</label><label class="full">Ideais${area('det.ideal')}</label><label class="full">Vínculos${area('det.bond')}</label><label class="full">Defeitos${area('det.flaw')}</label></div>${bg?txt(bg.md,bg.lib,'Ver sugestões do antecedente (tabelas do módulo)'):''}`)}
 ${box('História',area('det.story','De onde veio, o que busca, quem deixou para trás…'))}`};

PANE.resumo=(d,pend)=>{const all=Object.entries(pend).filter(([,v])=>v.length);const vis=new Map(STEPS);
 return`<h2>Resumo</h2>${all.length?`<div class="cw-pl"><b>Antes de salvar, falta:</b>${all.map(([k,v])=>`<div><button class="sm s" data-cr="step" data-v="${k}">${esc(vis.get(k))} ›</button><ul>${v.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`:'<div class="cw-ok">Tudo certo. A ficha segue as regras dos módulos e as Regras da Casa.</div>'}
 <div class="row"><button class="p" data-cr="save"${all.length?' disabled':''}>${st.ctx.cur?'Salvar alterações':st.ctx.kind==='npc'?'Criar NPC':'Criar personagem'}</button></div>
 ${CR.sheetHtml?CR.sheetHtml({...st.b},d,{preview:1,img:st.prev?`<img src="${esc(st.prev)}" alt="">`:st.ctx.img}):''}`};

/* ---------- eventos ---------- */
function after(redraw){saveDraft();if(redraw!==false)draw()}
document.addEventListener('click',async ev=>{if(!host||!host.contains(ev.target))return;const el=ev.target.closest('[data-cr]');if(!el)return;const a=el.dataset.cr,v=el.dataset.v,p=el.dataset.p,b=st.b;
 if(a==='step'){st.step=v;st.q.pickRace=st.q.pickClass=st.q.pickBg=0;draw();scrollTo(0,0);return}
 if(a==='cancel'){if(st.ctx.cancel)st.ctx.cancel();return}
 if(a==='discard'){CR.dropDraft(st.key);const k=st.key,ctx=st.ctx;st=null;CR.mount(host,ctx);return}
 if(a==='pick'){const max=+el.dataset.max;let cur=arr(p).slice();cur=cur.includes(v)?cur.filter(x=>x!==v):[...cur,v].slice(-max);set(b,p,cur);return after()}
 if(a==='one'){const cur=get(b,p);set(b,p,String(cur)===v?undefined:(/^\d+$/.test(v)&&/eq\.\d+$/.test(p)?+v:v));return after()}
 if(a==='race'){b.race=+v;b.sub='';b.rc={};st.q.pickRace=0;return after()}
 if(a==='cls0'){const old=(b.levels[0]||{}).c;b.levels=b.levels.map((l,i)=>i===0||l.c===old||!l.c?{...l,c:v}:l);st.q.pickClass=0;return after()}
 if(a==='bg'){b.bg=v;b.bc={pack:(b.bc||{}).pack};st.q.pickBg=0;return after()}
 if(a==='repick'){st.q[{race:'pickRace',cls:'pickClass',bg:'pickBg'}[v]]=1;return draw()}
 if(a==='base'){const k=el.dataset.k;b.base[k]=Math.max(8,Math.min(18,(+b.base[k]||10)+(+v)));return after()}
 if(a==='rollhp'){const i=+el.dataset.i,dd=+el.dataset.d;b.levels[i].hp=1+Math.floor(rand()*dd);return after()}
 if(a==='rollgold'||a==='avggold'){const{ord}=CR.clsMap(b);const c=C[ord[0]];let t=0;if(a==='rollgold'){for(let i=0;i<c.gold[0];i++)t+=1+Math.floor(rand()*c.gold[1])}else t=c.gold[0]*(c.gold[1]+1)/2;b.cc[ord[0]].goldRoll=t*c.gold[2];return after()}
 if(a==='spadd'){const g=el.dataset.g;const l=(b.sp=b.sp||{})[g]=b.sp[g]||[];if(!l.includes(v))l.push(v);return after()}
 if(a==='sprm'){const g=el.dataset.g;b.sp[g]=(b.sp[g]||[]).filter(x=>x!==v);return after()}
 if(a==='buy'){const[k,id]=v.split(/:(.*)/);const x=k==='w'?CR.weapons().find(y=>y.id===id):k==='a'?CR.armors().find(y=>y.id===id):CR.gear().find(y=>y.id===id);if(!x)return;b.eq.buy=b.eq.buy||[];const ex=b.eq.buy.find(y=>y.k===v);if(ex)ex.q=(ex.q||1)+1;else b.eq.buy.push({k:v,n:x.n,cost:x.cost,q:1});if(k==='w'&&!(b.eq.weapons||[]).includes(id))b.eq.weapons=[...(b.eq.weapons||[]),id];return after()}
 if(a==='unbuy'){const i=+el.dataset.i;const x=b.eq.buy[i];if(x.q>1)x.q--;else b.eq.buy.splice(i,1);return after()}
 if(a==='imgdel'){st.imgDel=el.checked;if(el.checked){st.file=null;st.prev=''}return}
 if(a==='save'){el.disabled=true;try{b.rulesEdition=D.version||'2014';const d=CR.derive(b);await st.ctx.save({b:JSON.parse(JSON.stringify(b)),d,file:st.file,imgDel:!!st.imgDel});CR.dropDraft(st.key);st=null}catch(e){console.error(e);el.disabled=false}return}
});
function rand(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
function onField(el,final){const p=el.dataset.f;const b=st.b;let v=el.type==='checkbox'?el.checked:el.value;
 if(p==='_lvl'){const n=+v;const last=(b.levels[b.levels.length-1]||{}).c||(b.levels[0]||{}).c||'';while(b.levels.length<n)b.levels.push({c:last});b.levels.length=n;return after()}
 if(el.type==='number')v=v===''?undefined:+v;
 if(p.endsWith('.id')&&el.dataset.reset){set(b,el.dataset.reset,v?{id:v}:undefined);return after()}
 set(b,p,v===''?undefined:v);
 /* atributos: espelha escolhas compostas em objetos simples */
 syncAsi();
 if(el.dataset.redraw||final)after();else saveDraft()}
function syncAsi(){const b=st.b;const rc=b.rc||{},bc=b.bc||{};
 if(rc.flexP){const mode=rc.flexMode||'21';const f={};const ks=mode==='21'?[['A',2],['B',1]]:[['A',1],['B',1],['C',1]];for(const[k,v]of ks){const a=rc.flexP[k];if(a&&!f[a])f[a]=v}rc.flex=f}
 const bg=CR.bg(b.bg);if(bg){const mode=bc.asiMode||'21';const f={};if(mode==='21'){const A=(bc.asiP||{}).A,Bb=(bc.asiP||{}).B;if(A&&(bg.at||[]).includes(A))f[A]=2;if(Bb&&Bb!==A&&(bg.at||[]).includes(Bb))f[Bb]=1}else for(const a of bg.at||[])f[a]=1;bc.asi=f}
 for(const l of Object.values(b.lc||{}))if(l.asi&&l.asi.mode!=='feat'){const A=l.asi.pA,Bb=l.asi.pB;const f={};if(A&&Bb){if(A===Bb)f[A]=2;else{f[A]=1;f[Bb]=1}}l.asi.a=f}}
document.addEventListener('input',ev=>{if(!host||!host.contains(ev.target))return;const el=ev.target;
 if(el.dataset.q){st.q[el.dataset.q]=el.value;clearTimeout(st.qt);st.qt=setTimeout(()=>{const s=el.selectionStart;draw();const e=host.querySelector(`[data-q="${CSS.escape(el.dataset.q)}"]`);if(e){e.focus();try{e.setSelectionRange(s,s)}catch(_){}}},250);return}
 if(el.dataset.f&&!el.dataset.redraw&&el.type!=='checkbox')onField(el)});
document.addEventListener('change',ev=>{if(!host||!host.contains(ev.target))return;const el=ev.target;
 if(el.id==='cwImg'){const f=el.files[0];if(f){st.file=f;st.imgDel=false;if(st.prev)URL.revokeObjectURL(st.prev);st.prev=URL.createObjectURL(f);draw()}return}
 if(el.dataset.q&&el.tagName==='SELECT'){st.q[el.dataset.q]=el.value;draw();return}
 if(el.dataset.f&&(el.dataset.redraw||el.tagName==='SELECT'||el.type==='checkbox'||el.type==='number'))onField(el,true);
 if(el.dataset.f&&el.dataset.f.startsWith('levels.')&&el.dataset.f.endsWith('.c')){const b=st.b;for(const c of Object.keys(b.cc||{})){}draw()}});
/* a escolha da sub-raça também apaga escolhas que dependiam dela */
const _one=null;
})();
