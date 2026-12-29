/* Motor da criação de personagem (D&D 2024: Player's Handbook 2024 + Artífice de Eberron).
   O texto das regras vem da Biblioteca (itens importados, Firestore hub_pub, só a mesa lê); os números
   e as escolhas ficam em criacao-dados.js. Ordem de precedência: Regras da Casa > dados estruturados > texto. */
(function(){
'use strict';
const D=window.CRD;const{AB,ABN,ABEN,SK,ALLSK,C,FPT,SUBX,R,B,F,HOUSE,FULL,WEAP,ARM,TOOLS,LANGS,RARE,MASTERY,DTY,SPAB}=D;
const pl=(n,a,b)=>(+n===1?a:b);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase().trim();
const cap=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
const mod=v=>Math.floor(((+v||10)-10)/2);
const sg=n=>(n>=0?'+':'')+n;
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const GI={m:0,f:1,n:2};
const EN=()=>!!(window.I18N&&I18N.en);
const CR=window.CR={D,esc,norm,cap,mod,sg,pl,EN,V:2};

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
const PROP={Range:'alcance','Two-Handed':'Duas Mãos','unless mounted':'exceto montado',Light:'Leve',Finesse:'Acuidade',Thrown:'Arremesso',Versatile:'Versátil',Heavy:'Pesada',Reach:'Alcance',Ammunition:'Munição',Loading:'Recarga',Arrow:'Flecha',Bolt:'Virote',Bullet:'Bala',Needle:'Agulha'};
CR.propN=t=>EN()?t:String(t||'').replace(/Two-Handed|unless mounted|Light|Finesse|Thrown|Versatile|Heavy|Reach|Ammunition|Loading|Arrow|Bolt|Bullet|Needle|Range/g,k=>PROP[k]);
/* itens dos pacotes: armas e armaduras conhecidas aparecem em português */
/* itens dos kits iniciais que não vêm dos módulos, e o complemento entre parênteses (pedido do Rafael, 2026-12-28) */
const KITPT={'arrows':'Flecha','quiver':'Aljava','shield':'Escudo','robe':'Manto','spellbook':'Grimório','book':'Livro','holy symbol':'Símbolo Sagrado','druidic focus':'Foco Druídico','arcane focus':'Foco Arcano','musical instrument':'Instrumento Musical',"artisan's tools or musical instrument":'Ferramentas de Artesão ou Instrumento Musical',
 "thieves' tools":'Ferramentas de Ladrão',"tinker's tools":'Ferramentas de Funileiro','herbalism kit':'Kit de Herbalismo',"burglar's pack":'Pacote de Assaltante',"dungeoneer's pack":'Pacote de Explorador de Masmorras',"entertainer's pack":'Pacote de Artista',"explorer's pack":'Pacote de Explorador',"priest's pack":'Pacote de Sacerdote',"scholar's pack":'Pacote de Estudioso',
 'quarterstaff':'Bordão','sprig of mistletoe':'ramo de visco','crystal':'cristal','orb':'orbe','occult lore':'saber oculto'};
const eslug=e=>e.id||norm(e.item).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
CR.itemN=t=>{if(EN())return t;const par=String(t).match(/^(.+?) \(([^)]+)\)$/);if(par){const d=CR.itemN(par[2]);return CR.itemN(par[1])+' ('+d+')'}
 const m=String(t).match(/^(?:(\d+) )?(.+)$/);const q=m[1],n=m[2];const x=[...WEAP,...ARM].find(y=>y.en===n||(q&&y.en+'s'===n)||(q&&y.en.replace(/f$/,'ves')===n));if(x)return x.pt+(q?' ×'+q:'');const k=ITEMPT[norm(n)]||ITEMPT[norm(n.replace(/s$/,''))]||KITPT[norm(n)];return k?k+(q?' ×'+q:''):t};
const ITEMPT={};

/* ---------- carregamento: tudo vem da Biblioteca (itens importados, Firestore hub_pub) e dos módulos do repositório ----------
   Os leitores de regras usam o texto em inglês (formato estável); a tela mostra o idioma escolhido. */
const CATS={species:'Raças',classes:'Classes',subclasses:'Subclasses',backgrounds:'Antecedentes',feats:'Talentos',spells:'Magias',weapons:'Armas',armors:'Armaduras',advgear:'Equipamentos de Aventura',tools:'Ferramentas',poisons:'Venenos',mounts:'Montarias e Veículos',magic:'Itens Mágicos'};
const FILES={house:'regras-da-casa',rgear:['equipamentos-de-aventura','adventuring-gear'],rtools:['ferramentas','tools'],rlang:['idiomas','languages']};
const MODS={all:[...Object.keys(CATS),...Object.keys(FILES)]};
/* o assistente só desenha com tudo carregado (catalogs() monta armas, armaduras e idiomas) */
MODS.base=MODS.all;MODS.spells=['spells'];MODS.gear=[];MODS.house=[];
CR.MODS=MODS;
const RAW={},ST={},X={};
CR.onload=null;
function lib_(cat){return firebase.firestore().collection('hub_pub').where('cat','==',cat).get().then(s=>{const docs=[];s.forEach(d=>docs.push(d.data()));docs.sort((a,b)=>(a.i||0)-(b.i||0));
 const out=[],seen=new Set();for(const d of docs)for(const x of JSON.parse(d.data||'[]'))if(!seen.has(x.k)){seen.add(x.k);out.push(x)}return out})}
const both=f=>Promise.all(['pt','en'].map((l,i)=>fetch(`regras/${l}/${f[i]}.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}))).then(([pt,en])=>({pt,en}));
function load(f){return CATS[f]?lib_(CATS[f]):f==='house'?I18N.json(FILES[f]):both(FILES[f])}
CR.need=fs=>{let ok=true;for(const f of fs){if(RAW[f])continue;ok=false;if(ST[f])continue;ST[f]='load';
 load(f).then(j=>{RAW[f]=j;ST[f]='ok';for(const k in X)delete X[k];if(MODS.all.every(k=>RAW[k]))catalogs()})
  .catch(e=>{console.error('criação',f,e);ST[f]=e&&e.code==='permission-denied'?'deny':'err'}).then(()=>{if(CR.onload)CR.onload()})}
 return ok};
/* '' se está tudo certo; senão 'deny' ou 'err' */
CR.failed=fs=>{for(const f of fs)if(['deny','err'].includes(ST[f]))return ST[f];return''};
CR.failMsg=w=>w==='deny'?'Só quem entrou na mesa pode ler as regras.':'Não consegui abrir as regras. Recarregue a página.';
CR.raw=f=>RAW[f];
/* as regras estão carregadas? (senão, PV e CA da ficha não são recalculados) */
CR.has=()=>MODS.all.every(f=>RAW[f]);
const memo=(k,fn)=>X[k]||(X[k]=fn());
const lib=(cat,k)=>`#biblioteca/${encodeURIComponent(cat)}/${encodeURIComponent('_imp~imp-'+k)}`;
CR.lib=lib;
const enName=x=>(x.en&&x.en.name)||x.name;
const enText=x=>(x.en&&x.en.text)||x.text||'';
const fv=(f,l)=>((f||[]).find(p=>p[0]===l)||[])[1]||'';
const enF=(x,l)=>fv((x.en&&x.en.f)||x.f,l);
const items=f=>RAW[f]||[];
const entry=(cat,x)=>({id:x.k,name:EN()?enName(x):x.name,md:EN()?enText(x):x.text,en:enText(x),enName:enName(x),src:'',lib:lib(cat,x.k)});
/* números de uma célula em português ou inglês: "1,4 kg" e "1.4 kg", "1.500 PO" e "1,500 GP" */
const GOLD=s=>{const m=String(s||'').match(/([\d.,]+)\s*(PO|PP|PC|PE|PL|GP|SP|CP|EP)\b/i);if(!m)return 0;return +m[1].replace(/[.,](?=\d{3}\b)/g,'').replace(',','.')*({po:1,gp:1,sp:.1,pc:.01,cp:.01,pe:.5,ep:.5,pl:10,pp:EN()?10:.1}[m[2].toLowerCase()])};
const goldEn=s=>{const m=String(s||'').match(/([\d,.]+)\s*(GP|SP|CP|PP|EP)\b/i);return m?+m[1].replace(/,/g,'')*({gp:1,sp:.1,cp:.01,pp:10,ep:.5}[m[2].toLowerCase()]):0};
CR.gold=goldEn;
const tables=md=>{const out=[];let cur=null,head='';for(const l of String(md||'').split('\n')){if(/^#{2,4} /.test(l)){head=l.replace(/^#+ /,'');cur=null}else if(l.startsWith('|')){if(!cur){cur={head,rows:[]};out.push(cur)}const c=l.split('|').slice(1,-1).map(s=>s.trim());if(!/^:?-+/.test(c[0]||''))cur.rows.push(c)}else cur=null}return out};
/* armas, armaduras, ferramentas e idiomas entram nas tabelas que o motor usa */
function catalogs(){
 const W=[];for(const x of items('weapons')){const et=tables(enText(x)),pt=tables(x.text);et.forEach((t,ti)=>{if(!/damage/i.test((t.rows[0]||[]).join(' ')))return;
  const cat=/martial/i.test(enName(x))?'marciais':'simples',rng=/ranged|distance/i.test(t.head)?1:0;
  const num=v=>(String(v).match(/[\d.,]+/)||[''])[0].replace(',','.');const sig=c=>[(c[1].match(/\d+d\d+|^\d+/)||[''])[0],(c[3]||'').length?num(c[4]):'',num(c[5])].join('|');
  const prows=((pt[ti]||{}).rows||[]).slice(1),used=new Set();
  for(const c of t.rows.slice(1)){const en=c[0].replace(/\*/g,'');const mast=c[3];let k=prows.findIndex((p,i)=>!used.has(i)&&sig(p)===sig(c)&&norm(p[3])===norm(MASTERY[mast]||mast));if(k<0)k=prows.findIndex((p,i)=>!used.has(i)&&sig(p)===sig(c));if(k>=0)used.add(k);
   const dm=c[1].match(/^(\S+)\s+(.*)$/)||[0,c[1],''];W.push({id:slug(en),en,pt:k>=0?prows[k][0].replace(/\*/g,''):en,cat,rng,dmg:dm[1],ty:dm[2],props:c[2],mastery:mast,cost:goldEn(c[5])})}})}
 if(W.length){WEAP.length=0;WEAP.push(...W)}
 const A=[];for(const x of items('armors')){const tp=enF(x,'Tipo');if(!tp)continue;const k=/^Light/i.test(tp)?'L':/^Medium/i.test(tp)?'M':/^Heavy/i.test(tp)?'H':/^Shield/i.test(tp)?'S':'';if(!k)continue;const ca=enF(x,'CA');
  A.push({id:String(x.k).replace(/-armor$/,''),en:enName(x),pt:x.name,k,ac:+(ca.match(/\d+/)||[0])[0],dex:k==='L'?99:k==='M'?2:0,str:+((x.en&&x.en.f||[]).map(p=>p[1]).join(' ').match(/Str (\d+)/)||[0,0])[1],stealth:(x.en&&x.en.f||[]).some(p=>p[1]==='Disadvantage')?1:0,cost:goldEn(((x.en&&x.en.f)||[]).map(p=>p[1]).find(v=>/ GP$/.test(v))||'')})}
 if(A.length){ARM.length=0;ARM.push(...A)}
 const T=RAW.rtools;if(T)for(const g in TOOLS)for(const t of TOOLS[g]){const e=(T.en.items||[]).find(y=>norm(y.item)===norm(t[0]));const p=e&&(T.pt.items||[]).find(y=>y.id===eslug(e));if(p)t[1]=p.item}
 Object.keys(TOOLPT).forEach(k=>delete TOOLPT[k]);Object.assign(TOOLPT,Object.fromEntries(Object.values(TOOLS).flat()));
 for(const r of[RAW.rgear,RAW.rtools])if(r)for(const e of r.en.items||[]){const p=(r.pt.items||[]).find(y=>y.id===eslug(e));if(p)ITEMPT[norm(e.item)]=p.item}
 for(const k of['advgear','armors'])for(const x of items(k))ITEMPT[norm(enName(x))]=x.name;
 const L=RAW.rlang;if(L){const all=(L.en.items||[]).map(e=>[e.item,((L.pt.items||[]).find(p=>p.id===(e.id||e.item.toLowerCase().replace(/\s+/g,'-')))||e).item]);if(all.length){LANGS.length=0;LANGS.push(...all);RARE.length=0;Object.assign(LANGPT,Object.fromEntries(all))}}
}
/* seções "### Level N: Nome": o nome em inglês identifica a característica; o texto e o título saem no idioma escolhido */
function lvSecs(md){const out=[];String(md||'').split(/\n(?=#{2,4} )/).forEach(p=>{const m=p.match(/^#{2,4} (?:Level|N[ií]vel) (\d+):\s*([^\n]+)/);if(m)out.push({lv:+m[1],n:m[2].trim(),md:p.replace(/^#{2,4} [^\n]*\n?/,'').trim()})});return out}
CR.lvSecs=lvSecs;
function secsOf(x){const en=lvSecs(enText(x)),pt=lvSecs(x.text);return en.map((s,i)=>{const p=pt.length===en.length?pt[i]:pt.find(q=>q.lv===s.lv&&pt.filter(r=>r.lv===s.lv).length===1&&en.filter(r=>r.lv===s.lv).length===1);if(p)FPT[s.n]=p.n;return{lv:s.lv,n:s.n,md:EN()||!p?s.md:p.md}})}
const skByEn=n=>{n=norm(n);return ALLSK.find(k=>norm(SK[k][2])===n)};
const abByEn=n=>{n=norm(n);return AB.find(k=>norm(ABEN[k])===n)};
CR.species=()=>memo('species',()=>{const it=items('species'),out=it.filter(x=>R[x.k]).map(x=>entry('Raças',x));const G=(window.RGsp||{}).SPNOVO||{};
 for(const k in G)if(R[k]&&!out.some(x=>x.id===k)&&(R[k].sub||[]).some(s=>it.some(x=>x.k===s.item)))out.push({id:k,name:G[k][0],md:G[k][EN()?2:1],en:G[k][2],enName:G[k][0],src:'',lib:lib('Raças',k)});return out});
/* texto da raça escolhida: o do subtipo, quando ele tem item próprio (o link abre a raça mãe) */
CR.speciesOf=b=>{const{s}=race(b);const x=s&&s.item&&items('species').find(y=>y.k===s.item);return x?{...entry('Raças',x),id:b.race,lib:lib('Raças',b.race)}:CR.species().find(y=>y.id===b.race)};
CR.classes=()=>memo('classes',()=>{const m={};for(const x of items('classes'))if(C[x.k])m[x.k]={...entry('Classes',x),secs:secsOf(x)};return m});
const clsId=n=>Object.keys(C).find(k=>norm(C[k].en)===norm(n));
const subId=x=>clsId(enF(x,'Classe'))+'-'+x.k;
CR.subclasses=c=>memo('sub:'+c,()=>items('subclasses').filter(x=>clsId(enF(x,'Classe'))===c).map(x=>({...entry('Subclasses',x),id:subId(x),secs:secsOf(x)})));
CR.subName=(c,id)=>{const s=CR.subclasses(c).find(x=>x.id===id);return s?s.name:''};
CR.bgs=()=>memo('bgs',()=>items('backgrounds').filter(x=>B[x.k]).map(x=>{
 const at=enF(x,'Atributos').split(/,\s*|\s+and\s+|\s+or\s+/).map(abByEn).filter(Boolean);
 const sk=enF(x,'Perícias').split(/,\s*|\s+and\s+/).map(skByEn).filter(Boolean);
 const fm=enF(x,'Talento').match(/^([^(]+?)\s*(?:\(([^)]+)\))?$/)||[];const fe=items('feats').find(f=>norm(enName(f))===norm(fm[1]));
 const tl=enF(x,'Ferramentas').replace(/[’]/g,"'");const tp=tl.match(/Choose one kind of (Artisan|Musical|Gaming)/i);
 const eqT=enF(x,'Equipamento')||(enText(x).match(/Equipment:?\*\*:?\s*([^\n]+)/)||[])[1]||'';const ea=eqT.match(/\(A\)\s*([^]*?);?\s*or\s*\(B\)/i);const eqA=ea?ea[1].replace(/[;,]\s*$/,'').trim():'';
 const re=/\(A\)\s*([^]*?);?\s*ou\s*\(B\)/i;const pm=String(((x.f||[]).find(p=>p[0]==='Equipamento')||[])[1]||'').match(re)||String(x.text).match(re);
 return{...entry('Antecedentes',x),n:B[x.k][0],band:B[x.k][1],at,sk,feat:fe?{id:fe.k,list:fm[2]||''}:null,
  tool:tp?null:tl,toolPick:tp?[1,{artisan:'art',musical:'mus',gaming:'jog'}[tp[1].toLowerCase()]]:null,eqA,eqAShow:EN()||!pm?eqA:pm[1].replace(/[;,]\s*$/,'').trim(),goldA:goldEn((eqA.match(/[\d,.]+\s*GP\s*$/i)||[''])[0])}}));
CR.bg=k=>CR.bgs().find(x=>x.id===k)||null;
CR.bgName=(k,g)=>{const x=CR.bg(k);if(!x)return'';return EN()?x.enName:gname(x.n,g)};
/* pré-requisitos dos talentos, a partir do texto em inglês */
const ABRE='(?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)';
const RACES=[[/half-?elf/i,'khoravar'],[/half-?orc/i,'orc'],[/elf|drow/i,'elf'],[/dwarf/i,'dwarf'],[/dragonborn/i,'dragonborn'],[/gnome/i,'gnome'],[/halfling/i,'halfling'],[/human/i,'human'],[/tiefling/i,'tiefling'],[/orc/i,'orc']];
function parsePre(t){t=String(t||'').replace(/[’]/g,"'");const P={};if(!t||t==='—')return P;
 const lv=t.match(/Level (\d+)\+/);if(lv)P.lv=+lv[1];
 const ab=t.match(new RegExp('('+ABRE+'(?:,? (?:or )?'+ABRE+')*) (?:(\\d+)\\+|score of (\\d+) or higher)'))||t.match(new RegExp('('+ABRE+'(?:,? (?:or )?'+ABRE+')*) (\\d+) or higher'));if(ab){P.ab=ab[1].split(/,\s*|\s+or\s+/).map(abByEn).filter(Boolean);P.abv=+(ab[2]||ab[3])}
 if(/Spellcasting or Pact Magic|Spellcasting Feature|ability to cast/i.test(t))P.cast=1;
 const ar=t.match(/(Light|Medium|Heavy) Armor Training/i);if(ar)P.arm={light:'L',medium:'M',heavy:'H'}[ar[1].toLowerCase()];
 if(/Shield Training/i.test(t))P.arm='S';
 if(/Fighting Style Feature/i.test(t))P.style=1;
 const pf=t.match(/(?:^|, )(?:the )?([A-Z][^,]*?) [Ff]eat(?:$|,)/);if(pf)P.feat=pf[1].trim();
 let rest=t.replace(/Level \d+\+/,'');const race=[];for(const[re,id]of RACES)if(re.test(rest)){race.push(id);rest=rest.replace(new RegExp(re.source,'ig'),'')}
 if(race.length)P.race=race;if(/small race/i.test(t))P.small=1;
 return P}
/* aumento de atributo do talento, a partir do texto em inglês */
function parseAsi(md){const m=String(md||'').match(/Ability Score Increase[^.]*\.[*_ ]*([^\n]{0,220})/)||String(md||'').match(/(Increase your [A-Z][^.]* by 1[^.]*)\./);if(!m)return null;const t=m[1];const max=/maximum of 30/.test(t)?30:20;
 if(/lack saving throw/i.test(t))return{list:AB.slice(),max,save:1};if(/ability score of your choice/i.test(t))return{list:AB.slice(),max};if(/spellcasting ability/i.test(t))return{list:SPAB.slice(),max};
 const head=t.split(/ by \d/)[0];const list=AB.filter(k=>new RegExp('\\b'+ABEN[k]+'\\b').test(head));return list.length?{list,max}:null}
const CATK={'Origin Feat':'Origin','General Feat':'General','Fighting Style Feat':'Fighting Style','Epic Boon Feat':'Epic Boon','Epic Boon':'Epic Boon','Racial Feat':'Racial'};
CR.feats=()=>memo('feats',()=>{const o={};for(const x of items('feats')){const t=enText(x),asi=parseAsi(t);
 const pre=((t.match(/Prerequisite:\s*([^\n*_)]*(?:\([^)]*\))?[^\n*_)]*)/)||[])[1]||'').trim();const pt=((String(x.text).match(/Pré-requisito:\s*([^\n*_]*?)\)?[*_]*$/m)||[])[1]||'').trim();
 const c=enF(x,'Categoria');
 o[x.k]={...entry('Talentos',x),cat:CATK[c]||'General',pre:EN()?pre:pt||pre,P:parsePre(pre),asi:asi&&asi.list,asiMax:asi?asi.max:20,save:!!(asi&&asi.save),repeat:/\bRepeatable\b/i.test(t),...(F[x.k]||{})}}
 const ids=Object.fromEntries(Object.values(o).map(f=>[norm(f.enName),f.id]));for(const f of Object.values(o))if(f.P.feat)f.P.featId=ids[norm(f.P.feat)]||slug(f.P.feat);
 return o});
const featName=id=>{const f=CR.feats()[id];return f?f.name:id};
CR.featName=featName;
CR.spells=()=>memo('spells',()=>{const o={},lists={};for(const x of items('spells')){const t=enText(x);const m=t.match(/\*(?:Level (\d) (\w+)|(\w+) Cantrip)\s*\(([^)]*)\)\*/);if(!m)continue;const cls=m[4].split(/,\s*/).filter(Boolean);
  o[x.k]={id:x.k,n:EN()?enName(x):x.name,c:+(m[1]||0),school:m[2]||m[3],cls,md:EN()?t:x.text,ritual:/ritual/i.test(enF(x,'Tempo de conjuração')),conc:/concentration/i.test(enF(x,'Duração')),ce:fv(x.f,'Concentração Expandida'),time:EN()?enF(x,'Tempo de conjuração'):fv(x.f,'Tempo de conjuração'),range:fv(x.f,'Alcance'),dmg:/\bdamage\b/i.test(t),lib:lib('Magias',x.k)};
  for(const c of cls)(lists[c]=lists[c]||new Set()).add(x.k)}
 return{o,lists}});
/* anexos das classes: invocações, metamagia, manobras, planos do artífice (os textos em português entram na mesma ordem) */
const after=(md,re)=>{const i=String(md||'').search(re);return i<0?'':String(md).slice(i)};
const h4=md=>String(md).split(/\n(?=#{3,4} )/).slice(1).map(p=>({n:p.split('\n')[0].replace(/^#+ /,'').trim(),md:p.replace(/^[^\n]*\n?/,'').trim()}));
const opts=(x,reEn,rePt)=>{if(!x)return[];const cut=md=>{const L=[];for(const s of h4(md)){L.push(s)}return L};const en=cut(after(enText(x),reEn)),pt=cut(after(x.text,rePt));return en.map((s,i)=>({...s,p:pt.length===en.length?pt[i]:null}))};
CR.annex=()=>memo('annex',()=>{const o={invocations:[],metamagic:[],maneuvers:[],plans:[]};const by=(f,k)=>items(f).find(x=>x.k===k);
 const wl=by('classes','warlock');for(const s of opts(wl,/#{2,4} Eldritch Invocation Options/,/#{2,4} (?:Opções de )?Invocaç/)){const pre=((s.md.match(/Prerequisite:?\s*([^_*\n]+)/)||[])[1]||'').replace(/[’]/g,"'").trim();const lv=pre.match(/Level (\d+)\+/);const inv=pre.match(/([A-Z][\w' ]+?) Invocation/);
  o.invocations.push({id:slug(s.n),n:EN()||!s.p?s.n:s.p.n,lv:lv?+lv[1]:1,pre,inv:inv?slug(inv[1]):'',dmg:/Cantrip That Deals Damage/i.test(pre),repeat:/more than once|multiple times/i.test(s.md),md:EN()||!s.p?s.md:s.p.md,lib:lib('Classes','warlock')})}
 const so=by('classes','sorcerer');for(const s of opts(so,/#{2,4} Metamagic Options/,/#{2,4} (?:Opções de Metamagia|Metamagias)/))o.metamagic.push({id:slug(s.n),n:EN()||!s.p?s.n:s.p.n,md:EN()||!s.p?s.md:s.p.md,lib:lib('Classes','sorcerer')});
 const bm=by('subclasses','battle-master');if(bm){const cut=md=>{const out=[],re=/^\*\*([^*\n]+?)\.?\*\*/gm;let m,last=null;while((m=re.exec(md))){if(last)last.md=md.slice(last.at,m.index).trim();last={n:m[1].replace(/\.$/,'').trim(),at:re.lastIndex};out.push(last)}if(last)last.md=md.slice(last.at).trim();return out};
  const en=cut(after(enText(bm),/#{2,4} Maneuver Options/)),pt=cut(after(bm.text,/#{2,4} (?:Opções de Manobra|Manobras)/));
  en.forEach((s,i)=>{const p=pt.length===en.length?pt[i]:null;o.maneuvers.push({id:slug(s.n),n:EN()||!p?s.n:p.n,md:EN()||!p?s.md:p.md,lib:lib('Subclasses','battle-master')})})}
 const ar=by('classes','artificer');if(ar)enText(ar).replace(/#+ Magic Item Plans \(Artificer Level (\d+)\+\)\s*\n+((?:\|[^\n]*\n?)+)/g,(all,lv,tb)=>{tb.split('\n').filter(l=>l.startsWith('|')).slice(2).forEach(l=>{const c=l.split('|').map(s=>s.trim());if(c[1])o.plans.push({id:slug(c[1]),n:c[1],lv:+lv})});return''});
 return o});
CR.weapons=()=>WEAP.map(w=>({...w,n:CR.wN(w)}));
CR.armors=()=>ARM.map(a=>({...a,n:CR.wN(a)}));
/* loja: tudo o que tem preço na Biblioteca, agrupado por categoria */
CR.gear=()=>memo('gear',()=>{const out=[],seen=new Set();const add=(id,n,cost,grp)=>{if(n&&cost&&!seen.has(norm(n))){seen.add(norm(n));out.push({id,n,cost,grp})}};
 const G=(g,pt)=>EN()?g:pt;
 const r=RAW.rgear;if(r)for(const x of (EN()?r.en:r.pt).items||[])add('e-'+eslug(x),x.item,GOLD(x.cost),G('Adventuring gear','Equipamento de aventura'));
 for(const x of items('advgear'))add('e-'+x.k,EN()?enName(x):x.name,goldEn(enF(x,'Custo')),G('Adventuring gear','Equipamento de aventura'));
 /* pedido do Rafael (2026-12-29) */
 add('e-holy-symbol',G('Holy Symbol','Símbolo Sagrado'),5,G('Adventuring gear','Equipamento de aventura'));
 /* munição em categoria própria, vendida no pacote da tabela Ammunition do SRD (pedido do Rafael, 2026-12-29) */
 for(const[id,en,pt,cost]of[['arrows','Arrows (20)','Flechas (20)',1],['bolts','Bolts (20)','Virotes (20)',1],['bullets-firearm','Firearm Bullets (10)','Balas de Arma de Fogo (10)',3],['bullets-sling','Sling Bullets (20)','Balas de Funda (20)',.04],['needles','Needles (50)','Agulhas (50)',1]])add('mu-'+id,G(en,pt),cost,G('Ammunition','Munições'));
 const t=RAW.rtools;if(t)for(const x of (EN()?t.en:t.pt).items||[])add('f-'+eslug(x),x.item,GOLD(x.cost),G('Tools','Ferramentas'));
 for(const w of WEAP)add('w-'+w.id,CR.wN(w),w.cost,G('Weapons','Armas'));for(const a of ARM)add('a-'+a.id,CR.wN(a),a.cost,G('Armor and shields','Armaduras e escudos'));
 for(const[f,g,pt]of[['poisons','Poisons','Venenos'],['mounts','Mounts and vehicles','Montarias e veículos']])for(const x of items(f)){const v=((x.en&&x.en.f)||[]).map(p=>p[1]).find(v=>/^[\d,.]+ (GP|SP|CP)$/i.test(v));add(f[0]+'-'+x.k,EN()?enName(x):x.name,goldEn(v),G(g,pt))}
 return out});
/* itens mágicos liberados, por raridade, com os atributos básicos (pedido do Rafael, 2026-12-28) */
const MPRECO=[100,400,4000,40000,200000];
const MRARO=[['Comum','Common'],['Incomum','Uncommon'],['Raro','Rare'],['Muito Raro','Very Rare'],['Lendário','Legendary'],['Artefato','Artifact'],['Varia','Varies']];
/* item enfeitiçado: a magia vinculada é escolhida na compra; o texto em inglês diz de quais escolas ela pode ser */
const ESCOLAS=['Abjuration','Conjuration','Divination','Enchantment','Evocation','Illusion','Necromancy','Transmutation'];
const vinculo=x=>{if(!/enspelled-(armor|weapon|staff)$/.test(x.k))return null;const f=(enText(x).match(/[^.]*\bschools?\b[^.]*\./i)||[''])[0];return ESCOLAS.filter(e=>new RegExp('\\b'+e+'\\b').test(f))};
CR.raridadeDaMagia=c=>c<=1?1:c<=3?2:c<=5?3:4;
CR.magiasDoItem=m=>m&&m.vinc?Object.values(CR.spells().o).filter(s=>s.c<=8&&(!m.vinc.length||m.vinc.includes(s.school))).sort((a,b)=>a.c-b.c||a.n.localeCompare(b.n,'pt')):[];
/* preço de um item mágico, também usado na Biblioteca (não depende das regras de criação carregadas) */
CR.magicPrice=x=>{/* valor por raridade (regras base); consumível custa metade; arma ou armadura soma o preço da peça base */
 const tiers=v=>{const t=norm(v);const has=[[/(^|[^a-z])(comum|common)\b/,0],[/incomum|uncommon/,1],[/(?<!muito )(?<!very )\b(raro|rare)\b/,2],[/muito raro|very rare/,3],[/lendario|legendary/,4]].filter(p=>p[0].test(t)).map(p=>p[1]);return has.length?has:/artefato|artifact/.test(t)?[]:[0,1,2,3,4]};
 const ty=norm(fv(x.f,'Tipo')),bs=norm(fv(x.f,'Base'));const half=/pocao|potion|pergaminho|scroll/.test(ty)||/municao|ammunition/.test(bs+' '+norm(x.name+' '+enName(x)));
 const kind=half?'':/^(arma|weapon)$/.test(ty)?'w':/^(armadura|armor)$/.test(ty)?'a':'';const pool=kind==='w'?WEAP:kind==='a'?ARM:[];const fixed=pool.find(y=>[norm(y.en),norm(CR.wN(y))].includes(bs));
 return{kind,fixed:fixed?fixed.id:'',base:fixed?+fixed.cost||0:0,opts:tiers(fv(x.f,'Raridade')).map(i=>({r:i,cost:MPRECO[i]*(half?.5:1)}))}};
CR.magic=()=>memo('magic',()=>{const g=(x,k)=>(EN()&&enF(x,k))||fv(x.f,k);const rank=r=>{const v=norm(fv(r,'Raridade'));const i=MRARO.findIndex(p=>v===norm(p[0])||v===norm(p[1]));return i<0?MRARO.length-1:i};
 return items('magic').map(x=>{const r=rank(x.f),P=CR.magicPrice(x);
  return{opts:P.opts.map(o=>({r:o.r,rar:MRARO[o.r][EN()?1:0],cost:o.cost})),kind:P.kind,fixed:P.fixed,id:x.k,n:EN()?enName(x):x.name,tipo:g(x,'Tipo'),base:g(x,'Base'),res:g(x,'Restrição'),r,rar:MRARO[r][EN()?1:0],md:EN()?enText(x):x.text,lib:lib('Itens Mágicos',x.k),vinc:vinculo(x)}}).sort((a,b)=>a.r-b.r||a.n.localeCompare(b.n,'pt'))});
CR.house=()=>memo('house',()=>{const r=RAW.house;if(!r)return{};const o={};const hl=id=>`#biblioteca/${encodeURIComponent('Regras da Casa')}/${encodeURIComponent('regras-da-casa~'+id)}`;
 (r.conjuntos_de_regras||[]).forEach((c,i)=>{o[c.numero]={n:cap(c.nome_original),md:c.texto_original_integral,lib:hl('C'+i)}});return o});

/* ---------- cálculo ---------- */
/* own: o que o subtipo muda na raça mãe */
function race(b){const r=R[b.race];if(!r)return{};const s=(r.sub||[]).find(x=>x.k===b.sub);return{r:s&&s.own?{...r,...s.own}:r,s}}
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
 if(rc.feat&&rc.feat.id)o.push({tl:0,src:'Raça (talento de origem)',f:rc.feat,path:'rc.feat'});
 for(const[j,l]of lcAll(b)){if(j>=(b.levels||[]).length)continue;
  if(l.style&&!String(l.style).startsWith('_'))o.push({tl:j+1,src:'Estilo de luta',f:{id:l.style},path:`lc.${j}.style`,style:1});
  if(l.feat&&l.feat.id)o.push({tl:j+1,src:'Progressão universal',f:l.feat,path:`lc.${j}.feat`});
  if(l.nep&&l.nep.id)o.push({tl:j+1,src:'Talento de NEP',f:l.nep,path:`lc.${j}.nep`});
  if(l.boon&&l.boon.id)o.push({tl:j+1,src:'Dádiva Épica da classe',f:l.boon,path:`lc.${j}.boon`});
  if(l.lesson&&l.lesson.id)o.push({tl:j+1,src:'Invocação (talento de origem)',f:l.lesson,path:`lc.${j}.lesson`});
  if(l.asi&&l.asi.mode==='feat'&&l.asi.f&&l.asi.f.id)o.push({tl:j+1,src:'Melhoria de atributo da classe',f:l.asi.f,path:`lc.${j}.asi.f`})}
 return o}
CR.featsOf=featsOf;
/* atributos depois dos i primeiros níveis */
/* Regra da Casa 10: do nível total 5 em diante, o atributo passa de 20 (até 30) */
const abCap=(tl,max)=>Math.max(max||20,tl>=5?30:20);
CR.abCap=abCap;
function abAt(b,i){const a={};for(const k of AB)a[k]=+((b.base||{})[k])||10;const add=(k,v,max,tl)=>{if(AB.includes(k))a[k]=Math.min(Math.max(abCap(tl||1,max),a[k]),a[k]+(+v||0))};
 const bc=b.bc||{};for(const k in bc.asi||{})add(k,bc.asi[k]);
 const FS=RAW.feats?CR.feats():{};
 const fa=(fo)=>{const f=FS[fo.f.id]||{};const mx=f.asiMax||20;if(f.asi2){for(const k in fo.f.aa||{})add(k,fo.f.aa[k],mx,fo.tl)}else if(fo.f.a&&(f.asi||[]).includes(fo.f.a))add(fo.f.a,1,mx,fo.tl);else if(f.asi&&f.asi.length===1)add(f.asi[0],1,mx,fo.tl)};
 for(const fo of featsOf(b))if(fo.tl<=i)fa(fo);
 for(const[j,l]of lcAll(b)){if(j>=i)continue;if(l.plus)add(l.plus,1,20,j+1);if(l.asi&&l.asi.mode!=='feat')for(const k in l.asi.a||{})add(k,l.asi.a[k],20,j+1)}
 return a}
CR.abAt=abAt;
/* conjuradores */
function casts(b){const{m,ord}=clsMap(b);const o=[];for(const c of ord){const sx=SUBX[subOf(b,c)];const cast=C[c].cast||(sx&&sx.cast);if(cast&&m[c]>=cast.start)o.push({c,cast,k:m[c]})}return o}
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
const clsWho=(b,c,k)=>CR.nm(C[c],b.g)+(k?' Lv. '+k:'');
/* magias que a subclasse dá sempre preparadas: lidas das tabelas "Nível | Magias" da descrição */
const SUBTAG={cleric:'domain',paladin:'oath',druid:'circle',warlock:'patron',sorcerer:'sub',ranger:'sub',artificer:'sub'};
function spellTables(md){const out=[];let title='',cur=null,skip=false;for(const l of String(md||'').split('\n')){
 if(!l.startsWith('|')){cur=null;skip=false;if(l.trim())title=l.replace(/^#+\s*|\*/g,'').trim();continue}
 const c=l.split('|').slice(1,-1).map(s=>s.trim());if(skip||/^:?-+/.test(c[0]||''))continue;
 if(!cur){if(/n[ií]vel|level/i.test(c[0]||'')&&/magia|spell/i.test(c[1]||'')){cur={title,rows:{}};out.push(cur)}else skip=true;continue}
 const lv=parseInt(c[0],10);if(lv)cur.rows[lv]=String(c[1]||'').split(/\s*[,;]\s*/).filter(Boolean)}
 return out}
/* uma lista por tabela, juntando o texto em inglês e o traduzido (nomes das magias em qualquer dos dois) */
function subLists(x){const ids=memo('spnames',()=>{const m={};for(const s of items('spells')){m[norm(enName(s))]=s.k;m[norm(s.name)]=s.k}return m});
 const en=spellTables(x.en),loc=spellTables(x.md);const out=[];
 for(let i=0;i<Math.max(en.length,loc.length);i++){const rows={};for(const t of[en[i],loc[i]])for(const lv in(t||{}).rows||{}){const a=rows[lv]=rows[lv]||[];for(const n of t.rows[lv]){const id=ids[norm(n.replace(/[*\\]|\s*\([^)]*\)/g,''))];if(id&&!a.includes(id))a.push(id)}}
  if(Object.values(rows).some(a=>a.length))out.push({title:((loc[i]||en[i])||{}).title||'',rows})}
 return out}
/* o que a subclasse dá neste nível de classe; ask = escolha que ainda define a lista (terreno ou domínio) */
function subSpells(b,c,k){const tag=SUBTAG[c],sid=subOf(b,c);if(!tag||!sid||!RAW.subclasses)return null;const x=CR.subclasses(c).find(y=>y.id===sid);if(!x)return null;
 let lists=subLists(x),ask=null;const cc=(b.cc||{})[c]||{};
 if(c==='warlock'&&/vestige/i.test(x.enName)){const doms=CR.subclasses('cleric').filter(y=>subLists(y).length);ask={path:'cc.warlock.dom',kind:'dom',opts:doms.map(y=>[y.id,y.name]),val:cc.dom||''};
  const d=doms.find(y=>y.id===cc.dom);lists=d?subLists(d):[]}
 else if(c==='druid'&&lists.length>1){ask={path:'cc.druid.terra',kind:'terra',opts:lists.map((l,i)=>[String(i),l.title]),val:cc.terra||''};lists=lists[+cc.terra]&&cc.terra!==undefined&&cc.terra!==''?[lists[+cc.terra]]:[]}
 let ids=lists[0]?(lists[0].rows[k]||[]):[];
 /* Círculo das Estrelas: vêm do Mapa Estelar, sem tabela */
 if(c==='druid'&&/stars/i.test(x.enName)&&k===3)ids=['guidance','guiding-bolt'].map(n=>memo('spid:'+n,()=>(items('spells').find(s=>slug(enName(s))===n)||{}).k)).filter(Boolean);
 const first=k===C[c].sub;if(!ids.length&&!(ask&&first))return null;
 return{fixed:ids,tag,ask:first?ask:null,name:x.name}}
CR.subSpells=subSpells;
const FIXSP={paladin:[[2,"Paladin's Smite",['Divine Smite']],[5,'Faithful Steed',['Find Steed']]],ranger:[[1,'Favored Enemy',["Hunter's Mark"]]],druid:[[1,'Druidic',['Speak with Animals']]],
 warlock:[[9,'Contact Patron',['Contact Other Plane']]],bard:[[20,'Words of Creation',['Power Word Heal','Power Word Kill']]]};
/* ----- magias que o personagem já ganha: saem de todas as listas de escolha (pedido do Rafael, 2026-12-28) ----- */
/* talentos e invocações cujo texto dá magias de um jeito que a leitura automática não pega */
const FEATSP={'drow-high-magic':['detect-magic','levitate','dispel-magic'],'wood-elf-magic':['longstrider','pass-without-trace'],telekinetic:['mage-hand'],telepathic:['detect-thoughts'],
 'fey-teleportation':['misty-step'],'svirfneblin-magic':['nondetection','blindness-deafness','blur','disguise-self']};
const INVSP={'armor-of-shadows':'mage-armor','fiendish-vigor':'false-life','mask-of-many-faces':'disguise-self','misty-visions':'silent-image','otherworldly-leap':'jump','ascendant-step':'levitate','master-of-myriad-forms':'alter-self',
 'one-with-shadows':'invisibility','visions-of-distant-realms':'arcane-eye','whispers-of-the-grave':'speak-with-dead','pact-of-the-chain':'find-familiar','gift-of-the-depths':'water-breathing'};
const spIds=()=>memo('spslug',()=>{const m={};for(const x of items('spells')){m[slug(enName(x))]=x.k;m[x.k]=x.k}return m});
/* "You learn the X and Y spells", "You always have the X spell prepared" */
function textSpells(t){const out=[],ids=spIds(),re=/you (?:also )?(?:learn|know|always have) the ([^.;:]{2,120}?) (?:spells?|cantrips?)\b/gi;let m;const s=String(t||'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_]/g,'');
 while((m=re.exec(s)))for(const n of m[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){const id=ids[slug(n)];if(id)out.push(id)}
 return out}
function ownSpells(b,groups){const own=new Set(),ids=spIds(),lvl=(b.levels||[]).length;const add=n=>{const id=ids[n];if(id)own.add(id)};
 const{r,s}=race(b);for(const[l,n]of[...((r&&r.spells)||[]),...((s&&s.spells)||[])])if(l<=lvl)add(n);
 for(const fo of featsOf(b)){const id=fo.f.id;for(const n of FEATSP[id]||[])add(n);for(const n of((F[id]||{}).spells||{}).fixed||[])add(n);const x=items('feats').find(y=>y.k===id);if(x)textSpells(enText(x)).forEach(i=>own.add(i))}
 for(const[,l]of lcAll(b))for(const i of l.invoc||[])if(INVSP[i])add(INVSP[i]);
 for(const g of groups)for(const f of g.fixed||[])own.add(ids[f]||f);
 return own}
/* o grimório e as magias preparadas a partir dele, da mesma classe, não se excluem */
const bookPair=(g,h)=>g.src===h.src&&((g.type==='book'&&h.type==='prep'&&h.book)||(h.type==='book'&&g.type==='prep'&&g.book));
/* tudo o que não pode ser escolhido num grupo: o que o personagem já ganha e o que foi escolhido nos outros */
CR.spellTaken=(states,g)=>{const out=new Set(g.own||[]);for(const h of states)if(h.key!==g.key&&!bookPair(g,h))for(const id of h.picks)out.add(id);return out};
/* grupos de escolha de magia, em ordem de nível total; cada um só libera quando os anteriores estão completos */
function spellGroups(b){const g=[];const tl=timeline(b);const FS=CR.feats();
 for(const fo of featsOf(b)){const f=FS[fo.f.id];if(!f||!f.spells)continue;const sp=f.spells;const t0=Math.max(1,fo.tl);const who=(EN()?'Feat: ':'Talento: ')+f.name;
  if(sp.lists){const lst=fo.f.list;if(!lst){g.push({key:fo.path+':list',tl:t0,who,type:'needlist',n:0,feat:fo});continue}
   g.push({key:fo.path+':cant',tl:t0,who,type:'cant',n:sp.cant,list:[lst],src:fo.path});g.push({key:fo.path+':lv1',tl:t0,who,type:'known',n:sp.lv1,list:[lst],exactC:1,maxC:1,src:fo.path})}
  else if(sp.lv1)g.push({key:fo.path+':lv1',tl:t0,who,type:'known',n:sp.lv1,list:null,exactC:1,maxC:1,school:sp.schools,fixed:sp.fixed,src:fo.path})}
 const invOf=new Set(lcAll(b).flatMap(([,l])=>l.invoc||[]));
 for(const t of tl){if(!t.c)continue;const cl=C[t.c];const sx=SUBX[subOf(b,t.c)];const cast=cl.cast||(sx&&sx.cast);const who=clsWho(b,t.c,t.k);const l=(b.lc||{})[t.i]||{};
  if(l.style==='_blessed'||l.style==='_druidic')g.push({key:`${t.c}:${t.tl}:style`,tl:t.tl,who,type:'cant',n:2,list:[l.style==='_blessed'?'Cleric':'Druid'],src:t.c+':style'});
  if(cast&&t.k>=cast.start){const mc=maxC(cast,t.k);
   if(cast.cant){const n=cast.cant[t.k]-(t.k>cast.start?cast.cant[t.k-1]:0);if(n>0)g.push({key:`${t.c}:${t.tl}:cant`,tl:t.tl,who,type:'cant',n,list:[cast.list],src:t.c,fixed:t.k===cast.start?cast.fixed:null})}
   if(l.order==='thaumaturge'||l.order==='magician')g.push({key:`${t.c}:${t.tl}:ocant`,tl:t.tl,who,type:'cant',n:1,list:[cast.list],src:t.c});
   if(cast.book){g.push({key:`${t.c}:${t.tl}:book`,tl:t.tl,who,type:'book',n:t.k===1?6:2,list:[cast.list],maxC:mc,src:t.c})}
   const n=cast.prep[t.k]-(t.k>cast.start?cast.prep[t.k-1]:0);
   const lists=t.c==='bard'&&t.k>=10?['Bard','Cleric','Druid','Wizard']:[cast.list];
   if(n>0)g.push({key:`${t.c}:${t.tl}:prep`,tl:t.tl+.1,who,type:'prep',n,list:lists,maxC:mc,src:t.c,book:!!cast.book})}
  const chs=[...(cl.ch||[]),...((sx&&sx.ch)||[])].filter(x=>x.lv===t.k);
  for(const x of chs){if(x.t==='secrets')g.push({key:`${t.c}:${t.tl}:secrets`,tl:t.tl,who,type:'known',n:x.n,list:x.lists,maxC:maxC(cast,t.k),src:t.c,tag:'secrets'});
   if(x.t==='arcanum')g.push({key:`${t.c}:${t.tl}:arcanum`,tl:t.tl,who,type:'known',n:1,list:[cl.cast.list],exactC:x.c,maxC:x.c,src:t.c,tag:'arcanum'})}
  if((l.invoc||[]).includes('pact-of-the-tome')){g.push({key:`${t.c}:${t.tl}:tomec`,tl:t.tl,who:who+' (Pact of the Tome)',type:'cant',n:3,list:null,src:'tome'});g.push({key:`${t.c}:${t.tl}:tomer`,tl:t.tl,who:who+' (Pact of the Tome)',type:'known',n:2,list:null,exactC:1,maxC:1,ritual:1,src:'tome'})}}
 for(const t of tl){if(!t.c)continue;const s=subSpells(b,t.c,t.k);if(s)g.push({key:`${t.c}:${t.tl}:sub`,tl:t.tl,who:clsWho(b,t.c,t.k),type:'auto',n:0,list:null,src:t.c,tag:s.tag,fixed:s.fixed,ask:s.ask,subName:s.name})}
 /* magias que a própria classe dá, sempre preparadas (regras base): [nível de classe, característica, magias] */
 for(const t of tl){for(const[lv,feat,names]of FIXSP[t.c]||[]){if(t.k!==lv)continue;const ids=names.map(n=>memo('spid:'+n,()=>(items('spells').find(s=>slug(enName(s))===slug(n))||{}).k)).filter(Boolean);
  if(ids.length)g.push({key:`${t.c}:${t.tl}:cls`,tl:t.tl,who:clsWho(b,t.c,t.k),type:'auto',n:0,list:null,src:t.c,tag:'classe',fixed:ids,subName:CR.featureN(feat)})}}
 void invOf;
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
function spellState(b){const gs=spellGroups(b);const sp=b.sp||{};const out=[];let blockTl=null;const own=ownSpells(b,gs);
 for(const g of gs){const open=blockTl==null||g.tl<=blockTl;
  const taken=CR.spellTaken(out,{...g,own});
  const picks0=[...new Set(sp[g.key]||[])].filter(id=>spellOk(b,g,id)&&!taken.has(id));
  const fixed=(g.fixed||[]).filter(f=>!picks0.includes(f));const picks=picks0.slice(0,g.n-(g.type==='cant'?fixed.length:0));
  const need=g.type==='needlist'?1:g.n-(g.type==='cant'?fixed.length:0);const done=g.type==='needlist'?false:picks.length>=need;
  out.push({...g,own,picks,fixedList:fixed,need,done,open});
  if(!done&&blockTl==null)blockTl=g.tl}
 return out}
CR.spellState=spellState;

/* escolhas por nível (passo Evolução) */
function levelChoices(b){const out=[];const tl=timeline(b);
 for(const t of tl){const L=[];const cl=t.c&&C[t.c];
  if(cl){if(t.k===1&&t.i>0){const mc=cl.mc;if(mc.skill)L.push({t:'mcskill',n:mc.skill[0],from:mc.skill[1]});if(mc.toolPick)L.push({t:'toolpick',n:mc.toolPick[0],grp:mc.toolPick[1],mc:1})}
   if(t.k===cl.sub)L.push({t:'sub'});
   for(const[lv,n]of cl.mastery||[]){if(lv!==t.k)continue;const prev=(cl.mastery.filter(x=>x[0]<lv).pop()||[0,0])[1];L.push({t:'mastery',n:n-prev})}
   const sx=SUBX[subOf(b,t.c)];
   for(const x of[...(cl.ch||[]),...((sx&&sx.ch)||[])])if(x.lv===t.k&&!['secrets','arcanum'].includes(x.t))L.push({...x});
   if(HOUSE.classAsiLv.includes(t.k)||(cl.extraAsi||[]).includes(t.k))L.push({t:'asi'});
   if(t.k===HOUSE.classBoonLv)L.push({t:'boon'})}
  if(HOUSE.featLv.includes(t.tl))L.push({t:'feat'});
  if(HOUSE.nepLv.includes(t.tl))L.push({t:'nepfeat'});
  if(HOUSE.plusLv.includes(t.tl))L.push({t:'plus'});
  if((((b.lc||{})[t.i]||{}).invoc||[]).includes('lessons-of-the-first-ones'))L.push({t:'lesson'});
  if(t.i>0)L.push({t:'hp'});
  out.push({...t,L})}
 return out}
CR.levelChoices=levelChoices;

/* proficiências */
const ORD={protector:{arm:'H',wpn:['marciais']},warden:{arm:'M',wpn:['marciais']}};
function profs(b){const{m,ord}=clsMap(b);const c0=ord[0];const{r,s}=race(b);const bg=CR.bg(b.bg)||{};const bc=b.bc||{},rc=b.rc||{},cc=b.cc||{};const FS=RAW.feats?CR.feats():{};
 const sk={},src={};const addS=(k,w)=>{if(SK[k]&&!sk[k]){sk[k]=1;src[k]=w}};
 for(const k of[...((r&&r.sk)||[]),...((r&&r.skPick&&rc.sk)||[])])addS(k,'Raça');
 if(c0)for(const k of(cc[c0]||{}).sk||[])addS(k,'Classe');
 const rep=new Set(CR.bgOverlap(b));for(const k of bg.sk||[])if(!rep.has(k))addS(k,'Antecedente');for(const k of bc.rep||[])addS(k,'Antecedente');
 for(const fo of featsOf(b))for(const k of fo.f.sk||[])addS(k,'Talento');
 const lcs=lcAll(b).filter(([j])=>j<(b.levels||[]).length);
 for(const[,l]of lcs){for(const k of l.mcsk||[])addS(k,'Multiclasse');for(const k of l.skillpick||[])addS(k,'Classe')}
 for(const c of ord){const sx=SUBX[subOf(b,c)];for(const k of(sx&&sx.sk)||[])addS(k,'Subclasse')}
 if(featsOf(b).some(x=>x.f.id==='boon-of-skill'))for(const k of ALLSK)addS(k,'Talento');
 const ex={};for(const[,l]of lcs)for(const k of l.expert||[])ex[k]=1;
 for(const fo of featsOf(b)){if(fo.f.ex)ex[fo.f.ex]=1;const f=FS[fo.f.id]||{};if(f.expertOpt&&fo.f.obs){if(sk[fo.f.obs])ex[fo.f.obs]=1;else addS(fo.f.obs,'Talento')}}
 const sv=new Set(c0?C[c0].sv:[]);for(const fo of featsOf(b)){const f=FS[fo.f.id]||{};if(f.save&&fo.f.a)sv.add(fo.f.a)}
 const arm=new Set(String(c0?C[c0].arm:'').split(''));for(const c of ord.slice(1))for(const x of(C[c].mc.arm||''))arm.add(x);
 for(const x of(r&&r.arm)||'')arm.add(x);/* treino com armadura que vem da raça (anão da montanha) */
 const wpn=new Set(c0?C[c0].wpn:[]);for(const c of ord.slice(1))for(const x of C[c].mc.wpn||[])wpn.add(x);
 for(const c of ord){const sx=SUBX[subOf(b,c)];if(sx&&sx.arm)for(const x of sx.arm)arm.add(x);if(sx&&sx.wpn)sx.wpn.forEach(x=>wpn.add(x))}
 for(const[,l]of lcs){const o=ORD[l.order];if(o){for(const x of o.arm)arm.add(x);o.wpn.forEach(x=>wpn.add(x))}}
 for(const fo of featsOf(b)){const gr=(FS[fo.f.id]||{}).grant;if(gr&&gr.arm)for(const x of gr.arm)arm.add(x);if(gr&&gr.wpn)gr.wpn.forEach(x=>wpn.add(x))}
 arm.delete('');
 const tools=[];const addT=t=>{if(t&&!tools.includes(t))tools.push(t)};
 if(c0){(C[c0].tools||[]).forEach(addT);((cc[c0]||{}).tools||[]).forEach(addT)}
 for(const c of ord.slice(1))(C[c].mc.tools||[]).forEach(addT);
 for(const c of ord){const sx=SUBX[subOf(b,c)];((sx&&sx.tools)||[]).forEach(addT)}
 for(const[,l]of lcs)(l.tools||[]).forEach(addT);
 if(bg.tool)addT(bg.tool);(bc.tools||[]).forEach(addT);(rc.tools||[]).forEach(addT);
 for(const fo of featsOf(b))(fo.f.tools||[]).forEach(addT);
 const langs=[];const addL=l=>{if(l&&!langs.includes(l))langs.push(l)};((r&&r.lang)||[]).forEach(addL);natLangs(b).forEach(addL);(rc.lang||[]).forEach(addL);for(const[,l]of lcs)(l.langs||[]).forEach(addL);
 if(m.druid)addL('Druidic');else if(langs.includes('Druidic'))langs.splice(langs.indexOf('Druidic'),1);/* Druídico só para druidas */if(m.rogue)addL("Thieves' Cant");
 return{sk,src,ex,sv,arm,wpn,tools,langs}}
CR.profs=profs;
/* o módulo Idiomas usa "Elven/Dwarven/Gnome"; a lista de reserva usa "Elvish/Dwarvish/Gnomish" */
function natLangs(b){const r=R[b.race];if(!r)return[];const s=(r.sub||[]).find(y=>y.k===b.sub);const alt={Elven:'Elvish',Dwarven:'Dwarvish',Gnome:'Gnomish'};
 return[...(r.nat||[]),...((s&&s.nat)||[])].map(n=>[...LANGS,...RARE].some(([en])=>en===n)?n:alt[n]||n)}
CR.natLangs=natLangs;
const wProf=(P,w)=>P.wpn.has(w.cat)||P.wpn.has(w.id)||(w.cat==='marciais'&&((P.wpn.has('marciais-leves')&&/\bLight\b/.test(w.props))||(P.wpn.has('marciais-fin')&&/\b(Finesse|Light)\b/.test(w.props))));
CR.wProf=wProf;
CR.masteries=b=>{const s=new Set();for(const[j,l]of lcAll(b))if(j<(b.levels||[]).length)(l.mastery||[]).forEach(x=>s.add(x));return s};

CR.profsOf=profs;

/* ficha calculada */
CR.derive=function(b){b=b||{};const g=b.g||'m';const{m,ord}=clsMap(b);const lvl=(b.levels||[]).filter(l=>l&&C[l.c]).length;const{r,s}=race(b);const bg=CR.bg(b.bg);
 const ab=abAt(b,lvl);
 /* itens mágicos: atributos entram antes de qualquer conta */
 const mfx=CR.magicFx?CR.magicFx(b):{ac:[],acSemArmadura:[],save:0,check:0,fixa:{},soma:{},armas:[],armaduras:[],escudos:[],magiaAtk:0,magiaCd:0,dv:0,spMin:0,natacao:0,arcoDano:0,lista:[],espacos:{}};
 for(const k in mfx.soma)ab[k]=Math.min(Math.max(20,ab[k]),ab[k]+mfx.soma[k]);for(const k in mfx.fixa)ab[k]=Math.max(ab[k],mfx.fixa[k]);
 const M={};for(const k of AB)M[k]=mod(ab[k]);const pb=2+Math.floor((Math.max(1,lvl)-1)/4);const P=profs(b);const fos=featsOf(b);const has=id=>fos.some(f=>f.f.id===id);
 const raceN=s&&!s.std&&R[b.race].subName!==0?CR.nm(s,g):r?CR.nm(r,g):'';
 const clsN=ord.map(c=>({c,n:CR.nm(C[c],g),lv:m[c],sub:CR.subName(c,subOf(b,c))}));
 const bgN=bg?CR.bgName(b.bg,g):'';
 /* PV */
 let hp=0;const hpRows=[];
 timeline(b).forEach(t=>{if(!t.c)return;const hd=C[t.c].hd;const L=b.levels[t.i]||{};/* Regra da Casa 09: PV de personagem sempre no máximo; NPC segue média ou rolagem */
  const v=t.i===0||b.kind!=='npc'?hd:(L.hpMode==='roll'&&L.hp!=null?+L.hp:hd/2+1);hp+=Math.max(1,v+M.CON);hpRows.push({tl:t.tl,c:t.c,v,con:M.CON})});
 /* bônus de PV de todas as fontes, lançados no nível em que entram (pedido do Rafael, 2026-12-28) */
 const extra=[],tot=new Map(),soma=(row,n,v)=>{if(!v)return;row.bon.push([n,v]);hp+=v;tot.set(n,(tot.get(n)||0)+v)};
 const drac=m.sorcerer&&subOf(b,'sorcerer')==='sorcerer-draconic-sorcery'&&m.sorcerer>=3;
 const gained=id=>Math.max(1,Math.min(...fos.filter(f=>f.f.id===id).map(f=>f.tl)));let nsor=0;
 for(const row of hpRows){row.bon=[];
  if(r&&r.hpPer)soma(row,EN()?'Dwarven Toughness':'Tenacidade Anã',r.hpPer);
  if(has('tough')){const g0=gained('tough');soma(row,featName('tough'),row.tl===g0?2*row.tl:row.tl>g0?2:0)}
  if(has('boon-of-fortitude')&&row.tl===gained('boon-of-fortitude'))soma(row,featName('boon-of-fortitude'),40);
  if(row.c==='sorcerer'){nsor++;if(drac)soma(row,CR.subName('sorcerer','sorcerer-draconic-sorcery'),nsor===3?3:nsor>3?1:0)}}
 for(const[n,v]of tot)extra.push(`+${v} (${n})`);
 /* CA */
 const eq=b.eq||{};
 /* só conta o que o personagem tem consigo (NPC é livre, o mestre monta como quiser) */
 const pos=b.kind!=='npc'&&CR.posse?CR.posse(b):null;const tenhoW=id=>!pos||pos.w.has(id),tenhoA=id=>!pos||pos.a.has(id);
 let worn=CR.armors().find(a=>a.id===eq.armor&&a.k!=='S'&&tenhoA(a.id));
 /* armadura e escudo mágicos possuídos: usa a melhor combinação */
 let mArm=null;for(const x of mfx.armaduras){const base=CR.armors().find(a=>a.id===x.base&&a.k!=='S')||worn;if(!base)continue;const val=a=>a.ac+(a.dex===99?M.DES:Math.min(M.DES,a.dex));if(!worn||val(base)+x.bonus>val(worn)+(mArm?mArm.bonus:0)){worn=base;mArm=x}}
 const mSh=mfx.escudos.slice().sort((a,c)=>c.bonus-a.bonus)[0];
 const shield=!!(eq.shield&&tenhoA(eq.shield))||!!mSh;const shd=shield&&(CR.armors().find(a=>a.id===eq.shield)||CR.armors().find(a=>a.id==='escudo-padrao'));
 const opts=[];
 if(worn)opts.push([worn.ac+(worn.dex===99?M.DES:Math.min(M.DES,worn.dex)),worn.n]);
 else{opts.push([10+M.DES,EN()?'Unarmored':'Sem armadura']);if(m.barbarian)opts.push([10+M.DES+M.CON,CR.featureN('Unarmored Defense')+' ('+CR.nm(C.barbarian,g)+')']);if(m.monk&&!shield)opts.push([10+M.DES+M.SAB,CR.featureN('Unarmored Defense')+' ('+CR.nm(C.monk,g)+')']);
  if(drac)opts.push([10+M.DES+M.CAR,EN()?'Draconic Resilience':'Resiliência dracônica'])}
 /* armadura natural; o casco do tortle não aceita armadura */
 if(r&&r.natArm){if(r.natArm.only)opts.splice(0,worn?1:0);opts.push([r.natArm.base+(r.natArm.dex?M.DES:0),EN()?'Natural Armor':'Armadura natural'])}
 opts.sort((a,c)=>c[0]-a[0]);let ac=opts[0][0],acW=opts[0][1];if(shield){ac+=shd?shd.ac:2;acW+=shd?' + '+shd.n.toLowerCase():EN()?' + shield':' + escudo'}
 if(r&&r.acBonus){ac+=r.acBonus;acW+=' + '+CR.nm(r,g)}
 if(worn&&has('defense')){ac+=1;acW+=' + '+featName('defense')}
 /* itens mágicos */
 if(mArm){ac+=mArm.bonus;acW+=' + '+mArm.n}if(mSh){ac+=mSh.bonus;acW+=' + '+mSh.n}
 for(const[v,n]of mfx.ac){ac+=v;acW+=' + '+n}if(!worn&&!shield)for(const[v,n]of mfx.acSemArmadura){ac+=v;acW+=' + '+n}
 /* deslocamento */
 let sp=(s&&s.sp)||(r&&r.sp)||9;if(m.monk>=2&&!worn&&!shield)sp+=m.monk>=18?9:m.monk>=14?7.5:m.monk>=10?6:m.monk>=6?4.5:3;if(m.barbarian>=5&&!(worn&&worn.k==='H'))sp+=3;
 if(worn&&worn.str&&ab.FOR<worn.str)sp=Math.max(0,sp-3);
 if(mfx.spMin)sp=Math.max(sp,mfx.spMin);
 const fly=Math.max(r&&r.fly&&!(worn&&(worn.k==='M'||worn.k==='H'))?r.fly:0,mfx.voo?sp:0),swim=Math.max((r&&r.swim)||0,mfx.natacao>1?mfx.natacao:mfx.natacao?sp:0),climb=Math.max((r&&r.climb)||0,mfx.escalada?sp:0);
 /* perícias */
 const jack=m.bard>=2;const wisB=Math.max(1,M.SAB);const ordB={};for(const[,l]of lcAll(b)){if(l.order==='thaumaturge'){ordB.arca=1;ordB.reli=1}if(l.order==='magician'){ordB.arca=1;ordB.natu=1}}
 const skills=ALLSK.map(k=>{const a=SK[k][1];const p=P.sk[k]?1:0,e=P.ex[k]&&p?1:0;return{k,n:CR.skN(k),a,p,e,src:P.src[k]||'',v:M[a]+(e?2*pb:p?pb:jack?Math.floor(pb/2):0)+(ordB[k]?wisB:0)+mfx.check}});
 const saves=AB.map(k=>({k,p:P.sv.has(k),v:M[k]+(P.sv.has(k)?pb:0)+mfx.save}));
 const passive=10+skills.find(x=>x.k==='perc').v;
 /* Perseguidor Sombrio 3+: soma Sabedoria à iniciativa e ganha 18 m de visão no escuro (soma se já tiver) */
 const gloom=m.ranger>=3&&subOf(b,'ranger')==='ranger-gloom-stalker';
 const init=M.DES+(has('alert')?pb:0)+(gloom?M.SAB:0)+mfx.check;
 /* ataques */
 const ms=CR.masteries(b);
 const armasM=new Map(mfx.armas.map(x=>[x.base,x]));
 const atk=[...new Set([...(eq.weapons||[]).filter(tenhoW),...armasM.keys()])].map(id=>CR.weapons().find(w=>w.id===id)).filter(Boolean).map(w=>{const fin=/Finesse/.test(w.props);const am=w.rng?M.DES:fin?Math.max(M.FOR,M.DES):M.FOR;const prof=wProf(P,w);
  const mg=armasM.get(w.id),mb=mg?mg.bonus:0,dano=am+mb+(w.rng&&/^(longbow|shortbow)$/.test(w.id)?mfx.arcoDano:0);
  /* estilo Arqueria: +2 no ataque com arma à distância */
  return{n:mg?mg.n:w.n,id:w.id,bonus:am+(prof?pb:0)+(w.rng&&has('archery')?2:0)+mb,prof,dmg:`${w.dmg}${dano?sg(dano):''}`,ty:CR.dtyN(w.ty),props:CR.propN(w.props),mastery:ms.has(w.id)?CR.mastN(w.mastery):''}});
 /* magia */
 const cs=casts(b);const spc=cs.map(k=>{const a=k.cast.ab;return{c:k.c,n:CR.nm(C[k.c],g),ab:a,dc:8+pb+M[a]+mfx.magiaCd,atk:pb+M[a]+mfx.magiaAtk}});
 const raceSp=[];const rsp=[...((r&&r.spells)||[]),...((s&&s.spells)||[])];const rab=(r&&r.spAb)||(b.rc||{}).spAb||'';
 for(const[l,id]of rsp)if(Math.max(1,lvl)>=l)raceSp.push({id,lv:l,ab:rab});
 const sl=slots(b);const sps=RAW.spells?spellState(b):[];
 /* riqueza (Regra da Casa 07) */
 const c0=ord[0];const C0=C[c0];const cc0=(b.cc||{})[c0]||{};const opt=C0&&cc0.pack&&C0.eq[cc0.pack];
 const goldC=opt?opt.gp:0;const band=(bg&&bg.band)||'Regular';const bp=(b.bc||{}).pack;const goldB=bg?(bp==='A'?bg.goldA:bp==='B'?HOUSE.bgGold:0):0;
 const extraW=lvl>=2?Math.round(HOUSE.wealth[Math.min(20,lvl)]*HOUSE.bands[band]):0;
 const spent=[...(eq.buy||[]),...(eq.magic||[])].reduce((a,x)=>a+(+x.cost||0)*(+x.q||1),0);
 const gold={cls:goldC,bg:goldB,extra:extraW,band,spent,adj:+eq.goldAdj||0,total:Math.round((goldC+goldB+extraW-spent+(+eq.goldAdj||0))*100)/100};
 const sz=(b.rc||{}).size||((r&&r.sz)==='P'&&!(r.grow&&lvl>=r.grow)?'P':'M');const size=r?(EN()?{M:'Medium',P:'Small'}:{M:'Médio',P:'Pequeno'})[sz]:'';
 return{g,lvl,ab,M,pb,P,raceN,clsN,bgN,clsTxt:clsN.map(x=>x.n+' Lv. '+x.lv).join(' / '),hp:Math.max(1,hp),hpRows,hpExtra:extra,ac,acW,sp,fly,swim,climb,skills,saves,passive,init,atk,spc,raceSp,slots:sl,spells:sps,gold,size,dv:((s&&s.dv)||(r&&r.dv)||0)+(gloom?60:0)+mfx.dv,magic:mfx,worn,shield,hd:ord.map(c=>m[c]+'d'+C[c].hd).join(' + ')}};

/* pendências: o que falta em cada passo */
CR.pending=function(b){const P={};const add=(st,msg)=>(P[st]=P[st]||[]).push(msg);const d=CR.derive(b);const{r,s}=race(b);const bg=CR.bg(b.bg);const{ord}=clsMap(b);const cc=b.cc||{},rc=b.rc||{},bc=b.bc||{};
 if(!b.g)add('inicio','Escolha o gênero.');
 if(!r)add('raca','Escolha a raça.');else{
  if(r.sub&&!s)add('raca',`Escolha: ${r.subN}.`);
  if(r.skPick&&(rc.sk||[]).length<r.skPick[0])add('raca',`Escolha ${r.skPick[0]} ${pl(r.skPick[0],'perícia','perícias')} da raça.`);
  if(r.langPick&&(rc.lang||[]).length<r.langPick)add('raca',`Escolha ${r.langPick} ${pl(r.langPick,'idioma','idiomas')}.`);
  if(r.toolPick&&(rc.tools||[]).length<r.toolPick[0])add('raca','Escolha a ferramenta da raça.');
  if(r.dragon&&rc.dragon==null)add('raca','Escolha o ancestral dracônico.');
  if(r.spAbPick&&!rc.spAb)add('raca','Escolha o atributo de conjuração das magias da raça.');
  if(r.sz==='MP'&&!rc.size)add('raca','Escolha o tamanho.');
  if(r.feat&&!(rc.feat&&rc.feat.id))add('raca','Escolha o talento de origem da raça.')}
 const c0=ord[0];if(!c0)add('classe','Escolha a classe.');else{const cs=cc[c0]||{};const c=C[c0];
  if((cs.sk||[]).length<c.sk[0])add('classe',`Escolha ${c.sk[0]} ${pl(c.sk[0],'perícia','perícias')} da classe.`);
  if(c.toolPick&&(cs.tools||[]).length<c.toolPick[0])add('classe',`Escolha ${c.toolPick[0]} ${pl(c.toolPick[0],'ferramenta ou instrumento','ferramentas ou instrumentos')}.`);
  const a=CR.abAt(b,0);void a;
  for(const t of timeline(b)){if(t.i===0||!t.c||t.k!==1)continue;const why=CR.mcBlock(b,t);if(why)add('classe',`Nível ${t.tl}: ${why}`)}}
 if(!bg)add('antecedente','Escolha o antecedente.');else{
  if(bg.toolPick&&(bc.tools||[]).length<bg.toolPick[0])add('antecedente','Escolha a ferramenta do antecedente.');
  const rep=CR.bgOverlap(b);if(rep.length&&(bc.rep||[]).length<rep.length)add('antecedente',`Escolha ${rep.length} ${pl(rep.length,'perícia','perícias')} no lugar das repetidas.`);
  const mode=bc.asiMode||'21';if(mode==='21'&&Object.keys(bc.asi||{}).length<2)add('antecedente','Escolha os atributos que recebem +2 e +1.');
  if(!(bc.feat&&bc.feat.id))add('antecedente','Escolha o talento de origem.')}
 const bs=CR.baseCheck(b.base);if(bs)add('atributos',bs);
 for(const fo of featsOf(b)){const st=fo.path.startsWith('lc')?'evolucao':fo.path.startsWith('bc')?'antecedente':'raca';for(const x of CR.featMissing(b,fo))add(st,`${featName(fo.f.id)}: ${x}.`);const bad=CR.featBlock(b,fo.f.id,Math.max(0,fo.tl-1),fo.path);if(bad)add(st,`${featName(fo.f.id)}: ${bad}`)}
 for(const t of levelChoices(b)){const l=(b.lc||{})[t.i]||{};for(const x of t.L){const miss=CR.choiceMissing(b,t,x,l);if(miss)add('evolucao',`Nível ${t.tl}: ${miss}`)}}
 for(const g of d.spells)if(g.ask&&!g.ask.opts.some(o=>o[0]===g.ask.val))add('magias',`${g.who}: ${g.ask.kind==='terra'?(CR.EN()?'choose the land type.':'escolha o tipo de terreno.'):(CR.EN()?'choose the Cleric domain.':'escolha o domínio de Clérigo.')}`);
 for(const g of d.spells)if(g.type==='needlist')add('magias',`${g.who}: escolha a lista de magias do talento.`);else if(!g.done){const n=g.need-g.picks.length;add('magias',`${g.who}: escolha ${n} ${g.type==='cant'?pl(n,'truque','truques'):pl(n,'magia','magias')}.`)}
 if(c0&&!(cc[c0]||{}).pack)add('equipamento','Escolha a opção de equipamento da classe.');
 if(bg&&!bc.pack)add('equipamento','Escolha a opção de equipamento do antecedente.');
 if(d.gold.total<0)add('equipamento','As compras passam do ouro disponível.');
 if(d.worn&&!d.P.arm.has(d.worn.k))add('equipamento','Você não tem treino com a armadura vestida.');
 if(d.shield&&!d.P.arm.has('S'))add('equipamento','Você não tem treino com escudo.');
 return P};
/* multiclasse: requisitos (2024: atributo mínimo 13 na classe nova e na(s) atual(is)) */
CR.mcBlock=(b,t)=>{const a=abAt(b,t.i);const ok=c=>{const mc=C[c].mc;const all=l=>l.every(([k,v])=>a[k]>=v);return all(mc.req)||(mc.alt&&all(mc.alt))};
 const before=new Set(timeline(b).filter(x=>x.i<t.i&&x.c).map(x=>x.c));const bad=[t.c,...before].filter(c=>!ok(c));
 return bad.length?`a multiclasse pede ${bad.map(c=>CR.nm(C[c],b.g)+' ('+C[c].mc.req.map(([k,v])=>CR.abN(k)+' '+v).join(' e ')+(C[c].mc.alt?' ou '+C[c].mc.alt.map(([k,v])=>CR.abN(k)+' '+v).join(' e '):'')+')').join(', ')}.`:''};
/* perícias de fonte obrigatória, sem escolha: antecedente, raça e subclasse */
function fixedSk(b){const{ord}=clsMap(b);return{sp:(race(b).r||{}).sk||[],sub:ord.flatMap(c=>(SUBX[subOf(b,c)]||{}).sk||[])}}
/* o que se repete entre duas fontes obrigatórias: o jogador escolhe outra no lugar (regra de 2014; a de 2024 não trata disso) */
CR.bgOverlap=b=>{const bg=CR.bg(b.bg);if(!bg)return[];const f=fixedSk(b),have=new Set([...f.sp,...f.sub]);return(bg.sk||[]).filter(k=>have.has(k))};
/* a fonte obrigatória é soberana: tira a perícia das escolhas de qualquer passo, para o jogador escolher outra ali (pedido do Rafael, 2026-12-28) */
CR.applyMandatory=b=>{const bg=CR.bg(b.bg)||{},f=fixedSk(b),man=new Set([...(bg.sk||[]),...f.sp,...f.sub]),moved={};
 for(const[p,ks]of Object.entries(b.moved||{})){const l=ks.filter(k=>man.has(k));if(l.length)moved[p]=l}
 const tira=(o,campo,p)=>{if(!o||!o[campo])return;const out=o[campo].filter(k=>man.has(k));if(!out.length)return;o[campo]=o[campo].filter(k=>!man.has(k));moved[p]=[...new Set([...(moved[p]||[]),...out])]};
 tira(b.rc,'sk','rc.sk');for(const[c,o]of Object.entries(b.cc||{}))tira(o,'sk',`cc.${c}.sk`);
 for(const[j,o]of Object.entries(b.lc||{})){tira(o,'mcsk',`lc.${j}.mcsk`);tira(o,'skillpick',`lc.${j}.skillpick`)}
 for(const fo of featsOf(b))tira(fo.f,'sk',fo.path+'.sk');
 if(b.bc&&b.bc.rep){const n=CR.bgOverlap(b).length;b.bc.rep=b.bc.rep.filter(k=>!man.has(k)).slice(0,n);if(!b.bc.rep.length)delete b.bc.rep}
 b.moved=moved};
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
CR.featBlock=(b,id,i,path)=>{const f=CR.feats()[id];if(!f)return'não está nas fontes escolhidas.';const P=f.P||{};const tl=i+1;
 const origin=path==='bc.feat'||path==='rc.feat'||/\.lesson$/.test(path||'');const style=/\.style$/.test(path||'');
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
 if(P.featId&&!others.some(x=>x.f.id===P.featId))return`pede o talento ${(CR.feats()[P.featId]||{}).name||P.feat}.`;
 if(P.race||P.small){const r=R[b.race];const okR=(P.race||[]).includes(b.race)||(P.small&&r&&(r.sz==='P'||(b.rc||{}).size==='P'));if(!okR)return'é um talento racial de outra raça.'}
 const baseMark=g=>g&&g.cat==='Dragonmark'&&!g.P.featId;
 if(baseMark(f)&&others.some(x=>baseMark(CR.feats()[x.f.id])))return'só pode ter um talento de marca do dragão.';
 if(!f.repeat&&others.some(x=>x.f.id===id))return'já foi escolhido.';
 return''};
/* o que falta numa escolha de nível */
CR.choiceMissing=(b,t,x,l)=>{const n=x.n||1;const has=k=>(l[k]||[]).length>=n;switch(x.t){
 case'sub':return subOf(b,t.c)?'':'escolha a subclasse.';
 case'feat':return l.feat&&l.feat.id?'':'escolha o talento da progressão universal.';
  case'lesson':return l.lesson&&l.lesson.id?'':'escolha o talento de origem da invocação.';
  case'boon':return l.boon&&l.boon.id?'':'escolha a Dádiva Épica da classe (ou um talento).';
  case'nepfeat':return l.nep&&l.nep.id?'':'escolha o talento de NEP.';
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
 case'hp':{const L=b.levels[t.i]||{};return b.kind!=='npc'||L.hpMode&&(L.hpMode!=='roll'||L.hp!=null)?'':'escolha como somar os pontos de vida.'}
 default:return''}};

/* diferenças entre duas versões da ficha (para o histórico do mestre) */
CR.diff=function(oldC,newC){const out=[];const o=oldC||{},n=newC||{};const ob=o.b&&o.b.v===2?o.b:null,nb=n.b&&n.b.v===2?n.b:null;
 const f=(l,a,c)=>{a=a??'';c=c??'';if(String(a)!==String(c))out.push(`${l}: ${a===''?'—':a} → ${c===''?'—':c}`)};
 f('Nome',o.name,n.name);if(o.img!==n.img)out.push(n.img?'Trocou o retrato':'Removeu o retrato');
 f('Raça',o.race,n.race);f('Classe',o.cls,n.cls);f('Nível',o.level,n.level);f('Antecedente',o.bgN,n.bgN);
 for(const k of AB)f(k,o[k],n[k]);f('PV máximos',o.hpMax,n.hpMax);f('PV atuais',o.hp,n.hp);f('CA',o.ca,n.ca);
 f('Perícias',o.skills,n.skills);f('Status',o.status,n.status);
 if(ob||nb){const have=!!RAW.feats;const ls=x=>{x=x||{};const t=[];if(!have)return t;const an=CR.annex();const nmA=(k,v)=>((an[k]||[]).find(y=>y.id===v)||{}).n||v;
   for(const fo of featsOf(x))t.push('Talento '+featName(fo.f.id));
   if(RAW.spells){const O=CR.spells().o;for(const v of Object.values(x.sp||{}))for(const id of v)t.push('Magia '+((O[id]||{}).n||id))}
   for(const[,l]of lcAll(x)){if(l.plus)t.push('+1 em '+l.plus);if(l.order)t.push('Ordem: '+l.order);if(l.opt)t.push('Opção: '+l.opt);if(String(l.style||'').startsWith('_'))t.push('Estilo de luta: '+l.style);
    for(const k of l.expert||[])t.push('Especialização: '+CR.skN(k));for(const k of l.mastery||[])t.push('Maestria: '+k);for(const k of l.langs||[])t.push('Idioma: '+k);
    for(const[k,a]of[['meta','metamagic'],['invoc','invocations'],['maneuver','maneuvers'],['plans','plans']])for(const v of l[k]||[])t.push(({meta:'Metamagia',invoc:'Invocação',maneuver:'Manobra',plans:'Plano'})[k]+': '+nmA(a,v))}
   const e=x.eq||{};for(const id of e.weapons||[])t.push('Arma '+id);if(e.armor)t.push('Armadura '+e.armor);if(e.shield)t.push('Escudo');for(const p of e.magic||[])t.push('Item mágico '+p.n+(p.q>1?' ×'+p.q:''));for(const p of e.buy||[])t.push('Compra '+p.n+' x'+(p.q||1));return t};
  const A=ls(ob),Bx=ls(nb);for(const x of Bx.filter(x=>!A.includes(x)))out.push('Adicionou '+x);for(const x of A.filter(x=>!Bx.includes(x)))out.push('Removeu '+x);
  const DL={story:'História',looks:'Aparência',pers:'Traços de personalidade',ideal:'Ideais',bond:'Vínculos',flaw:'Defeitos',align:'Tendência',faith:'Fé',age:'Idade',height:'Altura',weight:'Peso',eyes:'Olhos',hair:'Cabelo',skin:'Pele',inv:'Outros itens'};
  for(const k of Object.keys(DL)){const a=((ob||{}).det||{})[k]||'',c=((nb||{}).det||{})[k]||'';if(a!==c)out.push(`${DL[k]}: ${a.length>60||c.length>60?'texto alterado':`${a||'—'} → ${c||'—'}`}`)}
  const GN={m:'Homem',f:'Mulher',n:'Outro'};f('Gênero',GN[(ob||{}).g]||'',GN[(nb||{}).g]||'')}
 else{f('Itens',o.inv,n.inv);f('Anotações',o.notes,n.notes);f('Conceito',o.concept,n.concept)}
 playDiff(o.play,n.play,nb,f,out);
 return out.slice(0,200)};
/* ficha de mesa: o que o jogador gastou, ganhou ou anotou durante o jogo */
function playDiff(a,z,b,f,out){if(!a||!z)return;
 let res=[];try{if(b)res=CR.resources(b,CR.derive(b))}catch(e){}
 const nres=k=>(res.find(r=>r.k===k)||{}).n||k;const keys=(x,y)=>[...new Set([...Object.keys(x||{}),...Object.keys(y||{})])];
 f('PV temporários',+a.temp||0,+z.temp||0);f('Exaustão',+a.exh||0,+z.exh||0);f('Inspiração heroica',a.insp?'sim':'não',z.insp?'sim':'não');
 for(const k of keys(a.used,z.used))f(nres(k)+' (usos gastos)',(a.used||{})[k]||0,(z.used||{})[k]||0);
 for(const k of keys(a.slots,z.slots))f(k==='pact'?'Espaços de pacto gastos':`Espaços de ${k}º círculo gastos`,(a.slots||{})[k]||0,(z.slots||{})[k]||0);
 for(const k of keys(a.hdUsed,z.hdUsed))f('Dados de vida gastos'+(C[k]?` (${C[k].n&&C[k].n[0]||k})`:''),(a.hdUsed||{})[k]||0,(z.hdUsed||{})[k]||0);
 const lists=(x,y,add,del)=>{const r=[...(x||[])];for(const v of y||[]){const i=r.indexOf(v);if(i<0)out.push(`${add}: ${v}`);else r.splice(i,1)}for(const v of r)out.push(`${del}: ${v}`)};
 lists(a.cond,z.cond,'Ganhou a condição','Removeu a condição');
 let sp={};try{sp=CR.spells().o}catch(e){}const sn=l=>(l||[]).map(id=>(sp[id]||{}).n||id);
 lists(sn(a.conc),sn(z.conc),'Começou a concentrar em','Encerrou a concentração em');
 for(const[k,n]of[['pl','PL'],['po','PO'],['pp','PP'],['pc','PC']])f(n,(a.coins||{})[k]||0,(z.coins||{})[k]||0);
 for(const k of keys(a.body,z.body))f('Item mágico ('+((CR.bodyName&&CR.bodyName(k))||k)+')',(a.body||{})[k]||'',(z.body||{})[k]||'');
 const nm=l=>(l||[]).map(i=>i.n);lists(nm(a.items),nm(z.items),'Adicionou ao inventário','Removeu do inventário');
 const eq=l=>(l||[]).filter(i=>i.eq).map(i=>i.n);const A=eq(a.items),Z=eq(z.items),has=nm(z.items);
 lists(A.filter(x=>has.includes(x)),Z.filter(x=>nm(a.items).includes(x)),'Equipou','Guardou');
 const ds=p=>p.ds&&(p.ds.s||p.ds.f)?`${p.ds.s||0} sucesso(s), ${p.ds.f||0} falha(s)`:'';f('Testes contra a morte',ds(a),ds(z));
 if((a.notes||'')!==(z.notes||''))out.push('Anotações da mesa: texto alterado')}
})();
