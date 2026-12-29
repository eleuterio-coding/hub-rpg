/* Criação passo a passo (personagens e NPCs) nas regras de 2024: menu fixo de passos, só o que é pertinente
   ao personagem, e as escolhas de cada nível só liberam quando o nível anterior está completo. */
(function(){
'use strict';
const CR=window.CR,D=window.CRD;const{esc,norm,sg,pl}=CR;const{AB,SK,ALLSK,C,R,B,HOUSE,DRAGONS,TOOLS,LANGS,SPAB}=D;
const md=t=>window.RG?RG.md(t):`<p>${esc(t)}</p>`;
const STEPS=[['inicio','Início'],['classe','Classe'],['antecedente','Antecedente'],['raca','Raça'],['atributos','Atributos'],['evolucao','Evolução por nível'],['magias','Magias'],['equipamento','Equipamento'],['detalhes','Detalhes'],['resumo','Resumo']];
CR.STEPS=STEPS;
let st=null,host=null;
CR.st=()=>st;
CR.reset=()=>{st=null;host=null};
const blank=kind=>({v:CR.V,kind,levels:[{c:''}],g:'',name:'',base:{FOR:12,DES:12,CON:12,INT:12,SAB:12,CAR:12},cc:{},lc:{},rc:{},bc:{},sp:{},eq:{},det:{},npc:{}});

/* ---------- caminho de dados (lc.3.feat.id) ---------- */
const get=(o,p)=>String(p).split('.').reduce((a,k)=>a==null?undefined:a[k],o);
function set(o,p,v){const ks=String(p).split('.');let a=o;ks.slice(0,-1).forEach(k=>{if(a[k]==null||typeof a[k]!=='object')a[k]={};a=a[k]});const last=ks[ks.length-1];if(v===undefined)delete a[last];else a[last]=v}
const arr=p=>{const v=get(st.b,p);return Array.isArray(v)?v:[]};

/* ---------- montagem ---------- */
CR.mount=function(el,ctx){host=el;const key=ctx.key;
 /* ficha mexida depois que a edição foi aberta: ouro, compras e equipamento vêm do que está salvo */
 if(st&&st.key===key&&ctx.b&&(ctx.upd||0)>(st.upd||0)){st.b.eq=JSON.parse(JSON.stringify(ctx.b.eq||{}));st.upd=ctx.upd}
 if(!st||st.key!==key){let b=ctx.b?JSON.parse(JSON.stringify(ctx.b)):null;let draft=null;try{draft=JSON.parse(localStorage.getItem('rpg.cr.'+key)||'null')}catch(e){}
  if(draft&&draft.b&&draft.b.v===CR.V&&(!b||draft.at>(ctx.upd||0)))b=draft.b;
  const old=b&&b.v!==CR.V?b:null;
  st={key,ctx,upd:ctx.upd||0,b:old?null:b||blank(ctx.kind),old,step:'inicio',file:null,prev:'',q:{},restored:!!(draft&&draft.b&&draft.b===b&&ctx.b!==b)}}
 else st.ctx=ctx;
 if(st.b&&(!st.b.levels||!st.b.levels.length))st.b.levels=[{c:''}];
 /* sem isto a lista em ordem alfabética mostraria "Aposentado" num personagem novo */
 if(st.b&&st.ctx.kind!=='npc'){st.b.link=st.b.link||{};st.b.link.status=st.b.link.status||'Ativo'}
 draw()};
CR.onload=()=>{if(host&&document.body.contains(host))draw();if(CR.onSheet)CR.onSheet()};
function saveDraft(){try{localStorage.setItem('rpg.cr.'+st.key,JSON.stringify({at:Date.now(),b:st.b}))}catch(e){}}
CR.dropDraft=key=>{try{localStorage.removeItem('rpg.cr.'+key)}catch(e){}};

function visible(d){const hasSp=(d.spells||[]).length||d.raceSp.length||d.spc.length;return STEPS.filter(([k])=>k!=='magias'||hasSp)}
/* ficha antiga (regras de 2014): oferece refazer em 2024 guardando nome, detalhes e vínculos */
function oldHtml(){const o=st.old;return`<div class="cw"><div class="cw-top"><div><h1>${st.ctx.kind==='npc'?'Editar NPC':'Editar personagem'}</h1></div></div>
 ${'<div class="cw-box"><h3>Ficha nas regras antigas</h3><p>Esta ficha foi feita com as regras de 2014, que a criação não usa mais. Para continuar no passo a passo, refaça a ficha nas regras de 2024. O nome, o gênero, o retrato, os detalhes e os vínculos continuam; raça, classe, antecedente, atributos, talentos, magias e equipamento são escolhidos de novo.</p><div class="row"><button class="p" data-cr="redo">Refazer nas regras de 2024</button><button class="s" data-cr="cancel">Cancelar</button></div></div>'}</div>`.replace('{o}',esc(o.name||''))}
function draw(){if(!host)return;
 if(!st.b){host.innerHTML=oldHtml();if(window.CRhydrate)CRhydrate(host);return}
 const need=[...CR.MODS.base,...CR.MODS.gear,...CR.MODS.house];const ok=CR.need(need);CR.need(CR.MODS.spells);
 const bad=CR.failed(need);if(bad){host.innerHTML=`<div class="empty">${esc(CR.failMsg(bad))}</div>`;return}
 if(!ok){host.innerHTML='<div class="rgload"><span class="rgspin"></span>Carregando as regras de 2024…</div>';return}
 clean();syncAsi();const b=st.b;b._lvl=b.levels.length;const d=CR.derive(b);const pend=CR.pending(b);const vis=visible(d);if(!vis.some(s=>s[0]===st.step))st.step='resumo';
 const a=document.activeElement;const focus=a&&host.contains(a)&&a.dataset&&a.dataset.f?{f:a.dataset.f,s:a.selectionStart}:null;const y=scrollY;
 const i=vis.findIndex(s=>s[0]===st.step);
 const nav=vis.map(([k,n],j)=>{const p=(pend[k]||[]).length;return`<button class="cw-st${k===st.step?' on':''}${p?' pend':' ok'}" data-cr="step" data-v="${k}" aria-current="${k===st.step?'step':'false'}"><i>${p?j+1:'✓'}</i><span>${n}</span></button>`}).join('');
 const title=st.ctx.kind==='npc'?(st.ctx.cur?'Editar NPC':'Criar NPC'):(st.ctx.cur?'Editar personagem':'Criar personagem');
 const sum=`<div class="cw-sum">${st.prev||st.ctx.img?`<div class="cw-av">${st.prev?`<img src="${esc(st.prev)}" alt="">`:st.ctx.img}</div>`:''}<div><b>${esc(b.name||'Sem nome')}</b><small>${esc([d.raceN,d.clsTxt,d.bgN].filter(Boolean).join(' · ')||'Comece pelo Início')}${d.lvl&&d.clsN.length!==1?` · Nível ${d.lvl}`:''}</small></div></div>`;
 host.innerHTML=`<div class="cw"><div class="cw-top"><div><h1>${title}</h1><p>Regras de 2024: Player's Handbook e o Artífice. As Regras da Casa valem acima de tudo.</p></div>${sum}</div>
 ${st.restored?`<div class="cw-note">Continuei de onde você parou neste aparelho. <button class="sm s" data-cr="discard">Descartar e recomeçar</button></div>`:''}
 <div class="cw-grid"><nav class="cw-nav" aria-label="Passos da criação">${nav}</nav><div class="cw-main"><section class="cw-pane">${PANE[st.step](d,pend).replace('</h2>',()=>`</h2><p class="cw-why">${STEPWHY[st.step]||''}</p>`)}</section>
 ${(pend[st.step]||[]).length&&st.step!=='resumo'?`<div class="cw-pl"><b>Falta neste passo</b><ul>${pend[st.step].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
 <div class="cw-foot">${i>0?`<button data-cr="step" data-v="${vis[i-1][0]}">‹ ${vis[i-1][1]}</button>`:'<span></span>'}<button class="s" data-cr="cancel">Cancelar</button>${st.step!=='resumo'?`<button data-cr="save">Salvar${nPend(pend)?` <small class="cw-np">⚠ ${nPend(pend)} ${nPend(pend)===1?'pendência':'pendências'}</small>`:''}</button>`:''}${i<vis.length-1?`<button class="p" data-cr="step" data-v="${vis[i+1][0]}">${vis[i+1][1]} ›</button>`:''}</div></div></div></div>`;
 if(window.CRhydrate)CRhydrate(host);
 scrollTo(0,y);if(focus){const e=host.querySelector(`[data-f="${focus.f}"]`);if(e){e.focus();try{if(focus.s!=null)e.setSelectionRange(focus.s,focus.s)}catch(_){}}}}
CR.redraw=draw;

/* remove escolhas que deixaram de valer (outra classe, outro nível…) */
const KEYS={feat:['feat'],nepfeat:['nep'],boon:['boon'],lesson:['lesson'],plus:['plus'],asi:['asi'],style:['style'],order:['order'],opt:['opt'],mastery:['mastery'],expert:['expert'],langs:['langs'],meta:['meta'],invoc:['invoc'],plans:['plans'],maneuver:['maneuver'],mcskill:['mcsk'],toolpick:['tools'],skillpick:['skillpick']};
function clean(){const b=st.b;b.lc=b.lc||{};if(CR.raw('backgrounds'))CR.applyMandatory(b);const lcs=CR.levelChoices(b);
 for(const k of Object.keys(b.lc)){const t=lcs[+k];if(!t){delete b.lc[k];continue}const keep=new Set(t.L.flatMap(x=>KEYS[x.t]||[]));for(const f of Object.keys(b.lc[k]))if(!keep.has(f))delete b.lc[k][f]}
 const ro=(R[b.race]||{});if(ro.opt&&!(ro.sub||[]).some(y=>y.k===b.sub))b.sub=ro.sub[0].k;
 const rr=CR.race(b).r;if(rr&&!rr.skPick&&b.rc)delete b.rc.sk;
 const nat=CR.natLangs(b);if(b.rc&&b.rc.lang)b.rc.lang=b.rc.lang.filter(l=>!nat.includes(l)&&l!=='Druidic'&&l!=='Gith');
 for(const l of Object.values(b.lc))if(l.langs)l.langs=l.langs.filter(x=>x!=='Druidic'&&x!=='Gith');
 const{ord}=CR.clsMap(b);for(const c of Object.keys(b.cc||{}))if(!ord.includes(c))delete b.cc[c];
 if(CR.raw('spells')){const keys=new Set(CR.spellGroups(b).map(g=>g.key));for(const k of Object.keys(b.sp||{}))if(!keys.has(k))delete b.sp[k]}
 const P=CR.profs(b);for(const l of Object.values(b.lc))if(l.expert)l.expert=l.expert.filter(k=>P.sk[k])}

/* ---------- peças de interface ---------- */
/* tudo em ordem alfabética na criação (pedido do Rafael, 2026-12-28); só os atributos mantêm a ordem de sempre (FOR, DES, CON…) */
const az=(a,f)=>a.slice().sort((x,y)=>String(f(x)).localeCompare(String(f(y)),'pt',{numeric:true}));
const azOpts=opts=>opts.length&&opts.every(o=>AB.includes(o[0]))?opts:az(opts,o=>o[1]);
function chips(p,opts,max,o){o=o||{};opts=azOpts(opts);const cur=o.single?[get(st.b,p)].filter(x=>x!=null&&x!==''):arr(p);const full=!o.single&&cur.length>=max;
 return`<div class="cw-chips${o.cls?' '+o.cls:''}">${opts.map(([v,l,dis,tip])=>{const on=cur.map(String).includes(String(v));const off=!on&&(dis||full&&max>1);return`<button type="button" class="cw-chip${on?' on':''}" data-cr="${o.single?'one':'pick'}" data-p="${p}" data-v="${esc(v)}" data-max="${max||1}"${off?' disabled':''} aria-pressed="${on}"${tip?` title="${esc(tip)}"`:''}>${esc(l)}${dis&&tip&&!on?`<small>${esc(tip)}</small>`:''}</button>`}).join('')}</div>${!o.single&&max>1?`<div class="cw-cnt">${cur.length} de ${max}</div>`:''}`}
const one=(p,opts,o)=>chips(p,opts,1,{...(o||{}),single:1});
const libA=l=>l?`<a href="${l}" target="_blank" rel="noopener">Abrir na Biblioteca ↗</a>`:'';
const txt=(t,lib,label)=>t?`<details class="cw-txt"><summary>${label||'Ler o texto das regras'}</summary><div class="rgmd">${md(t)}</div>${libA(lib)}</details>`:'';
/* uma frase simples em cada escolha, para o jogador entender o porquê (pedido do Rafael, 2026-12-28) */
const WHY=[
 [/^Quem é/,'O nome, o gênero e o nível definem quem é o personagem e quanta experiência ele já tem.'],
 [/^Avatar/,'A imagem que representa o personagem na ficha e na mesa.'],
 [/^Na mesa/,'Onde o NPC aparece na campanha e o que os jogadores podem saber dele.'],
 [/^Vínculo/,'Liga o personagem à campanha e diz se ele ainda está em jogo.'],
 [/^(Tipo de anão|Linhagem|Elemento|Povo|Ancestralidade|Legado)/,'É o ramo da sua raça e muda alguns dos poderes que ela dá.'],
 [/^Tamanho/,'Seu porte no mundo, que afeta o espaço que ocupa e o que consegue carregar ou montar.'],
 [/^Perícias da raça/,'Perícia é algo em que você é treinado: nos testes dela, soma o bônus de proficiência.'],
 [/^Idiomas/,'Definem com quem o personagem consegue conversar e o que consegue ler.'],
 [/^Ferramentas? (ou instrumentos|\(|da multiclasse)|^Ferramenta$/,'Saber usar uma ferramenta deixa você somar o bônus de proficiência ao trabalhar com ela.'],
 [/^Armaduras da raça/,'Armaduras que você sabe vestir sem penalidade graças à sua raça.'],
 [/^Ancestral dracônico/,'O dragão de quem você descende define o dano do seu sopro e a sua resistência.'],
 [/^Magias da raça/,'Magias que você ganha só por ser dessa raça, sem depender da classe.'],
 [/^Talento de origem/,'Talento é uma habilidade especial; o de origem mostra o que você aprendeu antes de se aventurar.'],
 [/^Proficiências/,'É o que a sua classe sabe usar sem penalidade: armaduras, armas e ferramentas.'],
 [/^Perícias da classe|^Perícia da multiclasse/,'São as áreas em que o treino da classe faz você somar o bônus de proficiência.'],
 [/^Multiclasse$/,'Dividir os níveis entre classes dá mais variedade, em troca de avançar mais devagar em cada uma.'],
 [/\(multiclasse\)$/,'Ao entrar numa segunda classe você recebe só parte das proficiências dela.'],
 [/^Características por nível/,'São os poderes que a classe entrega a cada nível.'],
 [/^Perícias$/,'O que o personagem aprendeu a fazer com a vida que levava antes.'],
 [/^Aumento de atributos/,'Os atributos (Força, Destreza e os demais) pesam em quase toda rolagem, e aqui você melhora os que sua história treinou.'],
 [/^Subclasse/,'É a especialização da sua classe e define o seu estilo de jogo daqui em diante.'],
 [/^Talento/,'Talento é uma habilidade especial que diferencia o seu personagem dos outros da mesma classe.'],
 [/^\+1 em um atributo/,'Um ponto a mais no atributo que você quer fortalecer.'],
 [/^Melhoria de atributo/,'Suba seus atributos ou troque a melhoria por um talento.'],
 [/^(Estilo de luta)/,'O jeito de combater em que você treinou, com um bônus permanente.'],
 [/^(Ordem Divina|Ordem Primal|Divine Order|Primal Order)/,'Escolhe se o seu chamado puxa mais para o combate ou para a magia.'],
 [/^(Golpes Abençoados|Fúria Elemental|Blessed Strikes|Elemental Fury)/,'Escolhe se o reforço vai para os ataques com arma ou para os truques.'],
 [/^Maestria com armas/,'Maestria libera um efeito extra, como empurrar ou derrubar, nas armas escolhidas.'],
 [/^Especialização/,'Especialização dobra o bônus de proficiência nas perícias escolhidas: são aquelas em que você é excepcional.'],
 [/^Metamagia/,'Metamagia são truques do feiticeiro para mudar como uma magia funciona, como alcance ou duração.'],
 [/^Invocações/,'Invocações são dons do seu patrono que dão novos poderes ao bruxo.'],
 [/^Planos de itens/,'São os itens mágicos que o artífice sabe criar.'],
 [/^Manobras/,'Manobras são golpes táticos, como desarmar ou aparar, que gastam dados de superioridade.'],
 [/^Perícias \(escolha/,'Novas áreas em que você passa a somar o bônus de proficiência.'],
 [/^Pontos de vida/,'É quanto dano o personagem aguenta antes de cair.'],
 [/^Classe:/,'O kit inicial da classe: pegue os itens prontos ou o ouro para comprar.'],
 [/^Antecedente:/,'O que você traz da vida anterior: os itens ou o valor em ouro.'],
 [/^Ouro/,'O dinheiro que sobra para o personagem começar o jogo.'],
 [/^Comprar itens/,'Gaste o ouro no que falta para a aventura.'],
 [/^Em uso/,'O que está vestido e empunhado define sua Classe de Armadura e seus ataques.'],
 [/^Outros itens/,'Um espaço livre para o que não está nas regras.'],
 [/^Aparência/,'Ajuda a mesa a imaginar o personagem; não muda nenhuma regra.'],
 [/^Personalidade/,'Serve de guia para interpretar as decisões do personagem.'],
 [/^História/,'Dá ao mestre ganchos para envolver o personagem na aventura.']];
const STEPWHY={inicio:'Comece pelo básico: quem é o personagem.',classe:'A classe é o que o personagem faz numa aventura: lutar, conjurar, se esgueirar.',antecedente:'O antecedente é a vida que o personagem levava antes de se aventurar.',raca:'A raça é o povo do personagem e traz traços naturais dele.',atributos:'Os seis atributos medem o corpo e a mente e entram em quase toda rolagem.',evolucao:'Aqui você faz as escolhas que aparecem a cada nível ganho.',magias:'Escolha as magias que o personagem sabe ou deixa preparadas.',equipamento:'Aqui você define o que o personagem carrega e usa.',detalhes:'Nada aqui muda as regras, mas dá vida ao personagem.',resumo:'Confira a ficha antes de salvar.'};
const why=h=>{const t=String(h).replace(/<[^>]*>/g,'').trim();const w=WHY.find(x=>x[0].test(t));return w?`<p class="cw-why">${w[1]}</p>`:''};
const box=(h,body,cls)=>`<div class="cw-box${cls?' '+cls:''}">${h?`<h3>${h}</h3>${why(h)}`:''}${body}</div>`;
const sel=(p,opts,ph)=>{opts=azOpts(opts);const v=get(st.b,p)??'';return`<select data-f="${p}" data-redraw="1">${ph!=null?`<option value="">${esc(ph)}</option>`:''}${opts.map(([k,l,dis])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}${dis?' disabled':''}>${esc(l)}</option>`).join('')}</select>`};
const inp=(p,ph,type)=>`<input data-f="${p}" value="${esc(get(st.b,p)??'')}"${ph?` placeholder="${esc(ph)}"`:''}${type?` type="${type}"`:''}${type==='number'?' data-redraw="1"':''}>`;
const area=(p,ph)=>`<textarea data-f="${p}"${ph?` placeholder="${esc(ph)}"`:''}>${esc(get(st.b,p)??'')}</textarea>`;
const g=()=>st.b.g||'m';
const nm=x=>CR.nm(x,g());
const skOpts=(list,have)=>list.map(k=>[k,CR.skN(k),!!(have&&have.has(k)),have&&have.has(k)?'já tem':'']);
/* de onde vem cada perícia que o personagem já tem fora desta escolha */
function skOwned(path){const c=JSON.parse(JSON.stringify(st.b));set(c,path,[]);return CR.profs(c).src}
function skSuggest(list,own,picked,n){const b=st.b;const{ord}=CR.clsMap(b);const c=C[ord[0]];const bg=CR.bg(b.bg);const d=CR.derive(b);
 const score=k=>d.M[SK[k][1]]*2+(c&&c.prim===SK[k][1]?2:0)+(bg&&(bg.at||[]).includes(SK[k][1])?1:0)+(k==='perc'?.5:0);
 return list.filter(k=>!own[k]&&!picked.includes(k)).sort((a,z)=>score(z)-score(a)||CR.skN(a).localeCompare(CR.skN(z),'pt')).slice(0,Math.max(2,n))}
/* caixa de escolha de perícias: marca as que já vieram de outro passo e sugere outras */
function skChips(path,list,n){const own=skOwned(path);const picked=get(st.b,path)||[];const has=list.filter(k=>own[k]);
 const rep=picked.filter(k=>own[k]&&!(CR.bgOverlap(st.b).includes(k)&&((st.b.bc||{}).rep||[]).length>=CR.bgOverlap(st.b).length));
 const opts=list.map(k=>[k,CR.skN(k),!!own[k],own[k]?`já tem (${own[k]})`:'']);
 const left=n-picked.filter(k=>!own[k]).length;const mv=left>0?((st.b.moved||{})[path]||[]).filter(k=>own[k]):[];const sug=has.length&&left>0?skSuggest(list,own,picked,left):[];
 return(rep.length?`<p class="cw-hint cw-bad">${esc(rep.map(CR.skN).join(', '))} ${rep.length===1?'está repetida':'estão repetidas'} (${esc([...new Set(rep.map(k=>own[k]))].join(', '))}). Desmarque e escolha outra.</p>`:'')
  +(mv.length?`<p class="cw-hint cw-bad">${esc(mv.map(k=>`${CR.skN(k)} (${own[k]})`).join(', '))} ${mv.length===1?'saiu':'saíram'} desta escolha porque já ${mv.length===1?'vem':'vêm'} de uma fonte obrigatória. Escolha ${left} no lugar.</p>`:'')
  +(sug.length?`<p class="cw-hint">Já vem de outro passo: ${esc(has.map(k=>`${CR.skN(k)} (${own[k]})`).join(', '))}. Sugestão: <b>${esc(sug.map(CR.skN).join(', '))}</b>, que combinam com a classe e os atributos.</p>`:'')
  +chips(path,opts,n)}
const abOpts=(list,a,max)=>(list||AB).map(k=>[k,CR.abN(k)+(a?` (${a[k]})`:''),!!(a&&a[k]>=(max||20)),a&&a[k]>=(max||20)?'já no máximo':'']);
const toolOpts=(grp,have)=>String(grp).split('|').flatMap(x=>TOOLS[x]||[]).map(([en])=>[en,CR.toolN(en),!!(have&&have.includes(en)),have&&have.includes(en)?'já tem':'']);
const langOpts=have=>LANGS.filter(([en])=>en!=='Common'&&en!=='Druidic'&&en!=='Gith'/* Gith: só quem é gith */).map(([en])=>[en,CR.langN(en),!!(have&&have.includes(en)),have&&have.includes(en)?'já fala':'']);
const lvTxt=n=>n===0?'Truque':n+'º círculo';
const mt=n=>String(n).replace('.',',')+' m';
const srcTxt=s=>/Eberron/.test(s||'')?'Eberron':"Player's Handbook";

/* ---------- passos ---------- */
const PANE={};
PANE.inicio=d=>{const b=st.b,npc=st.ctx.kind==='npc';const x=st.ctx;
 const ex=b.g?`<p class="cw-hint">Nos termos em português, a ficha fica assim: <b>${esc([CR.gname(R.elf.n,b.g),CR.gname(C.fighter.n,b.g),CR.gname(B.acolyte[0],b.g)].join(' · '))}</b>${b.g==='n'?'. Para Outro, uso a linguagem neutra com terminação em “e” (sistema Elu), como Elfe, Acólite e Guerreire.':'.'}</p>`:'';
 return`<h2>Início</h2><div class="cw-two">${box('Quem é',`<label>Nome${inp('name','Ex.: Lyra Vensari')}</label>
 <label>Gênero</label>${one('g',[['f','Mulher'],['m','Homem'],['n','Outro']])}${ex}
 <label>Nível do ${npc?'NPC':'personagem'}${sel('_lvl',[...Array(20)].map((_,i)=>[i+1,'Nível '+(i+1)]))}</label><p class="cw-hint">Você escolhe classe, talentos, pontos de vida e magias nível por nível, na ordem.</p>`)}
 ${box('Avatar',`<div class="cw-avbig">${st.prev?`<img src="${esc(st.prev)}" alt="">`:x.img||'<span>Sem imagem</span>'}</div><label>Enviar imagem<input type="file" accept="image/*" id="cwImg"></label>${st.prev||x.img?`<label class="cb"><input type="checkbox" data-cr="imgdel"${st.imgDel?' checked':''}> Remover imagem</label>`:''}<p class="cw-hint">A imagem é reduzida e comprimida antes de enviar.</p>`)}</div>
 ${npc?box('Na mesa',`<div class="fields"><label>Papel${sel('npc.role',(x.roles||[]).map(r=>[r,r]),'Neutro')}</label><label>Facção${inp('npc.faction')}</label><label>Campanha${sel('npc.campaign',(x.camps||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Aventura${sel('npc.adventure',(x.advs||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label>
  <label class="full">O que os jogadores sabem${area('npc.summary')}</label><label class="full">Segredos do mestre (nunca liberados)${area('npc.secret')}</label><label class="full">Quem pode ver${sel('npc.reveal',[['none','Só o mestre'],['all','Participantes'],...(x.revealSome?[['some','Jogadores escolhidos (como está hoje)']]:[])])}</label></div>`)
 :box('Vínculo',`<div class="fields">${x.gm?`<label>Jogador${sel('link.owner',(x.players||[]).map(c=>[c.id,c.name]),'Nenhum (fica com o mestre)')}</label><label>Campanha${sel('link.campaign',(x.camps||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Aventura${sel('link.adventure',(x.advs||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label><label>Sessão${sel('link.session',(x.sess||[]).map(c=>[c.id,c.name]),'Nenhuma')}</label>`:'<p class="cw-hint full">Campanha, aventura e sessão são definidas pelo mestre.</p>'}<label>Status${sel('link.status',['Ativo','Aposentado','Desaparecido','Morto'].map(s=>[s,s]))}</label></div>`)}`};

PANE.raca=d=>{const b=st.b;const rs=CR.species();const r=CR.race(b).r;
 if(!r||st.q.pickRace){
  return`<h2>Raça</h2><p class="cw-hint">Em 2024 a raça não dá aumento de atributo: os bônus vêm do antecedente.</p><div class="cw-cards">${az(rs,x=>nm(R[x.id])).map(x=>{const rr=R[x.id];return`<button class="cw-card${b.race===x.id?' on':''}" data-cr="race" data-v="${esc(x.id)}"><b>${esc(nm(rr))}</b><small>${esc([{M:'Médio',P:'Pequeno',MP:'Médio ou Pequeno'}[rr.sz],mt(rr.sp),rr.dv?'visão no escuro '+mt(rr.dv):''].filter(Boolean).join(' · '))}</small></button>`}).join('')}</div>`}
 const x=CR.speciesOf(b);const s=(r.sub||[]).find(y=>y.k===b.sub);const rc=b.rc||{};
 let h=`<h2>Raça</h2><div class="cw-pick"><div><b>${esc(d.raceN||nm(r))}</b><small>${esc([d.size,mt((s&&s.sp)||r.sp)+' de deslocamento',r.fly?'voo '+mt(r.fly):'',r.swim?'natação '+mt(r.swim):'',r.climb?'escalada '+mt(r.climb):'',d.dv?`visão no escuro ${mt(d.dv)}`:''].filter(Boolean).join(' · '))}</small></div><button class="sm" data-cr="repick" data-v="race">Trocar raça</button></div>${txt(x&&x.md,x&&x.lib)}`;
 if(r.sub)h+=box(esc(r.subN),one('sub',r.sub.map(y=>[y.k,r.subName===0&&!CR.EN()?y.en:nm(y)])));
 if(r.sz==='MP')h+=box('Tamanho',one('rc.size',[['M','Médio'],['P','Pequeno']]));
 if(r.arm)h+=box('Armaduras da raça',`<p>${esc(armTxt(r.arm))}</p>`);
 if(r.sk)h+=box('Perícias da raça',`<p>${r.sk.map(k=>`<span class="pill">${esc(CR.skN(k))}</span>`).join(' ')}</p>`);
 if(r.skPick)h+=box(`Perícias da raça (escolha ${r.skPick[0]})`,skChips('rc.sk',r.skPick[1],r.skPick[0]));
 if(r.langPick)h+=box(`Idiomas: ${['Common',...CR.natLangs(b)].map(CR.langN).join(', ')} (automáticos) e mais ${r.langPick}`,chips('rc.lang',langOpts(CR.natLangs(b)),r.langPick));
 if(r.toolPick)h+=box('Ferramenta',chips('rc.tools',toolOpts(r.toolPick[1]),r.toolPick[0]));
 if(r.dragon)h+=box('Ancestral dracônico',sel('rc.dragon',DRAGONS.map(([en,pt,de,dp],i)=>[i,CR.EN()?`${en} (${de})`:`${pt} (dano de ${dp})`]),'Escolha'));
 const sps=[...(r.spells||[]),...((s&&s.spells)||[])];if(sps.length){const O=CR.raw('spells')?CR.spells().o:{};h+=box('Magias da raça',`<ul class="cw-ul">${sps.map(([l,id])=>`<li><b>${esc((O[id]||{}).n||id)}</b> ${l>1?`<span class="ntag">a partir do nível ${l}</span>`:''}${d.lvl<l?' <small>(ainda não liberada no seu nível)</small>':''}</li>`).join('')}</ul>${r.spAbPick?`<label>Atributo de conjuração${sel('rc.spAb',SPAB.map(k=>[k,CR.abN(k)]),'Escolha')}</label>`:''}`)}
 if(r.feat)h+=box('Talento de origem da raça',featPick('rc.feat',0,{origin:1}));
 return h};

function armTxt(a){a=String([...(a||'')].join(''));if(!a)return'Nenhuma';const m={L:'leves',M:'médias',H:'pesadas'};const l=[...a].filter(x=>m[x]).map(x=>m[x]);return(l.length?'Armaduras '+l.join(', '):'')+(a.includes('S')?(l.length?' e escudos':'Escudos'):'')}
const WG={simples:'Armas simples',marciais:'Armas marciais','marciais-leves':'Armas marciais com a propriedade Leve','marciais-fin':'Armas marciais com Acuidade ou Leve'};
function wpnTxt(w){return(w||[]).map(x=>WG[x]||x).join(', ')||'Nenhuma'}
CR.armTxt=armTxt;CR.wpnTxt=wpnTxt;
PANE.classe=d=>{const b=st.b;const cl=CR.classes();const{m,ord}=CR.clsMap(b);const c0=ord[0];
 if(!c0||st.q.pickClass)return`<h2>Classe</h2><p class="cw-hint">Escolha a classe principal (a do 1º nível). Multiclasse vem logo depois.</p><div class="cw-cards">${az(Object.keys(C).filter(k=>cl[k]),k=>nm(C[k])).map(k=>{const c=C[k];return`<button class="cw-card${c0===k?' on':''}" data-cr="cls0" data-v="${k}"><b>${esc(nm(c))}</b><small>d${c.hd} · ${CR.abN(c.prim)}</small></button>`}).join('')}</div>`;
 const c=C[c0];const x=cl[c0]||{};const cc=(b.cc||{})[c0]||{};
 let h=`<h2>Classe</h2><div class="cw-pick"><div><b>${esc(nm(c))}</b><small>Dado de vida d${c.hd} · Salvaguardas: ${c.sv.map(CR.abN).join(' e ')}</small></div><button class="sm" data-cr="repick" data-v="cls">Trocar classe</button></div>${txt(x.md,x.lib)}`;
 h+=box('Proficiências',`<dl class="cw-dl"><dt>Armaduras</dt><dd>${esc(armTxt(c.arm))}</dd><dt>Armas</dt><dd>${esc(wpnTxt(c.wpn))}</dd><dt>Ferramentas</dt><dd>${esc((c.tools||[]).map(CR.toolN).join(', ')||'Nenhuma')}</dd></dl>`);
 h+=box(`Perícias da classe (escolha ${c.sk[0]})`,skChips(`cc.${c0}.sk`,c.sk[1],c.sk[0]));
 if(c.toolPick)h+=box('Ferramentas ou instrumentos',chips(`cc.${c0}.tools`,toolOpts(c.toolPick[1],c.tools),c.toolPick[0]));
 const lv=b.levels.length;
 h+=box('Multiclasse',lv<2?'<p class="cw-hint">Com nível 2 ou mais você pode dividir os níveis entre classes. Ajuste o nível no passo Início.</p>':`<p class="cw-hint">Escolha a classe de cada nível, na ordem em que ele foi ganho. Para entrar numa nova classe é preciso ter 13 no atributo principal dela e no da classe atual naquele momento.</p>
  <div class="cw-lvls">${b.levels.map((l,i)=>`<label><span>Nível ${i+1}</span>${i===0?`<b>${esc(nm(c))}</b>`:sel(`levels.${i}.c`,Object.keys(C).filter(k=>cl[k]).map(k=>[k,nm(C[k])]))}</label>`).join('')}</div>`);
 if(ord.length>1)for(const k of ord.slice(1)){const mc=C[k].mc;h+=box(`${esc(nm(C[k]))} (multiclasse)`,`<dl class="cw-dl"><dt>Ganha</dt><dd>${esc([mc.arm?armTxt(mc.arm):'',(mc.wpn||[]).length?wpnTxt(mc.wpn):'',(mc.tools||[]).map(CR.toolN).join(', ')].filter(Boolean).join('; ')||'Nenhuma proficiência')}</dd></dl>${mc.skill||mc.toolPick?'<p class="cw-hint">As escolhas da multiclasse ficam no passo Evolução, no nível em que entra na classe.</p>':''}`)}
 h+=box('Características por nível',featList(b));
 return h};
/* características de classe e subclasse até o nível, com o texto das regras */
const HOUSEF=/^(Ability Score Improvement|Epic Boon)$/;
function featList(b){const cl=CR.classes();const rows=[];
 for(const t of CR.timeline(b)){if(!t.c)continue;const c=C[t.c];const x=cl[t.c]||{};const secs=(x.secs||[]).filter(s=>s.lv===t.k);
  const list=secs.length?secs.map(s=>[s.n,s.md]):c.f.filter(f=>f[0]===t.k).map(f=>[f[1],'']);
  for(const[n,t2]of list){if(HOUSEF.test(n)||/Subclass Feature$/.test(n))continue;rows.push([t.tl,CR.nm(c,b.g)+' Lv. '+t.k,/ Subclass$/.test(n)?'Subclasse':CR.featureN(n),t2,x.lib])}
  const sub=CR.subOf(b,t.c);if(sub){const sx=CR.subclasses(t.c).find(y=>y.id===sub);if(sx)for(const f of sx.secs.filter(f=>f.lv===t.k))rows.push([t.tl,sx.name,CR.featureN(f.n),f.md,sx.lib])}}
 return rows.length?`<div class="cw-feats">${rows.map(([tl,w,n,t,l])=>`<details><summary><span class="ntag">Nível ${tl}</span> <b>${esc(n)}</b> <small>${esc(w)}</small></summary>${t?`<div class="rgmd">${md(t)}</div>`:''}${libA(l)}</details>`).join('')}</div><p class="cw-hint">As melhorias de atributo e a dádiva épica das classes se somam aos talentos das Regras da Casa.</p>`:'<p class="cw-hint">Escolha a classe primeiro.</p>'}
CR.featList=featList;

PANE.antecedente=d=>{const b=st.b;const bgs=CR.bgs();const bg=CR.bg(b.bg);
 if(!bg||st.q.pickBg){const q=norm(st.q.bgq||'');const l=bgs.filter(x=>!q||norm(CR.gname(x.n,g())+' '+x.name).includes(q));const grp=new Map();for(const x of l){const k=srcTxt(x.src);if(!grp.has(k))grp.set(k,[]);grp.get(k).push(x)}
  return`<h2>Antecedente</h2><div class="ntool"><label class="srch"><input data-q="bgq" value="${esc(st.q.bgq||'')}" placeholder="Buscar antecedente…" aria-label="Buscar antecedente"></label></div>${az([...grp],e=>e[0]).map(([k,l2])=>`<h3 class="cw-gh">${esc(k)}</h3><div class="cw-cards">${az(l2,y=>CR.bgName(y.id,g())).map(y=>`<button class="cw-card${b.bg===y.id?' on':''}" data-cr="bg" data-v="${esc(y.id)}"><b>${esc(CR.bgName(y.id,g()))}</b><small>${esc(az(y.sk.map(CR.skN),n=>n).join(', '))}</small><small class="cw-mod">${esc(y.at.map(CR.abN).join(', '))}</small></button>`).join('')}</div>`).join('')||'<p class="cw-hint">Nada encontrado.</p>'}`}
 const bc=b.bc||{};const H=CR.house();const rep=CR.bgOverlap(b);
 let h=`<h2>Antecedente</h2><div class="cw-pick"><div><b>${esc(d.bgN)}</b><small>Faixa econômica: ${esc(bg.band)}</small></div><button class="sm" data-cr="repick" data-v="bg">Trocar antecedente</button></div>${txt(bg.md,bg.lib)}`;
 const mv=[...new Set(Object.values(b.moved||{}).flat())].filter(k=>bg.sk.includes(k));
 h+=box('Perícias',`${mv.length?`<p class="cw-hint">${esc(mv.map(CR.skN).join(' e '))} agora ${mv.length===1?'vem':'vêm'} do antecedente e ${mv.length===1?'saiu':'saíram'} da escolha anterior. Volte lá e escolha no lugar.</p>`:''}<p>${az(bg.sk,CR.skN).map(k=>`<span class="pill${rep.includes(k)?' cw-dup':''}">${esc(CR.skN(k))}</span>`).join(' ')}</p>
  ${rep.length?`<p class="cw-hint">Você já tem ${rep.map(CR.skN).join(' e ')} por outra escolha. Escolha ${rep.length===1?'outra perícia':'outras perícias'} no lugar. Sugestão: <b>${skSuggest(ALLSK,CR.profs({...b,bc:{...bc,rep:[]}}).src,bc.rep||[],rep.length).map(CR.skN).join(', ')}</b>.</p>${chips('bc.rep',skOpts(ALLSK,new Set(Object.keys(CR.profs({...b,bc:{...bc,rep:[]}}).sk))),rep.length)}`:''}`);
 h+=box('Ferramenta',bg.tool?`<p>${esc(CR.toolN(bg.tool))}</p>`:bg.toolPick?chips('bc.tools',toolOpts(bg.toolPick[1]),bg.toolPick[0]):'<p>Nenhuma</p>');
 const at=bg.at;const mode=bc.asiMode||'21';
 h+=box('Aumento de atributos (Regra da Casa 03)',`<p class="cw-hint">Em +2 e +1, quaisquer dois atributos; em +1, +1 e +1, os três deste antecedente: <b>${at.map(CR.abN).join(', ')}</b>. Nenhum atributo passa de 20 por esta escolha. ${H['03']?`<a href="${H['03'].lib}" target="_blank" rel="noopener">Ler a regra ↗</a>`:''}</p>
  ${one('bc.asiMode',[['21','+2 em um e +1 em outro'],['111','+1 em cada um dos três']])}
  ${mode==='21'?`<div class="cw-row"><label>+2${sel('bc.asiP.A',AB.map(a=>[a,CR.abN(a),(bc.asiP||{}).B===a]),'Escolha')}</label><label>+1${sel('bc.asiP.B',AB.map(a=>[a,CR.abN(a),(bc.asiP||{}).A===a]),'Escolha')}</label></div>`:`<p>${at.map(a=>`<span class="pill">${esc(CR.abN(a))} +1</span>`).join(' ')}</p>`}`);
 const sug=bg.feat?CR.featName(bg.feat.id)+(bg.feat.list?` (${CR.listN(bg.feat.list)})`:''):'';
 h+=box('Talento de origem (Regra da Casa 03)',`<p class="cw-hint">Qualquer talento de origem, desde que faça sentido com a história do personagem.${sug?` O antecedente sugere <b>${esc(sug)}</b>.`:''}</p>${featPick('bc.feat',0,{origin:1})}`);
 return h};

/* seletor de talento: path do objeto {id, a, aa, sk, ex, obs, tools, list, spAb} */
const CATN={Origin:'Origem',General:'Gerais','Fighting Style':'Estilos de luta','Epic Boon':'Dádivas épicas',Dragonmark:'Marcas do dragão',Racial:'Raciais'};
function featPick(p,i,o){const b=st.b;const fs=CR.feats();const cur=get(b,p)||{};
 let ids=Object.keys(fs);if(o.origin)ids=ids.filter(id=>['Origin','Dragonmark'].includes(fs[id].cat));else ids=ids.filter(id=>fs[id].cat!=='Fighting Style'||!o.noStyle);
 const opts=ids.map(id=>{const bad=CR.featBlock(b,id,i,p);return[id,fs[id].name,!!bad&&id!==cur.id,bad,fs[id].cat]}).sort((a,c)=>a[1].localeCompare(c[1],'pt'));
 const cats=az([...new Set(opts.map(x=>x[4]))],k=>CR.EN()?k:CATN[k]||k);
 let h=`<select data-f="${p}.id" data-redraw="1" data-reset="${p}"><option value="">Escolha um talento…</option>${cats.map(k=>`<optgroup label="${esc(CR.EN()?k:CATN[k]||k)}">${opts.filter(x=>x[4]===k).map(([id,n,dis,why])=>`<option value="${esc(id)}"${id===cur.id?' selected':''}${dis?' disabled':''}>${esc(n)}${dis?' · '+esc(why):''}</option>`).join('')}</optgroup>`).join('')}</select>`;
 const f=fs[cur.id];if(f)h+=featSub(p,f,cur,i);
 return h}
function featSub(p,f,cur,i){const b=st.b;let h='';if(f.pre)h+=`<p class="cw-hint">Pré-requisito: ${esc(f.pre)}</p>`;h+=txt(f.md,f.lib);
 const ab=CR.abAt(b,i);const P=CR.profs(b);
 if(f.asi2)h+=`<label>Aumento de atributo: +2 em um ou +1 em dois</label><div class="cw-row">${['A','B'].map(k=>`<label>${k==='A'?'Primeiro atributo':'Segundo (deixe igual para +2)'}${sel(`${p}.p${k}`,AB.map(z=>[z,CR.abN(z)+` (${ab[z]})`]),'Escolha')}</label>`).join('')}</div>`;
 else if(f.asi&&f.asi.length>1)h+=`<label>Atributo +1${f.save?' (e proficiência na salvaguarda dele)':''}</label>${one(p+'.a',abOpts(f.save?f.asi.filter(k=>!P.sv.has(k)||cur.a===k):f.asi,ab,CR.abCap(i+1,f.asiMax)))}`;
 else if(f.asi&&f.asi.length===1)h+=`<p class="cw-hint">+1 em ${esc(CR.abN(f.asi[0]))}.</p>`;
 if(f.skPick)h+=`<label>Perícias do talento</label>${skChips(p+'.sk',ALLSK,f.skPick)}`;
 if(f.expert)h+=`<label>Especialização em uma perícia</label>${one(p+'.ex',Object.keys(P.sk).map(k=>[k,CR.skN(k)]))}`;
 if(f.expertOpt)h+=`<label>Perícia (se já tiver, vira especialização)</label>${one(p+'.obs',f.expertOpt.map(k=>[k,CR.skN(k)+(skOwned(p+'.obs')[k]?' (já tem: vira especialização)':'')]))}`;
 if(f.tools)h+=`<label>Ferramentas do talento</label>${chips(p+'.tools',toolOpts(f.tools[1],P.tools.filter(t=>!(cur.tools||[]).includes(t))),f.tools[0])}`;
 if(f.spells&&f.spells.lists)h+=`<label>Lista de magias${sel(p+'.list',f.spells.lists.map(l=>[l,CR.listN(l)]),'Escolha')}</label>`;
 if(f.spAbPick)h+=`<label>Atributo de conjuração${sel(p+'.spAb',f.spAbPick.map(k=>[k,CR.abN(k)]),'Escolha')}</label>`;
 if(f.spells)h+='<p class="cw-hint">As magias do talento ficam no passo Magias.</p>';
 return h}

PANE.atributos=d=>{const b=st.b;const{bud,sum}=CR.budget(b.base);const H=CR.house();const err=CR.baseCheck(b.base);
 const base={...b,levels:[]};const a0=CR.abAt({...base,bc:{},rc:{}},0);const aB=CR.abAt({...base,rc:{},bc:{...(b.bc||{}),feat:undefined}},0);
 return`<h2>Atributos</h2><div class="cw-house"><b>Regra da Casa 06.</b> A referência de cada atributo é 10 e a soma dos seis valores-base é ${HOUSE.base.cases[0][2]}. Nenhum valor-base passa de 18 nem fica abaixo de 10, com estas exceções: um atributo em 9 (soma 73), dois em 9 (soma 74) ou um em 8 (soma 74); não dá para combinar 8 com 9. Os bônus do antecedente, dos talentos e dos níveis vêm depois. ${H['06']?`<a href="${H['06'].lib}" target="_blank" rel="noopener">Ler a regra ↗</a>`:''}</div>
 <div class="cw-bud ${err?'bad':'ok'}">Soma dos valores-base: <b>${sum}</b> de <b>${bud??'—'}</b>${err?` · ${esc(err)}`:' · Tudo certo'}</div>
 <div class="cw-abt"><div class="cw-abh"><span>Atributo</span><span>Base</span><span>Antecedente</span><span>Talentos e níveis</span><span>Total</span><span>Mod.</span></div>
 ${AB.map(k=>{const v=+((b.base||{})[k])||10;const bg=aB[k]-a0[k],lv=d.ab[k]-aB[k];return`<div class="cw-abr"><b>${esc(CR.abN(k))}</b><span class="cw-step"><button class="sm" data-cr="base" data-k="${k}" data-v="-1" aria-label="Diminuir ${esc(CR.abN(k))}"${v<=8?' disabled':''}>−</button><input type="number" min="8" max="18" data-f="base.${k}" data-redraw="1" value="${v}" aria-label="Base de ${esc(CR.abN(k))}"><button class="sm" data-cr="base" data-k="${k}" data-v="1" aria-label="Aumentar ${esc(CR.abN(k))}"${v>=18?' disabled':''}>+</button></span><span>${bg?sg(bg):'—'}</span><span>${lv?sg(lv):'—'}</span><b class="cw-tot">${d.ab[k]}</b><span class="cw-mod2">${sg(d.M[k])}</span></div>`}).join('')}</div>
 <p class="cw-hint">Os bônus de talentos e níveis entram no passo Evolução. Até o nível 4, nenhum atributo passa de 20; do nível 5 em diante pode passar, até 30 (Regra da Casa 10).</p>`};

PANE.evolucao=d=>{const b=st.b;const lcs=CR.levelChoices(b);if(!lcs.some(t=>t.c))return'<h2>Evolução por nível</h2><div class="empty">Escolha a classe primeiro.</div>';
 const cl=CR.classes();let open=true;let h=`<h2>Evolução por nível</h2><p class="cw-hint">Cada nível libera quando o anterior está completo. Você recebe os talentos da classe (níveis de classe 4, 8, 12, 16 e 19) e, somada a eles, a progressão universal das Regras da Casa: talento nos níveis totais ${HOUSE.featLv.join(', ')} e +1 em um atributo nos níveis ${HOUSE.plusLv.join(', ')}.</p><p class="cw-hint">Talento de NEP: um talento a mais nos níveis totais ${HOUSE.nepLv.join(', ')}, qualquer um cujos pré-requisitos você atenda.</p>`;
 {const dados=d.hpRows.reduce((q,y)=>q+Math.max(1,y.v+y.con),0);const r1=d.hpRows[0];
  h+=box('Pontos de vida',`<p>Máximo atual: <b>${d.hp}</b> = ${dados} de dados de vida e Constituição${d.hpExtra.map(esc).map(x=>' '+x).join('')}.</p>${r1?`<p class="cw-hint">Nível 1: o máximo do dado (${r1.v}) ${sg(r1.con)} de Constituição${r1.bon.map(([n,v])=>` +${v} de ${esc(n)}`).join('')}.</p>`:''}`)}
 for(const t of lcs){if(!t.c)continue;const c=C[t.c];const l=(b.lc||{})[t.i]||{};const miss=t.L.map(x=>CR.choiceMissing(b,t,x,l)).filter(Boolean);
  const secs=((cl[t.c]||{}).secs||[]).filter(s=>s.lv===t.k).map(s=>s.n);const feats=(secs.length?secs:c.f.filter(f=>f[0]===t.k).map(f=>f[1])).filter(n=>!HOUSEF.test(n)&&!/Subclass Feature$/.test(n)).map(n=>/ Subclass$/.test(n)?'Subclasse':CR.featureN(n));
  const sub=CR.subOf(b,t.c);const sx=sub&&CR.subclasses(t.c).find(y=>y.id===sub);if(sx)for(const f of sx.secs.filter(f=>f.lv===t.k))feats.push(CR.featureN(f.n));
  if(t.i>0&&t.k===1&&CR.mcBlock(b,t))miss.push('mc');
  h+=`<section class="cw-lv${open?'':' lock'}${miss.length?'':' done'}"><header><b>Nível ${t.tl}</b><span>${esc(nm(c))} Lv. ${t.k}</span>${miss.length?'':'<span class="ntag on">Completo</span>'}</header>${feats.length?`<p class="cw-gain">Ganha: ${feats.map(esc).join(', ')}</p>`:''}`;
  if(!open){h+=`<p class="cw-hint">Complete o nível ${t.tl-1} para liberar este.</p></section>`;continue}
  if(t.i>0&&t.k===1){const w=CR.mcBlock(b,t);if(w)h+=`<p class="cw-bad">${esc(w)}</p>`}
  for(const x of t.L)h+=choiceHtml(b,t,x,l,d);
  h+='</section>';if(miss.length)open=false}
 return h};
function choiceHtml(b,t,x,l,d){const p=`lc.${t.i}`;const c=C[t.c];const ab=CR.abAt(b,t.i);const an=CR.annex();const all=k=>Object.entries(b.lc||{}).filter(([j])=>+j!==t.i).flatMap(([,v])=>v[k]||[]);const P=CR.profs(b);
 const list=(k,items,n,label,extra)=>{const chosen=(l[k]||[]).map(id=>items.find(v=>v.id===id)).filter(Boolean);return box(label,chips(`${p}.${k}`,items.map(v=>extra?extra(v):[v.id,v.n,all(k).includes(v.id)&&!v.repeat,'já escolhida']),n)+chosen.map(v=>txt(v.md,v.lib,'Ler: '+v.n)).join(''))};
 switch(x.t){
 case'sub':{const l2=CR.subclasses(t.c);const cur=CR.subOf(b,t.c);const sx=l2.find(y=>y.id===cur);return box('Subclasse',`${sel(`cc.${t.c}.sub`,l2.map(y=>[y.id,y.name]),'Escolha…')}${sx?txt(sx.md,sx.lib):''}`)}
 case'feat':return box('Talento (progressão universal)',featPick(p+'.feat',t.i,{}));
  case'lesson':return box('Talento de origem (invocação)',featPick(p+'.lesson',t.i,{origin:1}));
  case'boon':return box('Dádiva Épica ou talento (classe)',featPick(p+'.boon',t.i,{}));
  case'nepfeat':return box('Talento de NEP (Regra da Casa 05)',featPick(p+'.nep',t.i,{}));
 case'plus':return box('+1 em um atributo (progressão universal)',one(p+'.plus',abOpts(AB,ab,CR.abCap(t.i+1))));
 case'asi':{const m=(l.asi||{}).mode||'asi';return box('Melhoria de atributo ou talento (classe)',`${one(p+'.asi.mode',[['asi','+2 em um ou +1 em dois'],['feat','Talento']])}${m!=='feat'?`<div class="cw-row">${['A','B'].map(k=>`<label>${k==='A'?'Primeiro atributo':'Segundo (deixe igual para +2)'}${sel(`${p}.asi.p${k}`,AB.map(z=>[z,CR.abN(z)+` (${ab[z]})`]),'Escolha')}</label>`).join('')}</div>`:featPick(p+'.asi.f',t.i,{})}`)}
 case'style':{const fs=CR.feats();const opts=Object.values(fs).filter(f=>f.cat==='Fighting Style').map(f=>{const bad=CR.featBlock(b,f.id,t.i,p+'.style');return[f.id,f.name,!!bad&&l.style!==f.id,bad]});
  if(t.c==='paladin')opts.push(['_blessed',CR.EN()?'Blessed Warrior (2 Cleric cantrips)':'Guerreiro abençoado (2 truques de clérigo)']);if(t.c==='ranger')opts.push(['_druidic',CR.EN()?'Druidic Warrior (2 Druid cantrips)':'Guerreiro druídico (2 truques de druida)']);
  const f=fs[l.style];return box('Estilo de luta',one(p+'.style',opts)+(f?txt(f.md,f.lib):''))}
 case'order':return box(c.f.some(f=>f[1]==='Divine Order')?CR.featureN('Divine Order'):CR.featureN('Primal Order'),one(p+'.order',x.opts.map(([k,en,pt])=>[k,CR.EN()?en:pt])));
 case'opt':return box(CR.featureN(t.c==='cleric'?'Blessed Strikes':'Elemental Fury'),one(p+'.opt',x.opts.map(([k,en,pt])=>[k,CR.EN()?en:pt])));
 case'mastery':{const ms=new Set(all('mastery'));const ws=CR.weapons().filter(w=>CR.wProf(P,w)&&(t.c!=='barbarian'||!w.rng));return box(`Maestria com armas (escolha ${x.n})`,chips(p+'.mastery',ws.map(w=>[w.id,`${w.n} (${CR.mastN(w.mastery)})`,ms.has(w.id),'já tem']),x.n)+'<p class="cw-hint">Você pode trocar uma destas armas sempre que terminar um descanso longo.</p>')}
 case'expert':{const ex=new Set(all('expert'));const from=x.from||Object.keys(P.sk);return box(`Especialização (escolha ${x.n})`,chips(p+'.expert',from.map(k=>[k,CR.skN(k),ex.has(k)||!P.sk[k],ex.has(k)?'já tem':!P.sk[k]?'sem proficiência':'']),x.n))}
 case'langs':{const have=CR.profs({...b,lc:{...b.lc,[t.i]:{...l,langs:[]}}}).langs;return box(`Idiomas (escolha ${x.n})`,chips(p+'.langs',langOpts(have),x.n))}
 case'meta':return list('meta',an.metamagic,x.n,`Metamagia (escolha ${x.n})`);
 case'invoc':{const wl=t.k;const known=new Set([...all('invoc'),...(l.invoc||[])]);const cant=Object.entries(b.sp||{}).filter(([k])=>k.startsWith('warlock:')).flatMap(([,v])=>v);const O=CR.raw('spells')?CR.spells().o:{};const dmg=cant.some(id=>O[id]&&O[id].c===0&&O[id].dmg);
  return list('invoc',an.invocations,x.n,`Invocações místicas (escolha ${x.n})`,v=>{let why='';if(v.lv>wl)why=`pede nível ${v.lv} de ${nm(C.warlock)}`;else if(v.inv&&!known.has(v.inv))why='pede outra invocação';else if(v.dmg&&!dmg)why='pede um truque de dano';else if(all('invoc').includes(v.id)&&!v.repeat)why='já escolhida';return[v.id,v.n,!!why,why]})}
 case'plans':{const al=x.lv;return list('plans',an.plans,x.n,`Planos de itens mágicos (escolha ${x.n})`,v=>[v.id,v.n+(v.att?' ·A':''),v.lv>al||all('plans').includes(v.id),v.lv>al?`pede nível ${v.lv}`:'já conhecido'])+''}
 case'maneuver':return list('maneuver',an.maneuvers,x.n,`Manobras (escolha ${x.n})`);
 case'mcskill':return box('Perícia da multiclasse',skChips(p+'.mcsk',x.from,x.n));
 case'toolpick':return box(x.mc?'Ferramenta da multiclasse':`Ferramenta (escolha ${x.n})`,chips(p+'.tools',toolOpts(x.grp,P.tools.filter(z=>!(l.tools||[]).includes(z))),x.n));
 case'skillpick':return box(`Perícias (escolha ${x.n})`,skChips(p+'.skillpick',x.from,x.n));
 case'hp':{const hd=c.hd;const row=d.hpRows.find(y=>y.tl===t.tl)||{bon:[],v:hd,con:d.M.CON};const base=Math.max(1,row.v+row.con),ganho=base+row.bon.reduce((a,y)=>a+y[1],0),ate=d.hpRows.filter(y=>y.tl<=t.tl).reduce((a,y)=>a+Math.max(1,y.v+y.con)+y.bon.reduce((q,z)=>q+z[1],0),0);const fontes=row.bon.map(([n,v])=>` +${v} de ${esc(n)}`).join('');const resumo=`<p class="cw-hint">Total até este nível: <b>${ate}</b>.${row.bon.some(y=>y[1]>3&&y[1]<40)?' O bônus maior neste nível já inclui os níveis anteriores.':''}</p>`;if(b.kind!=='npc'){const h9=CR.house()['09'];return box(`Pontos de vida (d${hd})`,`<p><b>${ganho}</b> neste nível: o máximo do dado (${hd}) ${sg(d.M.CON)} de Constituição${fontes}.</p>${resumo}${h9?`<a href="${h9.lib}" target="_blank" rel="noopener">Regra da Casa 09 ↗</a>`:''}`)}const L=b.levels[t.i]||{};const avg=hd/2+1;return box(`Pontos de vida (d${hd})`,`${one(`levels.${t.i}.hpMode`,[['avg',`Média (${avg})`],['roll','Rolar o dado']])}${L.hpMode==='roll'?`<div class="cw-row"><button class="sm" data-cr="rollhp" data-i="${t.i}" data-d="${hd}">${L.hp!=null?'Rolar de novo':'Rolar 1d'+hd}</button>${L.hp!=null?`<span class="pill on">Resultado: ${L.hp}</span>`:''}</div>`:''}<p class="cw-hint">Mais o modificador de Constituição (${sg(d.M.CON)}) em cada nível${fontes?' e'+fontes+' neste':''}.</p>${resumo}`)}
 }return''}

PANE.magias=d=>{const b=st.b;if(!CR.raw('spells'))return'<h2>Magias</h2><div class="rgload"><span class="rgspin"></span>Carregando as magias…</div>';const O=CR.spells().o;
 let h=`<h2>Magias</h2>`;
 if(d.spc.length)h+=`<div class="cw-sl">${d.spc.map(s=>`<div><small>${esc(s.n)}</small><b>CD ${s.dc}</b><span>Ataque ${sg(s.atk)} · ${esc(CR.abN(s.ab))}</span></div>`).join('')}${d.slots.sl.length?`<div><small>Espaços de magia</small><b>${d.slots.sl.map((n,i)=>`${i+1}º: ${n}`).join(' · ')}</b></div>`:''}${d.slots.pact?`<div><small>Magia de pacto</small><b>${d.slots.pact.n} ${pl(d.slots.pact.n,'espaço','espaços')} de ${d.slots.pact.c}º círculo</b></div>`:''}</div>`;
 if(d.raceSp.length)h+=box('Magias da raça',`<ul class="cw-ul">${d.raceSp.map(x=>`<li>${spLink(x.id)}</li>`).join('')}</ul>`);
 if(!d.spells.length)return h+(d.raceSp.length?'':'<div class="empty">Este personagem não tem escolhas de magia.</div>');
 h+=`<p class="cw-hint">Escolha na ordem dos níveis. O próximo grupo só libera quando o anterior está completo, e cada grupo só mostra magias que você pode preparar naquele nível. Em 2024 você pode trocar as magias preparadas conforme as regras da sua classe.</p>`;
 for(const g of d.spells){
  if(g.type==='auto'){const E=CR.EN();h+=`<section class="cw-lv done"><header><b>Nível ${Math.floor(g.tl)}</b><span>${esc(g.who)}</span><span class="ntag on">${esc(g.subName)}</span></header>`;
   if(g.ask)h+=`<p><b>${g.ask.kind==='terra'?(E?'Land type':'Tipo de terreno'):(E?'Cleric domain':'Domínio de Clérigo')}</b></p>${one(g.ask.path,g.ask.opts.map(([v,n])=>[v,esc(n)]))}${g.ask.kind==='terra'?`<p class="cw-hint">${E?'You can change it after each Long Rest, by editing the character.':'Você pode trocar a cada Descanso Longo, editando o personagem.'}</p>`:''}`;
   if(g.fixedList.length)h+=`<p class="cw-hint">${E?'Always prepared (they do not count against your limit):':'Sempre preparadas (não contam no limite):'} ${g.fixedList.map(spLink).join(', ')}</p>`;
   h+='</section>';continue}
  const lock=!g.open;const P1=g.need===1;const lab=g.type==='cant'?(P1?'truque':'truques'):g.type==='book'?(P1?'magia para o grimório':'magias para o grimório'):g.type==='prep'?(P1?'magia preparada':'magias preparadas'):(P1?'magia':'magias');
  const lim=g.type==='cant'?'':g.exactC?` (${g.exactC}º círculo)`:` (até o ${g.maxC}º círculo)`;
  const from=g.list?` da lista de ${g.list.map(CR.listN).join(', ')}`:' de qualquer lista';
  h+=`<section class="cw-lv${lock?' lock':''}${g.done?' done':''}"><header><b>Nível ${Math.floor(g.tl)}</b><span>${esc(g.who)}</span>${g.done?'<span class="ntag on">Completo</span>':''}</header>`;
  if(lock){h+='<p class="cw-hint">Complete o grupo anterior para liberar este.</p></section>';continue}
  if(g.type==='needlist'){h+=`<p class="cw-hint">Escolha a lista de magias do talento no passo em que ele foi escolhido.</p></section>`;continue}
  h+=`<p>Escolha <b>${g.need}</b> ${lab}${lim}${g.type==='prep'&&g.book?' do seu grimório':from}${g.school?` (${g.school.map(schN).join(' ou ')})`:''}${g.ritual?' com a etiqueta Ritual':''}.</p>`;
  if(g.fixedList&&g.fixedList.length)h+=`<p class="cw-hint">Já vem: ${g.fixedList.map(spLink).join(', ')}</p>`;
  h+=`<div class="cw-chips">${az(g.picks,id=>(O[id]||{}).n||id).map(id=>`<button class="cw-chip on cw-spk" data-cr="sprm" data-g="${esc(g.key)}" data-v="${esc(id)}" title="Remover" aria-label="Remover ${esc((O[id]||{}).n||id)}"><span>${esc((O[id]||{}).n||id)}<small>${lvTxt((O[id]||{}).c)}</small></span><i aria-hidden="true">×</i></button>`).join('')||'<span class="cw-hint">Nenhuma escolhida ainda.</span>'}</div>`;
  if(!g.done)h+=spellPicker(b,g,d);
  h+='</section>'}
 return h};
const SCH={abjuration:'Abjuração',conjuration:'Conjuração',divination:'Adivinhação',enchantment:'Encantamento',evocation:'Evocação',illusion:'Ilusão',necromancy:'Necromancia',transmutation:'Transmutação'};
const schN=s=>CR.EN()?s:SCH[String(s).toLowerCase()]||s;
CR.schN=schN;
function spLink(id){const x=CR.spells().o[id];return x?(x.lib?`<a href="${x.lib}" target="_blank" rel="noopener">${esc(x.n)}</a>`:esc(x.n)):esc(id)}
function spellPicker(b,g,d){const{o}=CR.spells();const q=norm(st.q['sq:'+g.key]||'');const fc=st.q['sc:'+g.key]||'';
 const taken=CR.spellTaken(d.spells,g);
 let ids=Object.keys(o).filter(id=>!g.picks.includes(id)&&!taken.has(id)&&CR.spellOk(b,g,id));
 const circles=[...new Set(ids.map(id=>o[id].c))].sort((a,c)=>a-c);
 let l=ids.map(id=>o[id]).filter(x=>(!q||norm(x.n+' '+schN(x.school)).includes(q))&&(fc===''||String(x.c)===fc)).sort((a,c)=>(q?norm(c.n).startsWith(q)-norm(a.n).startsWith(q):0)||a.c-c.c||a.n.localeCompare(c.n));const tot=l.length;l=l.slice(0,120);
 return`<div class="cw-spf"><input data-q="sq:${esc(g.key)}" value="${esc(st.q['sq:'+g.key]||'')}" placeholder="Buscar magia…" aria-label="Buscar magia">${circles.length>1?`<select data-q="sc:${esc(g.key)}" data-redraw="1" aria-label="Círculo"><option value="">Todos os círculos</option>${circles.map(c=>`<option value="${c}"${String(c)===fc?' selected':''}>${lvTxt(c)}</option>`).join('')}</select>`:''}</div>
 <div class="cw-spl">${l.map(x=>`<div class="cw-spr"><button class="sm" data-cr="spadd" data-g="${esc(g.key)}" data-v="${esc(x.id)}" aria-label="Escolher ${esc(x.n)}">+</button>${x.lib?`<a href="${x.lib}" target="_blank" rel="noopener">${esc(x.n)}</a>`:`<span>${esc(x.n)}</span>`}<small>${lvTxt(x.c)} · ${esc(schN(x.school))}</small></div>`).join('')||'<p class="cw-hint">Nenhuma magia encontrada.</p>'}${tot>120?`<p class="cw-hint">Mostrando 120 de ${tot}. Use a busca para achar outras.</p>`:''}</div>`}

const fmtPO=v=>{v=Math.ceil((+v||0)-1e-6);return v.toLocaleString(I18N.loc)+' PO'};
CR.fmtPO=fmtPO;
const eqItems=o=>az((o.items||[]).map(s=>CR.itemN(s.replace(/[’]/g,"'"))),n=>n.replace(/^[\d×x ]+/,''));
PANE.equipamento=d=>{const b=st.b;const{ord}=CR.clsMap(b);const c0=ord[0];const bg=CR.bg(b.bg);const H=CR.house();let h='<h2>Equipamento</h2>';
 if(c0){const c=C[c0];h+=box(`Classe: ${esc(nm(c))}`,one(`cc.${c0}.pack`,Object.entries(c.eq).map(([k,o])=>[k,`(${k}) ${[...eqItems(o),fmtPO(o.gp)].join(', ')}`])))}
 if(bg)h+=box(`Antecedente: ${esc(d.bgN)}`,one('bc.pack',[['A',`(A) ${bg.eqAShow||fmtPO(bg.goldA)}`],['B',`(B) ${fmtPO(HOUSE.bgGold)}`]]));
 const gd=d.gold;h+=box('Ouro (Regra da Casa 07)',`<dl class="cw-dl"><dt>Ouro da classe</dt><dd>${fmtPO(gd.cls)}</dd><dt>Ouro do antecedente</dt><dd>${fmtPO(gd.bg)}</dd><dt>Riqueza adicional do nível ${d.lvl}</dt><dd>${d.lvl>=2?`${fmtPO(HOUSE.wealth[d.lvl])} × ${HOUSE.bands[gd.band].toFixed(2).replace('.',',')} (faixa ${esc(gd.band)}) = ${fmtPO(gd.extra)}`:'Nenhuma no nível 1'}</dd><dt>Compras</dt><dd>− ${fmtPO(gd.spent)}</dd>${gd.adj?`<dt>Ajuste do Mestre</dt><dd>${gd.adj<0?'− ':'+ '}${fmtPO(Math.abs(gd.adj))}</dd>`:''}<dt>Saldo</dt><dd><b class="${gd.total<0?'cw-bad':''}">${fmtPO(gd.total)}</b></dd></dl>${H['07']?`<a href="${H['07'].lib}" target="_blank" rel="noopener">Ler a regra ↗</a>`:''}`);
 const q=norm(st.q.buyq||'');const cat=[...CR.weapons().map(CR.lote).map(w=>({k:'w:'+w.id,n:w.n,cost:w.cost,grp:'Armas'})),...CR.armors().map(CR.lote).map(a=>({k:'a:'+a.id,n:a.n,cost:a.cost,grp:'Armaduras e escudos'})),...CR.gear().map(x=>({k:'g:'+x.id,n:x.n,cost:x.cost,grp:x.grp}))];
 /* armas e armaduras também vêm na lista geral da loja: cada nome aparece uma vez só (pedido do Rafael) */
 const unicos=[...new Map(cat.slice().reverse().map(x=>[norm(x.n),x])).values()];
 /* loja por categoria, sem precisar buscar (pedido do Rafael) */
 const cats=az([...new Set(unicos.map(x=>x.grp))],x=>x);
 const found=q?buscaLoja(unicos,q).slice(0,40):az(unicos.filter(x=>x.grp===st.q.buycat),x=>x.n);
 h+=box('Comprar itens',`<div class="cw-spf"><input data-q="buyq" value="${esc(st.q.buyq||'')}" placeholder="Buscar arma, armadura ou equipamento…" aria-label="Buscar item para comprar"></div>
  <div class="row" role="group" aria-label="Categorias da loja">${cats.map(c=>`<button type="button" class="sm${!q&&c===st.q.buycat?' p':' s'}" data-cr="buycat" data-v="${esc(c)}" aria-pressed="${!q&&c===st.q.buycat}">${esc(c)}</button>`).join('')}</div>
  ${found.length?`<div class="cw-spl">${found.map(x=>`<div class="cw-spr"><button class="sm" data-cr="buy" data-v="${esc(x.k)}"${x.cost>gd.total?' disabled':''} aria-label="Comprar ${esc(x.n)}">+</button><span>${esc(x.n)}</span><small>${esc(x.grp)} · ${fmtPO(x.cost)}</small></div>`).join('')}</div>`:q?'<p class="cw-hint">Nada encontrado.</p>':''}
  ${(b.eq.buy||[]).length?`<h4>Comprados</h4><div class="cw-spl">${az(b.eq.buy.map((x,i)=>[x,i]),e=>e[0].n).map(([x,i])=>`<div class="cw-spr"><button class="sm" data-cr="unbuy" data-i="${i}" aria-label="Devolver ${esc(x.n)}">−</button><span>${esc(x.n)}${x.q>1?' ×'+x.q:''}</span><small>${fmtPO(x.cost*(x.q||1))}</small></div>`).join('')}</div>`:''}`);
 const mag=CR.magic();const sm=mag.find(x=>x.id===b.eq.magSel);const meta=x=>[x.tipo+(x.base?' ('+x.base+')':''),x.rar,x.res].filter(Boolean).join(' · ');
 let buyM='';if(sm){const magias=CR.magiasDoItem(sm);const mg=magias.find(y=>y.id===b.eq.magSpell);
  const o=sm.vinc?(mg?sm.opts.find(o=>o.r===CR.raridadeDaMagia(mg.c))||null:null):sm.opts.find(o=>String(o.r)===String(b.eq.magRar))||(sm.opts.length===1?sm.opts[0]:null);
  const circ=c=>c?c+'º círculo':'Truques';
  const pool=sm.kind==='w'?CR.weapons():sm.kind==='a'?CR.armors():[];const bid=sm.fixed||b.eq.magBase;const base=pool.find(y=>y.id===bid);const needB=pool.length&&!sm.fixed;const cost=o?Math.ceil(o.cost+(base?base.cost:0)):0;
  buyM=`<p><b>${esc(sm.n)}</b><br><small>${esc(meta(sm))}</small></p>${txt(sm.md,sm.lib,'Ler a descrição')}
  ${sm.vinc?`<label>Magia vinculada<select data-f="eq.magSpell" data-redraw="1"><option value="">Escolha a magia…</option>${[...new Set(magias.map(y=>y.c))].map(c=>`<optgroup label="${circ(c)}">${magias.filter(y=>y.c===c).map(y=>`<option value="${esc(y.id)}"${y.id===b.eq.magSpell?' selected':''}>${esc(y.n)}</option>`).join('')}</optgroup>`).join('')}</select></label><p class="cw-hint">O círculo da magia define a raridade e o preço.</p>${mg&&o?`<p><small>Raridade: ${esc(o.rar)}</small></p>`:''}`
  :sm.opts.length>1?`<label>Versão (raridade)<select data-f="eq.magRar" data-redraw="1"><option value="">Escolha a raridade…</option>${sm.opts.map(y=>`<option value="${y.r}"${o&&y.r===o.r?' selected':''}>${esc(y.rar)} · ${fmtPO(y.cost)}</option>`).join('')}</select></label>`:''}
  ${needB?`<label>Peça base<select data-f="eq.magBase" data-redraw="1"><option value="">Escolha a peça…</option>${az(pool,y=>y.n).map(y=>`<option value="${esc(y.id)}"${y.id===b.eq.magBase?' selected':''}>${esc(y.n)} · ${fmtPO(y.cost)}</option>`).join('')}</select></label>`:''}
  ${!sm.opts.length?'<p class="cw-hint">Artefatos não têm preço e não estão à venda.</p>':o&&(!needB||base)?`<p>Preço: <b>${fmtPO(cost)}</b>${cost>gd.total?' <span class="cw-bad">Ouro insuficiente.</span>':''}</p><button type="button" class="p sm" data-cr="magadd" data-r="${o.r}" data-base="${needB?esc(base.id):''}" data-cost="${cost}"${cost>gd.total?' disabled':''}>Comprar</button>`:''}`}
 h+=box('Itens mágicos',mag.length?`<label>Todos os itens, por raridade<select data-f="eq.magSel" data-redraw="1"><option value="">Escolha um item…</option>${[...new Set(mag.map(x=>x.rar))].map(r=>`<optgroup label="${esc(r)}">${az(mag.filter(x=>x.rar===r),x=>x.n).map(x=>`<option value="${esc(x.id)}"${x.id===b.eq.magSel?' selected':''}>${esc(x.n)} · ${esc(x.tipo+(x.base?' ('+x.base+')':''))}${x.opts.length===1?' · '+fmtPO(x.opts[0].cost):''}${x.res?' · '+esc(x.res):''}</option>`).join('')}</optgroup>`).join('')}</select></label>${buyM}
  ${(b.eq.magic||[]).length?`<h4>Comprados</h4><div class="cw-spl">${az(b.eq.magic.map((x,i)=>[x,i]),e=>e[0].n).map(([x,i])=>`<div class="cw-spr"><button class="sm" data-cr="magrm" data-i="${i}" aria-label="Devolver ${esc(x.n)}">−</button><span>${esc(x.n)}${x.q>1?' ×'+x.q:''}</span><small>${fmtPO((x.cost||0)*(x.q||1))}</small></div>`).join('')}</div>`:''}`:'<p class="cw-hint">Não há itens mágicos na Biblioteca.</p>');
 const P=d.P;const ms=CR.masteries(b);
 const pos=st.ctx.kind!=='npc'&&CR.posse?CR.posse(b):null;const semA=id=>!!pos&&!pos.a.has(id),semW=id=>!!pos&&!pos.w.has(id);
 /* arma que não está mais com o personagem não ocupa vaga na lista */
 if(pos&&b.eq.weapons){const tem=b.eq.weapons.filter(id=>pos.w.has(id));if(tem.length!==b.eq.weapons.length){b.eq.weapons=tem;saveDraft()}}
 h+=box('Em uso',`<div class="fields"><label>Armadura vestida${sel('eq.armor',CR.armors().filter(a=>a.k!=='S'&&(P.arm.has(a.k)||!semA(a.id))).map(a=>[a.id,`${a.n} (${{L:'leve',M:'média',H:'pesada'}[a.k]}, CA ${a.ac}${a.k==='L'?' + Des':a.k==='M'?' + Des máx. 2':''})${P.arm.has(a.k)?'':' · sem treino'}`,semA(a.id)]),'Nenhuma')}</label><label>Escudo${P.arm.has('S')?'':' (sem treino)'}${sel('eq.shield',CR.armors().filter(a=>a.k==='S'&&(P.arm.has('S')||!semA(a.id))).map(a=>[a.id,`${a.n} (+${a.ac} CA)`,semA(a.id)]),'Nenhum')}</label></div>
  <label>Armas que o personagem usa (aparecem como ataques)</label>${chips('eq.weapons',CR.weapons().filter(w=>CR.wProf(P,w)||!semW(w.id)).map(w=>[w.id,w.n+(CR.wProf(P,w)?'':' (sem prof.)')+(ms.has(w.id)?' ★':''),semW(w.id)]),12)}
  <p class="cw-hint">Aparece o que o personagem pode usar pela raça e classe; só dá para escolher o que ele tem. ★ = arma com maestria. CA atual: <b>${d.ac}</b> (${esc(d.acW)}).</p>`);
 h+=box('Outros itens',area('det.inv','Itens que não estão nas regras, presentes, tesouros…'));
 return h};

PANE.detalhes=d=>{const bg=CR.bg(st.b.bg);const AL=['Leal e bom','Neutro e bom','Caótico e bom','Leal e neutro','Neutro','Caótico e neutro','Leal e mau','Neutro e mau','Caótico e mau'];
 return`<h2>Detalhes</h2>${box('Aparência',`<div class="fields"><label>Idade${inp('det.age')}</label><label>Altura${inp('det.height')}</label><label>Peso${inp('det.weight')}</label><label>Olhos${inp('det.eyes')}</label><label>Cabelo${inp('det.hair')}</label><label>Pele${inp('det.skin')}</label><label class="full">Descrição${area('det.looks')}</label></div>`)}
 ${box('Personalidade',`<div class="fields"><label>Tendência${sel('det.align',AL.map(a=>[a,a]),'Escolha')}</label><label>Fé ou divindade${inp('det.faith')}</label><label class="full">Traços de personalidade${area('det.pers')}</label><label class="full">Ideais${area('det.ideal')}</label><label class="full">Vínculos${area('det.bond')}</label><label class="full">Defeitos${area('det.flaw')}</label></div>${bg?txt(bg.md,bg.lib,'Ver o texto do antecedente'):''}`)}
 ${box('História',area('det.story','De onde veio, o que busca, quem deixou para trás…'))}`};

/* busca da loja: primeiro o que começa com as letras, depois o começo de palavra, o meio do nome e por último o grupo */
const buscaLoja=(cat,q)=>{q=norm(q);const peso=x=>{const n=norm(x.n);return n.startsWith(q)?0:n.split(/[^a-z0-9]+/).some(p=>p.startsWith(q))?1:n.includes(q)?2:norm(x.grp).includes(q)?3:9};
 /* em ordem alfabética; se há nomes com palavra começando pelas letras, só eles (pedido do Rafael) */
 const achou=cat.filter(x=>peso(x)<9),inicio=achou.filter(x=>peso(x)<2);return az(inicio.length?inicio:achou,x=>x.n)};
CR.buscaLoja=buscaLoja;
const nPend=pend=>Object.values(pend).reduce((n,v)=>n+v.length,0);
PANE.resumo=(d,pend)=>{const all=Object.entries(pend).filter(([,v])=>v.length);const vis=new Map(STEPS);
 return`<h2>Resumo</h2>${all.length?`<div class="cw-pl"><b>Pendências (você pode salvar assim e completar depois):</b>${all.map(([k,v])=>`<div><button class="sm s" data-cr="step" data-v="${k}">${esc(vis.get(k))} ›</button><ul>${v.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`:'<div class="cw-ok">Tudo certo. A ficha segue as regras de 2024 e as Regras da Casa.</div>'}
 <div class="row"><button class="p" data-cr="save">${st.ctx.cur?'Salvar alterações':st.ctx.kind==='npc'?'Criar NPC':'Criar personagem'}${all.length?' (com pendências)':''}</button></div>
 ${CR.sheetHtml?CR.sheetHtml({...st.b},d,{preview:1,img:st.prev?`<img src="${esc(st.prev)}" alt="">`:st.ctx.img}):''}`};

/* ---------- eventos ---------- */
function after(redraw){saveDraft();if(redraw!==false)draw()}
function fillEq(c,k){const b=st.b;const o=(C[c].eq||{})[k];b.eq=b.eq||{};if(!o)return;const pos=CR.posse?CR.posse(b):null;if(pos){if(b.eq.armor&&!pos.a.has(b.eq.armor))delete b.eq.armor;if(b.eq.shield&&!pos.a.has(b.eq.shield)&&!pos.a.has('escudo-padrao'))delete b.eq.shield;b.eq.weapons=(b.eq.weapons||[]).filter(id=>pos.w.has(id))}
 if(o.armor&&!b.eq.armor)b.eq.armor=o.armor;if(o.shield&&!b.eq.shield)b.eq.shield='escudo-padrao';if(o.wpn&&!(b.eq.weapons||[]).length)b.eq.weapons=o.wpn.slice()}
document.addEventListener('click',async ev=>{if(!host||!host.contains(ev.target))return;const el=ev.target.closest('[data-cr]');if(!el)return;const a=el.dataset.cr,v=el.dataset.v,p=el.dataset.p;
 if(a==='cancel'){if(st.ctx.cancel)st.ctx.cancel();return}
 if(a==='redo'){const o=st.old;const nb=blank(st.ctx.kind);for(const k of['name','g','det','npc','link'])if(o[k]!=null)nb[k]=JSON.parse(JSON.stringify(o[k]));st.b=nb;st.old=null;return after()}
 const b=st.b;if(!b)return;
 if(a==='step'){st.step=v;st.q.pickRace=st.q.pickClass=st.q.pickBg=0;draw();scrollTo(0,0);return}
 if(a==='discard'){CR.dropDraft(st.key);const ctx=st.ctx;st=null;CR.mount(host,ctx);return}
 if(a==='pick'){const max=+el.dataset.max;let cur=arr(p).slice();cur=cur.includes(v)?cur.filter(x=>x!==v):[...cur,v].slice(-max);set(b,p,cur);return after()}
 if(a==='one'){const cur=get(b,p);set(b,p,String(cur)===v?undefined:v);if(/^cc\.[a-z]+\.pack$/.test(p)&&get(b,p))fillEq(p.split('.')[1],v);return after()}
 if(a==='race'){if(b.race!==v){b.race=v;b.sub='';b.rc={}}st.q.pickRace=0;return after()}
 if(a==='cls0'){const old=(b.levels[0]||{}).c;b.levels=b.levels.map((l,i)=>i===0||l.c===old||!l.c?{...l,c:v}:l);st.q.pickClass=0;return after()}
 if(a==='bg'){if(b.bg!==v){const bg=CR.bg(v);b.bg=v;b.bc={pack:(b.bc||{}).pack,feat:bg&&bg.feat?{...bg.feat}:undefined}}st.q.pickBg=0;return after()}
 if(a==='buycat'){st.q.buycat=st.q.buycat===v?'':v;st.q.buyq='';return draw()}
 if(a==='repick'){st.q[{race:'pickRace',cls:'pickClass',bg:'pickBg'}[v]]=1;return draw()}
 if(a==='base'){const k=el.dataset.k;b.base[k]=Math.max(8,Math.min(18,(+b.base[k]||10)+(+v)));return after()}
 if(a==='rollhp'){const i=+el.dataset.i,dd=+el.dataset.d;b.levels[i].hp=1+Math.floor(rand()*dd);return after()}
 if(a==='spadd'){const g2=el.dataset.g;const l=(b.sp=b.sp||{})[g2]=b.sp[g2]||[];if(!l.includes(v))l.push(v);return after()}
 if(a==='sprm'){const g2=el.dataset.g;b.sp[g2]=(b.sp[g2]||[]).filter(x=>x!==v);return after()}
 if(a==='buy'){const[k,id]=v.split(/:(.*)/);const x=k==='w'?CR.weapons().find(y=>y.id===id):k==='a'?CR.armors().find(y=>y.id===id):CR.gear().find(y=>y.id===id);if(!x)return;const it=k==='g'?x:CR.lote(x);b.eq.buy=b.eq.buy||[];const ex=b.eq.buy.find(y=>y.k===v);if(ex)ex.q=(ex.q||1)+1;else b.eq.buy.push({k:v,n:it.n,cost:it.cost,q:1});if(k==='w'&&!(b.eq.weapons||[]).includes(id))b.eq.weapons=[...(b.eq.weapons||[]),id];
  /* armadura ou escudo comprado já vai para o uso, se o espaço estiver livre */
  if(k==='a'){if(x.k==='S'){if(!b.eq.shield)b.eq.shield=id}else if(!b.eq.armor)b.eq.armor=id}return after()}
 if(a==='unbuy'){const i=+el.dataset.i;const x=b.eq.buy[i];if(x.q>1)x.q--;else b.eq.buy.splice(i,1);return after()}
 if(a==='magadd'){const x=CR.magic().find(y=>y.id===b.eq.magSel);if(!x)return;const r=+el.dataset.r,base=el.dataset.base||'',cost=+el.dataset.cost;const o=x.opts.find(y=>y.r===r);if(!o||cost>CR.derive(b).gold.total)return;
  const mg=x.vinc?CR.magiasDoItem(x).find(y=>y.id===b.eq.magSpell):null;if(x.vinc&&(!mg||CR.raridadeDaMagia(mg.c)!==r))return;
  const bn=base?((x.kind==='w'?CR.weapons():CR.armors()).find(y=>y.id===base)||{}).n:'';const n=/-1-2-or-3$/.test(x.id)?(/^(weapon|armor)-/.test(x.id)&&bn?bn:x.n.replace(/\s*\+1, \+2,? (ou|or) \+3/,''))+' +'+(x.id==='armor-1-2-or-3'?r-1:r):x.n+(bn||x.opts.length>1?' ('+[bn,x.opts.length>1?o.rar:'',mg?mg.n:''].filter(Boolean).join(', ')+')':'');
  b.eq.magic=b.eq.magic||[];const ex=b.eq.magic.find(y=>y.k===x.id&&y.n===n);if(ex)ex.q=(ex.q||1)+1;else b.eq.magic.push({k:x.id,n,cost,q:1});
  /* a peça de base já entra em uso quando há vaga */
  const bid=base||x.fixed;if(bid&&x.kind==='w'){if(!(b.eq.weapons||[]).includes(bid))b.eq.weapons=[...(b.eq.weapons||[]),bid]}else if(bid&&x.kind==='a'){const a=CR.armors().find(y=>y.id===bid);const vaga=a&&a.k==='S'?'shield':'armor';if(a&&!b.eq[vaga])b.eq[vaga]=bid}
  return after()}
 if(a==='magrm'){const i=+el.dataset.i;const x=b.eq.magic[i];if(x.q>1)x.q--;else b.eq.magic.splice(i,1);return after()}
 if(a==='imgdel'){st.imgDel=el.checked;if(el.checked){st.file=null;st.prev=''}return}
 if(a==='save'){el.disabled=true;const key=st.key;try{const d=CR.derive(b);await st.ctx.save({b:JSON.parse(JSON.stringify(b)),d,file:st.file,imgDel:!!st.imgDel});CR.dropDraft(key);st=null}catch(e){console.error(e);el.disabled=false}return}
});
function rand(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
function onField(el,final){const p=el.dataset.f;const b=st.b;if(!b)return;let v=el.type==='checkbox'?el.checked:el.value;
 if(p==='_lvl'){const n=+v;const last=(b.levels[b.levels.length-1]||{}).c||(b.levels[0]||{}).c||'';while(b.levels.length<n)b.levels.push({c:last});b.levels.length=n;return after()}
 if(el.type==='number')v=v===''?undefined:+v;
 if(p.endsWith('.id')&&el.dataset.reset){const r=el.dataset.reset;const bg=CR.bg(b.bg);set(b,r,v?{id:v,...(r==='bc.feat'&&bg&&bg.feat&&bg.feat.id===v&&bg.feat.list?{list:bg.feat.list}:{})}:undefined);return after()}
 set(b,p,v===''?undefined:v);
 if(el.dataset.redraw||final)after();else saveDraft()}
/* escolhas compostas viram objetos simples (bônus do antecedente, melhorias de atributo) */
function syncAsi(){const b=st.b;if(!b)return;const bc=b.bc||{};
 const bg=CR.bg(b.bg);if(bg){const mode=bc.asiMode||'21';const f={};if(mode==='21'){const A=(bc.asiP||{}).A,Bb=(bc.asiP||{}).B;if(AB.includes(A))f[A]=2;if(Bb&&Bb!==A&&AB.includes(Bb))f[Bb]=1}else for(const a of bg.at)f[a]=1;bc.asi=f;b.bc=bc}
 const two=o=>{const A=o.pA,Bb=o.pB;const f={};if(A&&Bb){if(A===Bb)f[A]=2;else{f[A]=1;f[Bb]=1}}return f};
 for(const l of Object.values(b.lc||{}))if(l.asi&&l.asi.mode!=='feat')l.asi.a=two(l.asi);
 for(const fo of CR.featsOf(b)){const f=CR.feats()[fo.f.id];if(f&&f.asi2)fo.f.aa=two(fo.f)}}
document.addEventListener('input',ev=>{if(!host||!host.contains(ev.target)||!st||!st.b)return;const el=ev.target;
 if(el.dataset.q){st.q[el.dataset.q]=el.value;clearTimeout(st.qt);st.qt=setTimeout(()=>{const s=el.selectionStart;draw();const e=host.querySelector(`[data-q="${CSS.escape(el.dataset.q)}"]`);if(e){e.focus();try{e.setSelectionRange(s,s)}catch(_){}}},250);return}
 if(el.dataset.f&&!el.dataset.redraw&&el.type!=='checkbox')onField(el)});
document.addEventListener('change',ev=>{if(!host||!host.contains(ev.target)||!st||!st.b)return;const el=ev.target;
 if(el.id==='cwImg'){const f=el.files[0];if(f){st.file=f;st.imgDel=false;if(st.prev)URL.revokeObjectURL(st.prev);st.prev=URL.createObjectURL(f);draw()}return}
 if(el.dataset.q&&el.tagName==='SELECT'){st.q[el.dataset.q]=el.value;draw();return}
 if(el.dataset.f&&(el.dataset.redraw||el.tagName==='SELECT'||el.type==='checkbox'||el.type==='number'))onField(el,true)});
})();
