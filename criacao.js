/* Motor da criação de personagens e NPCs. Os números, as escolhas e os textos vêm de criacao-dados.js (hoje sem regras,
   só com a estrutura). Ordem de precedência: Regras da Casa > dados. Um passo sem regras cadastradas não gera pendência. */
(function(){
'use strict';
const D=window.CRD;const{AB,ABN,ABEN,SK,ALLSK,C,FPT,SUB,R,B,F,SPELLS,ANNEX,HOUSE,FULL,WEAP,ARM,GEAR,TOOLS,LANGS,RARE,MASTERY,DTY}=D;
const pl=(n,a,b)=>(+n===1?a:b);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase().trim();
const cap=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
const mod=v=>Math.floor(((+v||10)-10)/2);
const sg=n=>(n>=0?'+':'')+n;
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const GI={m:0,f:1,n:2};
const EN=()=>!!(window.I18N&&I18N.en);
const CR=window.CR={D,esc,norm,cap,mod,sg,pl,EN,V:3};
const has=o=>Object.keys(o).length>0;CR.has=has;

/* ---------- nomes no idioma das regras ---------- */
const gname=(n,g)=>n?n[GI[g]??0]||n[0]:'';
CR.gname=gname;
CR.nm=(x,g)=>x?(EN()&&x.en?x.en:gname(x.n,g)):'';
CR.abN=k=>EN()?ABEN[k]:ABN[k];
CR.skN=k=>SK[k]?(EN()?SK[k][2]:SK[k][0]):k;
const TOOLPT=Object.fromEntries(Object.values(TOOLS).flat());
CR.toolN=t=>EN()?t:(TOOLPT[t]||t);
const LANGPT=Object.fromEntries([...LANGS,...RARE]);
CR.langN=l=>EN()?l:(LANGPT[l]||l);
CR.featureN=n=>EN()?n:(FPT[n]||n);
CR.wN=w=>w?(EN()?w.en:w.pt):'';
CR.dtyN=t=>EN()?t:(DTY[t]||t);
CR.mastN=m=>EN()?m:(MASTERY[m]||m);
const PROP={'Two-Handed':'Duas Mãos','unless mounted':'exceto montado',Light:'Leve',Finesse:'Acuidade',Thrown:'Arremesso',Versatile:'Versátil',Heavy:'Pesada',Reach:'Alcance',Ammunition:'Munição',Loading:'Recarga',Arrow:'Flecha',Bolt:'Virote',Bullet:'Bala',Needle:'Agulha'};
CR.propN=t=>EN()?t:String(t||'').replace(/Two-Handed|unless mounted|Light|Finesse|Thrown|Versatile|Heavy|Reach|Ammunition|Loading|Arrow|Bolt|Bullet|Needle/g,k=>PROP[k]);
/* itens dos pacotes: armas e armaduras conhecidas aparecem em português */
CR.itemN=t=>{if(EN())return t;const m=String(t).match(/^(?:(\d+) )?(.+)$/);const q=m[1],n=m[2];const x=[...WEAP,...ARM].find(y=>y.en===n||(q&&y.en+'s'===n)||(q&&y.en.replace(/f$/,'ves')===n));return x?x.pt+(q?' ×'+q:''):t};

/* ---------- carregamento: só as Regras da Casa vêm de arquivo ---------- */
const MODS={house:['regras-da-casa']};
MODS.all=[...MODS.house];
CR.MODS=MODS;
const RAW={},ST={},X={};
CR.onload=null;
CR.need=fs=>{let ok=true;for(const f of fs){if(RAW[f])continue;ok=false;if(ST[f])continue;ST[f]='load';
 I18N.json(f).then(j=>{RAW[f]=j;ST[f]='ok';for(const k in X)delete X[k]}).catch(e=>{console.error('criação',f,e);ST[f]='err'}).then(()=>{if(CR.onload)CR.onload()})}
 return ok};
CR.failed=fs=>fs.some(f=>ST[f]==='err')?'err':'';
CR.failMsg=()=>'Não consegui abrir as regras. Recarregue a página.';
const memo=(k,fn)=>X[k]||(X[k]=fn());

/* ---------- catálogos (criacao-dados.js) ---------- */
CR.species=()=>Object.entries(R).map(([id,x])=>({...x,id}));
CR.classes=()=>C;
CR.subclasses=c=>Object.entries(SUB).filter(([,x])=>x.c===c).map(([id,x])=>({secs:[],...x,id}));
CR.subName=(c,id)=>(SUB[id]||{}).name||'';
CR.bg=k=>B[k]?{sk:[],at:[],band:'Regular',goldA:0,...B[k],id:k}:null;
CR.bgs=()=>Object.keys(B).map(CR.bg);
CR.bgName=(k,g)=>CR.nm(B[k],g);
CR.feats=()=>memo('feats',()=>Object.fromEntries(Object.entries(F).map(([id,f])=>[id,{P:{},...f,id}])));
const featName=id=>{const f=CR.feats()[id];return f?f.name:id};
CR.featName=featName;
CR.spells=()=>memo('spells',()=>{const o={},lists={};for(const[id,x]of Object.entries(SPELLS)){o[id]={...x,id};for(const c of x.cls||[])(lists[c]=lists[c]||new Set()).add(id)}return{o,lists}});
CR.annex=()=>ANNEX;
CR.weapons=()=>WEAP.map(w=>({...w,n:CR.wN(w)}));
CR.armors=()=>ARM.map(a=>({...a,n:CR.wN(a)}));
CR.gear=()=>GEAR.map(x=>({...x,n:CR.wN(x)}));
CR.house=()=>memo('house',()=>{const r=RAW['regras-da-casa'];if(!r)return{};const o={};const hl=id=>`#biblioteca/${encodeURIComponent('Regras da Casa')}/${encodeURIComponent('regras-da-casa~'+id)}`;
 (r.conjuntos_de_regras||[]).forEach((c,i)=>{o[c.numero]={n:cap(c.nome_original),md:c.texto_original_integral,lib:hl('C'+i)}});return o});

/* ---------- cálculo ---------- */
function race(b){const r=R[b.race];if(!r)return{};const s=(r.sub||[]).find(x=>x.k===b.sub);return{r,s}}
CR.race=race;
function timeline(b){const cnt={};return(b.levels||[]).map((l,i)=>{const c=l&&C[l.c]?l.c:null;if(c)cnt[c]=(cnt[c]||0)+1;return{i,tl:i+1,c,k:c?cnt[c]:0}})}
CR.timeline=timeline;
function clsMap(b){const m={},ord=[];for(const t of timeline(b))if(t.c){if(!m[t.c]){m[t.c]=0;ord.push(t.c)}m[t.c]=t.k}return{m,ord}}
CR.clsMap=clsMap;
const subOf=(b,c)=>((b.cc||{})[c]||{}).sub||'';
CR.subOf=subOf;
const lcAll=b=>Object.entries(b.lc||{}).sort((a,c)=>+a[0]-+c[0]).map(([j,l])=>[+j,l||{}]);
/* talentos escolhidos, com o nível total em que vieram */
function featsOf(b){const o=[];const bc=b.bc||{},rc=b.rc||{};
 if(bc.feat&&bc.feat.id)o.push({tl:0,src:'Antecedente (talento de origem)',f:bc.feat,path:'bc.feat'});
 if(rc.feat&&rc.feat.id)o.push({tl:0,src:'Espécie (talento de origem)',f:rc.feat,path:'rc.feat'});
 for(const[j,l]of lcAll(b)){if(j>=(b.levels||[]).length)continue;
  if(l.style&&!String(l.style).startsWith('_'))o.push({tl:j+1,src:'Estilo de luta',f:{id:l.style},path:`lc.${j}.style`,style:1});
  if(l.feat&&l.feat.id)o.push({tl:j+1,src:'Progressão universal',f:l.feat,path:`lc.${j}.feat`});
  if(l.asi&&l.asi.mode==='feat'&&l.asi.f&&l.asi.f.id)o.push({tl:j+1,src:'Melhoria de atributo da classe',f:l.asi.f,path:`lc.${j}.asi.f`})}
 return o}
CR.featsOf=featsOf;
/* atributos depois dos i primeiros níveis */
function abAt(b,i){const a={};for(const k of AB)a[k]=+((b.base||{})[k])||10;const add=(k,v,max)=>{if(AB.includes(k))a[k]=Math.min(Math.max(max||20,a[k]),a[k]+(+v||0))};
 const bc=b.bc||{};for(const k in bc.asi||{})add(k,bc.asi[k]);
 const FS=CR.feats();
 const fa=(fo)=>{const f=FS[fo.f.id]||{};const mx=f.asiMax||20;if(f.asi2){for(const k in fo.f.aa||{})add(k,fo.f.aa[k],mx)}else if(fo.f.a&&(f.asi||[]).includes(fo.f.a))add(fo.f.a,1,mx);else if(f.asi&&f.asi.length===1)add(f.asi[0],1,mx)};
 for(const fo of featsOf(b))if(fo.tl<=i)fa(fo);
 for(const[j,l]of lcAll(b)){if(j>=i)continue;if(l.plus)add(l.plus,1);if(l.asi&&l.asi.mode!=='feat')for(const k in l.asi.a||{})add(k,l.asi.a[k])}
 return a}
CR.abAt=abAt;
/* conjuradores */
function casts(b){const{m,ord}=clsMap(b);const o=[];for(const c of ord){const sx=SUB[subOf(b,c)];const cast=C[c].cast||(sx&&sx.cast);if(cast&&m[c]>=cast.start)o.push({c,cast,k:m[c]})}return o}
CR.casts=casts;
const maxC=(cast,k)=>{if(!cast||k<cast.start)return 0;const t=cast.type;if(t==='full')return FULL[k].length;if(t==='half'||t==='art')return FULL[Math.ceil(k/2)].length;if(t==='third')return FULL[Math.ceil(k/3)].length;if(t==='pact')return Math.min(5,Math.ceil(k/2));return 0};
CR.maxC=maxC;
function slots(b){const all=casts(b);const cs=all.filter(x=>x.cast.type!=='pact');let sl=[];
 if(cs.length===1){const{cast:t,k}=cs[0];sl=t.type==='full'?FULL[k]:t.type==='third'?FULL[Math.ceil(k/3)]:FULL[Math.ceil(k/2)]}
 else if(cs.length>1){let cl=0;for(const{cast:t,k}of cs)cl+=t.type==='full'?k:t.type==='third'?Math.floor(k/3):Math.ceil(k/2);sl=FULL[Math.min(20,cl)]||[]}
 const pk=all.find(x=>x.cast.type==='pact');const pact=pk?{n:pk.k>=17?4:pk.k>=11?3:pk.k>=2?2:1,c:Math.min(5,Math.ceil(pk.k/2))}:null;
 return{sl:(sl||[]).slice(),pact}}
CR.slots=slots;
const LISTPT={Artificer:'Artífice',Bard:'Bardo',Cleric:'Clérigo',Druid:'Druida',Paladin:'Paladino',Ranger:'Patrulheiro',Sorcerer:'Feiticeiro',Warlock:'Bruxo',Wizard:'Mago'};
CR.listN=l=>EN()?l:(LISTPT[l]||l);
const clsWho=(b,c,k)=>CR.nm(C[c],b.g)+(k?' '+k:'');
/* grupos de escolha de magia, em ordem de nível total; cada um só libera quando os anteriores estão completos */
function spellGroups(b){const g=[];const tl=timeline(b);const FS=CR.feats();
 for(const fo of featsOf(b)){const f=FS[fo.f.id];if(!f||!f.spells)continue;const sp=f.spells;const t0=Math.max(1,fo.tl);const who=(EN()?'Feat: ':'Talento: ')+f.name;
  if(sp.lists){const lst=fo.f.list;if(!lst){g.push({key:fo.path+':list',tl:t0,who,type:'needlist',n:0,feat:fo});continue}
   g.push({key:fo.path+':cant',tl:t0,who,type:'cant',n:sp.cant,list:[lst],src:fo.path});g.push({key:fo.path+':lv1',tl:t0,who,type:'known',n:sp.lv1,list:[lst],exactC:1,maxC:1,src:fo.path})}
  else if(sp.lv1)g.push({key:fo.path+':lv1',tl:t0,who,type:'known',n:sp.lv1,list:null,exactC:1,maxC:1,school:sp.schools,fixed:sp.fixed,src:fo.path})}
 for(const t of tl){if(!t.c)continue;const cl=C[t.c];const sx=SUB[subOf(b,t.c)];const cast=cl.cast||(sx&&sx.cast);const who=clsWho(b,t.c,t.k);
  if(cast&&t.k>=cast.start){const mc=maxC(cast,t.k);
   if(cast.cant){const n=cast.cant[t.k]-(t.k>cast.start?cast.cant[t.k-1]:0);if(n>0)g.push({key:`${t.c}:${t.tl}:cant`,tl:t.tl,who,type:'cant',n,list:[cast.list],src:t.c,fixed:t.k===cast.start?cast.fixed:null})}
   if(cast.book){g.push({key:`${t.c}:${t.tl}:book`,tl:t.tl,who,type:'book',n:t.k===cast.start?cast.book[0]:cast.book[1],list:[cast.list],maxC:mc,src:t.c})}
   const n=cast.prep[t.k]-(t.k>cast.start?cast.prep[t.k-1]:0);
   if(n>0)g.push({key:`${t.c}:${t.tl}:prep`,tl:t.tl+.1,who,type:'prep',n,list:[cast.list],maxC:mc,src:t.c,book:!!cast.book})}
  const chs=[...(cl.ch||[]),...((sx&&sx.ch)||[])].filter(x=>x.lv===t.k);
  for(const x of chs){if(x.t==='secrets')g.push({key:`${t.c}:${t.tl}:secrets`,tl:t.tl,who,type:'known',n:x.n,list:x.lists,maxC:maxC(cast,t.k),src:t.c,tag:'secrets'});
   if(x.t==='arcanum')g.push({key:`${t.c}:${t.tl}:arcanum`,tl:t.tl,who,type:'known',n:1,list:[cl.cast.list],exactC:x.c,maxC:x.c,src:t.c,tag:'arcanum'})}}
 return g.sort((a,c)=>a.tl-c.tl)}
CR.spellGroups=spellGroups;
/* livro do mago até um nível total */
function bookOf(b,src,uptoTl){const s=new Set();for(const g of spellGroups(b))if(g.type==='book'&&g.src===src&&g.tl<=uptoTl)for(const id of(b.sp||{})[g.key]||[])s.add(id);return s}
function spellOk(b,grp,id){const{o,lists}=CR.spells();const x=o[id];if(!x)return false;
 if(grp.type==='cant'){if(x.c!==0)return false}else{if(x.c<1)return false;if(grp.exactC?x.c!==grp.exactC:x.c>grp.maxC)return false}
 if(grp.type==='prep'&&grp.book)return bookOf(b,grp.src,Math.floor(grp.tl)).has(id);
 if(grp.list&&!grp.list.some(l=>lists[l]&&lists[l].has(id)))return false;
 if(grp.school&&!grp.school.includes(x.school))return false;
 if(grp.ritual&&!x.ritual)return false;
 return true}
CR.spellOk=spellOk;
function spellState(b){const gs=spellGroups(b);const sp=b.sp||{};const out=[];let blockTl=null;const seen={};
 for(const g of gs){const open=blockTl==null||g.tl<=blockTl;
  let picks=(sp[g.key]||[]).filter(id=>spellOk(b,g,id));
  const sk=g.src+':'+(g.type==='book'?'book':g.type==='prep'&&g.book?'prep':'k');seen[sk]=seen[sk]||new Set();
  picks=picks.filter(id=>{if(seen[sk].has(id))return false;seen[sk].add(id);return true});
  const fixed=(g.fixed||[]).filter(f=>!picks.includes(f));picks=picks.slice(0,g.n-(g.type==='cant'?fixed.length:0));
  const need=g.type==='needlist'?1:g.n-(g.type==='cant'?fixed.length:0);const done=g.type==='needlist'?false:picks.length>=need;
  out.push({...g,picks,fixedList:fixed,need,done,open});
  if(!done&&blockTl==null)blockTl=g.tl}
 return out}
CR.spellState=spellState;

/* escolhas por nível (passo Evolução) */
function levelChoices(b){const out=[];const tl=timeline(b);
 for(const t of tl){const L=[];const cl=t.c&&C[t.c];if(!cl){out.push({...t,L});continue}
  if(cl){if(t.k===1&&t.i>0){const mc=cl.mc;if(mc.skill)L.push({t:'mcskill',n:mc.skill[0],from:mc.skill[1]});if(mc.toolPick)L.push({t:'toolpick',n:mc.toolPick[0],grp:mc.toolPick[1],mc:1})}
   if(t.k===cl.sub)L.push({t:'sub'});
   for(const[lv,n]of cl.mastery||[]){if(lv!==t.k)continue;const prev=(cl.mastery.filter(x=>x[0]<lv).pop()||[0,0])[1];L.push({t:'mastery',n:n-prev})}
   const sx=SUB[subOf(b,t.c)];
   for(const x of[...(cl.ch||[]),...((sx&&sx.ch)||[])])if(x.lv===t.k&&!['secrets','arcanum'].includes(x.t))L.push({...x});
   if((cl.extraAsi||[]).includes(t.k))L.push({t:'asi'})}
  if(has(F)&&HOUSE.featLv.includes(t.tl))L.push({t:'feat'});
  if(HOUSE.plusLv.includes(t.tl))L.push({t:'plus'});
  if(t.i>0)L.push({t:'hp'});
  out.push({...t,L})}
 return out}
CR.levelChoices=levelChoices;

/* proficiências */
function profs(b){const{ord}=clsMap(b);const c0=ord[0];const{r}=race(b);const bg=CR.bg(b.bg)||{};const bc=b.bc||{},rc=b.rc||{},cc=b.cc||{};const FS=CR.feats();
 const sk={},src={};const addS=(k,w)=>{if(SK[k]&&!sk[k]){sk[k]=1;src[k]=w}};
 for(const k of rc.sk||[])addS(k,'Espécie');
 if(c0)for(const k of(cc[c0]||{}).sk||[])addS(k,'Classe');
 const rep=new Set(CR.bgOverlap(b));for(const k of bg.sk||[])if(!rep.has(k))addS(k,'Antecedente');for(const k of bc.rep||[])addS(k,'Antecedente');
 for(const fo of featsOf(b))for(const k of fo.f.sk||[])addS(k,'Talento');
 const lcs=lcAll(b).filter(([j])=>j<(b.levels||[]).length);
 for(const[,l]of lcs){for(const k of l.mcsk||[])addS(k,'Multiclasse');for(const k of l.skillpick||[])addS(k,'Classe')}
 for(const c of ord){const sx=SUB[subOf(b,c)];for(const k of(sx&&sx.sk)||[])addS(k,'Subclasse')}
 if(featsOf(b).some(x=>(FS[x.f.id]||{}).allSkills))for(const k of ALLSK)addS(k,'Talento');
 const ex={};for(const[,l]of lcs)for(const k of l.expert||[])ex[k]=1;
 for(const fo of featsOf(b)){if(fo.f.ex)ex[fo.f.ex]=1;const f=FS[fo.f.id]||{};if(f.expertOpt&&fo.f.obs){if(sk[fo.f.obs])ex[fo.f.obs]=1;else addS(fo.f.obs,'Talento')}}
 const sv=new Set(c0?C[c0].sv:[]);for(const fo of featsOf(b)){const f=FS[fo.f.id]||{};if(f.save&&fo.f.a)sv.add(fo.f.a)}
 const arm=new Set(String(c0?C[c0].arm:'').split(''));for(const c of ord.slice(1))for(const x of(C[c].mc.arm||''))arm.add(x);
 const wpn=new Set(c0?C[c0].wpn:[]);for(const c of ord.slice(1))for(const x of C[c].mc.wpn||[])wpn.add(x);
 for(const c of ord){const sx=SUB[subOf(b,c)];if(sx&&sx.arm)for(const x of sx.arm)arm.add(x);if(sx&&sx.wpn)sx.wpn.forEach(x=>wpn.add(x))}
 for(const fo of featsOf(b)){const gr=(FS[fo.f.id]||{}).grant;if(gr&&gr.arm)for(const x of gr.arm)arm.add(x);if(gr&&gr.wpn)gr.wpn.forEach(x=>wpn.add(x))}
 arm.delete('');
 const tools=[];const addT=t=>{if(t&&!tools.includes(t))tools.push(t)};
 if(c0){(C[c0].tools||[]).forEach(addT);((cc[c0]||{}).tools||[]).forEach(addT)}
 for(const c of ord.slice(1))(C[c].mc.tools||[]).forEach(addT);
 for(const c of ord){const sx=SUB[subOf(b,c)];((sx&&sx.tools)||[]).forEach(addT)}
 for(const[,l]of lcs)(l.tools||[]).forEach(addT);
 if(bg.tool)addT(bg.tool);(bc.tools||[]).forEach(addT);(rc.tools||[]).forEach(addT);
 for(const fo of featsOf(b))(fo.f.tools||[]).forEach(addT);
 const langs=[];const addL=l=>{if(l&&!langs.includes(l))langs.push(l)};((r&&r.lang)||[]).forEach(addL);(rc.lang||[]).forEach(addL);for(const[,l]of lcs)(l.langs||[]).forEach(addL);
 return{sk,src,ex,sv,arm,wpn,tools,langs}}
CR.profs=profs;
const wProf=(P,w)=>P.wpn.has(w.cat)||P.wpn.has(w.id);
CR.wProf=wProf;
CR.masteries=b=>{const s=new Set();for(const[j,l]of lcAll(b))if(j<(b.levels||[]).length)(l.mastery||[]).forEach(x=>s.add(x));return s};

/* ficha calculada */
CR.derive=function(b){b=b||{};const g=b.g||'m';const{m,ord}=clsMap(b);const lvl=has(C)?(b.levels||[]).filter(l=>l&&C[l.c]).length:(b.levels||[]).length;const{r,s}=race(b);const bg=CR.bg(b.bg);
 const ab=abAt(b,lvl);const M={};for(const k of AB)M[k]=mod(ab[k]);const pb=2+Math.floor((Math.max(1,lvl)-1)/4);const P=profs(b);const fos=featsOf(b);const FS=CR.feats();const ff=fos.map(x=>FS[x.f.id]).filter(Boolean);
 const raceN=s&&R[b.race].subName!==0?CR.nm(s,g):r?CR.nm(r,g):'';
 const clsN=ord.map(c=>({c,n:CR.nm(C[c],g),lv:m[c],sub:CR.subName(c,subOf(b,c))}));
 const bgN=bg?CR.bgName(b.bg,g):'';
 /* PV */
 let hp=0;const hpRows=[];
 timeline(b).forEach(t=>{if(!t.c)return;const hd=C[t.c].hd;const L=b.levels[t.i]||{};const v=t.i===0?hd:(L.hpMode==='roll'&&L.hp!=null?+L.hp:hd/2+1);hp+=Math.max(1,v+M.CON);hpRows.push({tl:t.tl,c:t.c,v,con:M.CON})});
 const extra=[];
 if(r&&r.hpPer){hp+=lvl*r.hpPer;extra.push(`+${lvl} (${CR.nm(r,g)})`)}
 for(const f of ff)if(f.hpPer){hp+=f.hpPer*lvl;extra.push(`+${f.hpPer*lvl} (${f.name})`)}
 for(const c of ord){const sx=SUB[subOf(b,c)];if(sx&&sx.hpPer){hp+=sx.hpPer*m[c];extra.push(`+${sx.hpPer*m[c]} (${sx.name})`)}}
 /* sem regras de classe não há dado de vida: usa os mesmos 10 PV da criação rápida */
 if(!has(C)){hp=10;extra.push('provisório, sem regras de classe')}
 /* CA */
 const eq=b.eq||{};const worn=CR.armors().find(a=>a.id===eq.armor&&a.k!=='S');const shd=CR.armors().find(a=>a.k==='S');const shield=!!(eq.shield&&shd);
 const opts=[];
 if(worn)opts.push([worn.ac+(worn.dex===99?M.DES:Math.min(M.DES,worn.dex)),worn.n]);
 else{opts.push([10+M.DES,EN()?'Unarmored':'Sem armadura']);for(const c of ord){const u=C[c].unarmored,na=(SUB[subOf(b,c)]||{}).natAC;if(u)opts.push([10+M.DES+M[u],(EN()?'Unarmored':'Sem armadura')+' ('+CR.nm(C[c],g)+')']);if(na)opts.push([10+M.DES+M[na],SUB[subOf(b,c)].name])}}
 opts.sort((a,c)=>c[0]-a[0]);let ac=opts[0][0],acW=opts[0][1];if(shield){ac+=shd.ac;acW+=EN()?' + shield':' + escudo'}
 if(r&&r.acBonus){ac+=r.acBonus;acW+=' + '+CR.nm(r,g)}
 if(worn)for(const f of ff)if(f.acArmor){ac+=f.acArmor;acW+=' + '+f.name}
 /* deslocamento */
 let sp=(s&&s.sp)||(r&&r.sp)||9;
 if(worn&&worn.str&&ab.FOR<worn.str)sp=Math.max(0,sp-3);
 /* perícias */
 const skills=ALLSK.map(k=>{const a=SK[k][1];const p=P.sk[k]?1:0,e=P.ex[k]&&p?1:0;return{k,n:CR.skN(k),a,p,e,src:P.src[k]||'',v:M[a]+(e?2*pb:p?pb:0)}});
 const saves=AB.map(k=>({k,p:P.sv.has(k),v:M[k]+(P.sv.has(k)?pb:0)}));
 const passive=10+skills.find(x=>x.k==='perc').v;
 const init=M.DES+(ff.some(f=>f.init==='pb')?pb:0);
 /* ataques */
 const ms=CR.masteries(b);
 const atk=(eq.weapons||[]).map(id=>CR.weapons().find(w=>w.id===id)).filter(Boolean).map(w=>{const fin=/Finesse/.test(w.props);const am=w.rng?M.DES:fin?Math.max(M.FOR,M.DES):M.FOR;const prof=wProf(P,w);
  return{n:w.n,id:w.id,bonus:am+(prof?pb:0),prof,dmg:`${w.dmg}${am?sg(am):''}`,ty:CR.dtyN(w.ty),props:CR.propN(w.props),mastery:ms.has(w.id)?CR.mastN(w.mastery):''}});
 /* magia */
 const cs=casts(b);const spc=cs.map(k=>{const a=k.cast.ab;return{c:k.c,n:CR.nm(C[k.c],g),ab:a,dc:8+pb+M[a],atk:pb+M[a]}});
 const raceSp=[];const rsp=[...((r&&r.spells)||[]),...((s&&s.spells)||[])];const rab=(r&&r.spAb)||(b.rc||{}).spAb||'';
 for(const[l,id]of rsp)if(Math.max(1,lvl)>=l)raceSp.push({id,lv:l,ab:rab});
 const sl=slots(b);const sps=spellState(b);
 /* riqueza (Regra da Casa 07) */
 const c0=ord[0];const C0=C[c0];const cc0=(b.cc||{})[c0]||{};const opt=C0&&cc0.pack&&C0.eq[cc0.pack];
 const goldC=opt?opt.gp:0;const band=(bg&&bg.band)||'Regular';const bp=(b.bc||{}).pack;const goldB=bg?(bp==='A'?bg.goldA:bp==='B'?HOUSE.bgGold:0):0;
 const extraW=lvl>=2?Math.round(HOUSE.wealth[Math.min(20,lvl)]*HOUSE.bands[band]):0;
 const spent=(eq.buy||[]).reduce((a,x)=>a+(+x.cost||0)*(+x.q||1),0);
 const gold={cls:goldC,bg:goldB,extra:extraW,band,spent,total:Math.round((goldC+goldB+extraW-spent)*100)/100};
 const sz=(b.rc||{}).size||((r&&r.sz)==='P'?'P':'M');const size=r?(EN()?{M:'Medium',P:'Small'}:{M:'Médio',P:'Pequeno'})[sz]:'';
 return{g,lvl,ab,M,pb,P,raceN,clsN,bgN,clsTxt:clsN.map(x=>x.n+(ord.length>1?' '+x.lv:'')).join(' / '),hp:Math.max(1,hp),hpRows,hpExtra:extra,ac,acW,sp,skills,saves,passive,init,atk,spc,raceSp,slots:sl,spells:sps,gold,size,dv:(s&&s.dv)||(r&&r.dv)||0,worn,shield,hd:ord.map(c=>m[c]+'d'+C[c].hd).join(' + ')}};

/* pendências: o que falta em cada passo */
CR.pending=function(b){const P={};const add=(st,msg)=>(P[st]=P[st]||[]).push(msg);const d=CR.derive(b);const{r,s}=race(b);const bg=CR.bg(b.bg);const{ord}=clsMap(b);const cc=b.cc||{},rc=b.rc||{},bc=b.bc||{};
 if(!b.g)add('inicio','Escolha o gênero.');
 if(!r){if(has(R))add('raca','Escolha a espécie.')}else{
  if(r.sub&&!s)add('raca',`Escolha: ${r.subN}.`);
  if(r.skPick&&(rc.sk||[]).length<r.skPick[0])add('raca',`Escolha ${r.skPick[0]} ${pl(r.skPick[0],'perícia','perícias')} da espécie.`);
  if(r.langPick&&(rc.lang||[]).length<r.langPick)add('raca',`Escolha ${r.langPick} ${pl(r.langPick,'idioma','idiomas')}.`);
  if(r.toolPick&&(rc.tools||[]).length<r.toolPick[0])add('raca','Escolha a ferramenta da espécie.');
  if(r.dragon&&rc.dragon==null)add('raca','Escolha o ancestral dracônico.');
  if(r.spAbPick&&!rc.spAb)add('raca','Escolha o atributo de conjuração das magias da espécie.');
  if(r.sz==='MP'&&!rc.size)add('raca','Escolha o tamanho.');
  if(r.feat&&has(F)&&!(rc.feat&&rc.feat.id))add('raca','Escolha o talento de origem da espécie.')}
 const c0=ord[0];if(!c0){if(has(C))add('classe','Escolha a classe.')}else{const cs=cc[c0]||{};const c=C[c0];
  if((cs.sk||[]).length<c.sk[0])add('classe',`Escolha ${c.sk[0]} ${pl(c.sk[0],'perícia','perícias')} da classe.`);
  if(c.toolPick&&(cs.tools||[]).length<c.toolPick[0])add('classe',`Escolha ${c.toolPick[0]} ${pl(c.toolPick[0],'ferramenta ou instrumento','ferramentas ou instrumentos')}.`);
  for(const t of timeline(b)){if(t.i===0||!t.c||t.k!==1)continue;const why=CR.mcBlock(b,t);if(why)add('classe',`Nível ${t.tl}: ${why}`)}}
 if(!bg){if(has(B))add('antecedente','Escolha o antecedente.')}else{
  if(bg.toolPick&&(bc.tools||[]).length<bg.toolPick[0])add('antecedente','Escolha a ferramenta do antecedente.');
  const rep=CR.bgOverlap(b);if(rep.length&&(bc.rep||[]).length<rep.length)add('antecedente',`Escolha ${rep.length} ${pl(rep.length,'perícia','perícias')} no lugar das repetidas.`);
  const mode=bc.asiMode||'21';if(mode==='21'&&Object.keys(bc.asi||{}).length<2)add('antecedente','Escolha os atributos que recebem +2 e +1.');
  if(has(F)&&!(bc.feat&&bc.feat.id))add('antecedente','Escolha o talento de origem.')}
 const bs=CR.baseCheck(b.base);if(bs)add('atributos',bs);
 for(const fo of featsOf(b)){const st=fo.path.startsWith('lc')?'evolucao':fo.path.startsWith('bc')?'antecedente':'raca';for(const x of CR.featMissing(b,fo))add(st,`${featName(fo.f.id)}: ${x}.`);const bad=CR.featBlock(b,fo.f.id,Math.max(0,fo.tl-1),fo.path);if(bad)add(st,`${featName(fo.f.id)}: ${bad}`)}
 for(const t of levelChoices(b)){const l=(b.lc||{})[t.i]||{};for(const x of t.L){const miss=CR.choiceMissing(b,t,x,l);if(miss)add('evolucao',`Nível ${t.tl}: ${miss}`)}}
 for(const g of d.spells)if(g.type==='needlist')add('magias',`${g.who}: escolha a lista de magias do talento.`);else if(!g.done){const n=g.need-g.picks.length;add('magias',`${g.who}: escolha ${n} ${g.type==='cant'?pl(n,'truque','truques'):pl(n,'magia','magias')}.`)}
 if(c0&&has(C[c0].eq||{})&&!(cc[c0]||{}).pack)add('equipamento','Escolha a opção de equipamento da classe.');
 if(bg&&!bc.pack)add('equipamento','Escolha a opção de equipamento do antecedente.');
 if(d.gold.total<0)add('equipamento','As compras passam do ouro disponível.');
 if(d.worn&&!d.P.arm.has(d.worn.k))add('equipamento','Você não tem treino com a armadura vestida.');
 if(d.shield&&!d.P.arm.has('S'))add('equipamento','Você não tem treino com escudo.');
 return P};
/* multiclasse: requisitos da classe nova e da(s) atual(is), em C[classe].mc */
CR.mcBlock=(b,t)=>{const a=abAt(b,t.i);const ok=c=>{const mc=C[c].mc;const all=l=>l.every(([k,v])=>a[k]>=v);return all(mc.req)||(mc.alt&&all(mc.alt))};
 const before=new Set(timeline(b).filter(x=>x.i<t.i&&x.c).map(x=>x.c));const bad=[t.c,...before].filter(c=>!ok(c));
 return bad.length?`a multiclasse pede ${bad.map(c=>CR.nm(C[c],b.g)+' ('+C[c].mc.req.map(([k,v])=>CR.abN(k)+' '+v).join(' e ')+(C[c].mc.alt?' ou '+C[c].mc.alt.map(([k,v])=>CR.abN(k)+' '+v).join(' e '):'')+')').join(', ')}.`:''};
CR.bgOverlap=b=>{const bg=CR.bg(b.bg);if(!bg)return[];const{ord}=clsMap(b);const have=new Set([...((b.rc||{}).sk||[]),...(ord[0]?(((b.cc||{})[ord[0]]||{}).sk||[]):[])]);return(bg.sk||[]).filter(k=>have.has(k))};
CR.baseCheck=base=>{base=base||{};const v=AB.map(k=>+base[k]||10);if(v.some(x=>x>HOUSE.base.max))return`Nenhum valor-base passa de ${HOUSE.base.max}.`;
 const n9=v.filter(x=>x===9).length,n8=v.filter(x=>x===8).length;if(v.some(x=>x<8))return'Nenhum valor-base fica abaixo de 8.';
 if(n8>1)return'Só um atributo pode ficar em 8.';if(n8&&n9)return'Não dá para ter um atributo em 8 e outro em 9.';if(n9>2)return'No máximo dois atributos em 9.';
 const bud=HOUSE.base.cases.find(([a,c])=>a===n9&&c===n8)[2];const sum=v.reduce((a,x)=>a+x,0);if(sum!==bud)return`A soma dos valores-base precisa ser ${bud} (agora é ${sum}).`;return''};
CR.budget=base=>{const v=AB.map(k=>+((base||{})[k])||10);const n9=v.filter(x=>x===9).length,n8=v.filter(x=>x===8).length;const c=HOUSE.base.cases.find(([a,c2])=>a===n9&&c2===n8);return{bud:c?c[2]:null,sum:v.reduce((a,x)=>a+x,0)}};
/* o que falta dentro de um talento escolhido */
CR.featMissing=(b,fo)=>{const f=CR.feats()[fo.f.id];if(!f)return[];const x=fo.f;const out=[];
 if(f.asi2){const t=Object.values(x.aa||{}).reduce((a,v)=>a+v,0);if(t<2)out.push('escolha onde vão os +2 de atributo')}
 else if(f.asi&&f.asi.length>1&&!x.a)out.push('escolha o atributo que recebe +1');
 if(f.skPick&&(x.sk||[]).length<f.skPick)out.push(`escolha ${f.skPick} ${pl(f.skPick,'perícia','perícias')}`);
 if(f.expert&&!x.ex)out.push('escolha a perícia com especialização');
 if(f.expertOpt&&!x.obs)out.push('escolha a perícia');
 if(f.tools&&(x.tools||[]).length<f.tools[0])out.push(`escolha ${f.tools[0]} ${pl(f.tools[0],'ferramenta','ferramentas')}`);
 if(f.spells&&f.spells.lists&&!x.list)out.push('escolha a lista de magias');
 if(f.spAbPick&&!x.spAb)out.push('escolha o atributo de conjuração');
 return out};
/* talento: pré-requisito não cumprido (texto) ou '' */
CR.featBlock=(b,id,i,path)=>{const f=CR.feats()[id];if(!f)return'não está nas regras.';const P=f.P||{};const tl=i+1;
 const origin=path==='bc.feat'||path==='rc.feat';const style=/\.style$/.test(path||'');
 if(origin){if(!['Origin','Dragonmark'].includes(f.cat))return'não é talento de origem.'}
 else if(style){if(f.cat!=='Fighting Style')return'não é estilo de luta.'}

 if(f.cat==='Epic Boon'&&tl<19)return'pede nível 19.';
 if(P.lv&&tl<P.lv)return`pede nível ${P.lv}.`;
 if(P.ab){const a=abAt(b,i);if(!P.ab.some(k=>a[k]>=P.abv))return`pede ${P.ab.map(CR.abN).join(' ou ')} ${P.abv}.`}
 const Pr=profs(b);
 if(P.arm&&!Pr.arm.has(P.arm))return'pede treino com '+({L:'armaduras leves',M:'armaduras médias',H:'armaduras pesadas',S:'escudos'}[P.arm])+'.';
 if(P.cast&&!casts(b).length)return'pede a característica Conjuração ou Magia de Pacto.';
 if(P.style&&!style&&!levelChoices(b).some(t=>t.tl<=tl&&t.L.some(x=>x.t==='style')))return'pede a característica Estilo de Luta.';
 const others=featsOf(b).filter(x=>x.path!==path);
 if(P.featId&&!others.some(x=>x.f.id===P.featId))return`pede o talento ${P.feat}.`;
 const baseMark=g=>g&&g.cat==='Dragonmark'&&!g.P.featId;
 if(baseMark(f)&&others.some(x=>baseMark(CR.feats()[x.f.id])))return'só pode ter um talento de marca do dragão.';
 if(!f.repeat&&others.some(x=>x.f.id===id))return'já foi escolhido.';
 return''};
/* o que falta numa escolha de nível */
CR.choiceMissing=(b,t,x,l)=>{const n=x.n||1;const has=k=>(l[k]||[]).length>=n;switch(x.t){
 case'sub':return subOf(b,t.c)?'':'escolha a subclasse.';
 case'feat':return l.feat&&l.feat.id?'':'escolha o talento da progressão universal.';
 case'plus':return l.plus?'':'escolha o atributo que recebe +1.';
 case'asi':return l.asi&&((l.asi.mode==='feat'&&l.asi.f&&l.asi.f.id)||(l.asi.mode!=='feat'&&Object.values(l.asi.a||{}).reduce((a,v)=>a+v,0)===2))?'':'escolha a melhoria de atributo (ou um talento).';
 case'style':return l.style?'':'escolha o estilo de luta.';
 case'order':return l.order?'':'escolha a ordem.';
 case'opt':return l.opt?'':'escolha a opção da característica.';
 case'mastery':return has('mastery')?'':`escolha ${n} ${pl(n,'arma','armas')} para a maestria.`;
 case'expert':return has('expert')?'':`escolha ${n} ${pl(n,'perícia','perícias')} para especialização.`;
 case'langs':return has('langs')?'':`escolha ${n} ${pl(n,'idioma','idiomas')}.`;
 case'meta':return has('meta')?'':`escolha ${n} ${pl(n,'opção','opções')} de metamagia.`;
 case'invoc':return has('invoc')?'':`escolha ${n} ${pl(n,'invocação','invocações')}.`;
 case'plans':return has('plans')?'':`escolha ${n} ${pl(n,'plano','planos')} de item mágico.`;
 case'maneuver':return has('maneuver')?'':`escolha ${n} ${pl(n,'manobra','manobras')}.`;
 case'mcskill':return(l.mcsk||[]).length>=n?'':'escolha a perícia da multiclasse.';
 case'toolpick':return has('tools')?'':`escolha ${n} ${pl(n,'ferramenta','ferramentas')}.`;
 case'skillpick':return has('skillpick')?'':`escolha ${n} ${pl(n,'perícia','perícias')}.`;
 case'hp':{const L=b.levels[t.i]||{};return L.hpMode&&(L.hpMode!=='roll'||L.hp!=null)?'':'escolha como somar os pontos de vida.'}
 default:return''}};

/* diferenças entre duas versões da ficha (para o histórico do mestre) */
CR.diff=function(oldC,newC){const out=[];const o=oldC||{},n=newC||{};const ob=o.b&&o.b.v===CR.V?o.b:null,nb=n.b&&n.b.v===CR.V?n.b:null;
 const f=(l,a,c)=>{a=a??'';c=c??'';if(String(a)!==String(c))out.push(`${l}: ${a===''?'—':a} → ${c===''?'—':c}`)};
 f('Nome',o.name,n.name);if(o.img!==n.img)out.push(n.img?'Trocou o retrato':'Removeu o retrato');
 f('Espécie',o.race,n.race);f('Classe',o.cls,n.cls);f('Nível',o.level,n.level);f('Antecedente',o.bgN,n.bgN);
 for(const k of AB)f(k,o[k],n[k]);f('PV máximos',o.hpMax,n.hpMax);f('PV atuais',o.hp,n.hp);f('CA',o.ca,n.ca);
 f('Perícias',o.skills,n.skills);f('Status',o.status,n.status);
 if(ob||nb){const ls=x=>{x=x||{};const t=[];const an=CR.annex();const nmA=(k,v)=>((an[k]||[]).find(y=>y.id===v)||{}).n||v;
   for(const fo of featsOf(x))t.push('Talento '+featName(fo.f.id));
   {const O=CR.spells().o;for(const v of Object.values(x.sp||{}))for(const id of v)t.push('Magia '+((O[id]||{}).n||id))}
   for(const[,l]of lcAll(x)){if(l.plus)t.push('+1 em '+l.plus);if(l.order)t.push('Ordem: '+l.order);if(l.opt)t.push('Opção: '+l.opt);
    for(const k of l.expert||[])t.push('Especialização: '+CR.skN(k));for(const k of l.mastery||[])t.push('Maestria: '+k);for(const k of l.langs||[])t.push('Idioma: '+k);
    for(const[k,a]of[['meta','metamagic'],['invoc','invocations'],['maneuver','maneuvers'],['plans','plans']])for(const v of l[k]||[])t.push(({meta:'Metamagia',invoc:'Invocação',maneuver:'Manobra',plans:'Plano'})[k]+': '+nmA(a,v))}
   const e=x.eq||{};for(const id of e.weapons||[])t.push('Arma '+id);if(e.armor)t.push('Armadura '+e.armor);if(e.shield)t.push('Escudo');for(const p of e.buy||[])t.push('Compra '+p.n+' x'+(p.q||1));return t};
  const A=ls(ob),Bx=ls(nb);for(const x of Bx.filter(x=>!A.includes(x)))out.push('Adicionou '+x);for(const x of A.filter(x=>!Bx.includes(x)))out.push('Removeu '+x);
  const DL={story:'História',looks:'Aparência',pers:'Traços de personalidade',ideal:'Ideais',bond:'Vínculos',flaw:'Defeitos',align:'Tendência',faith:'Fé',age:'Idade',height:'Altura',weight:'Peso',eyes:'Olhos',hair:'Cabelo',skin:'Pele',inv:'Outros itens'};
  for(const k of Object.keys(DL)){const a=((ob||{}).det||{})[k]||'',c=((nb||{}).det||{})[k]||'';if(a!==c)out.push(`${DL[k]}: ${a.length>60||c.length>60?'texto alterado':`${a||'—'} → ${c||'—'}`}`)}
  const GN={m:'Homem',f:'Mulher',n:'Outro'};f('Gênero',GN[(ob||{}).g]||'',GN[(nb||{}).g]||'')}
 else{f('Itens',o.inv,n.inv);f('Anotações',o.notes,n.notes);f('Conceito',o.concept,n.concept)}
 return out.slice(0,200)};
})();
