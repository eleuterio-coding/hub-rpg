/* Motor da criação de personagem: lê os módulos de regras/pt, cruza com criacao-dados.js e calcula a ficha.
   Ordem de precedência: Regras da Casa > dados estruturados > texto dos módulos. */
(function(){
'use strict';
const D=window.CRD;const{AB,SK,C,SUBX,R,B,F,FR,HOUSE,FULL}=D;
const pl=(n,a,b)=>(+n===1?a:b);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const cap=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
const mod=v=>Math.floor(((+v||10)-10)/2);
const sg=n=>(n>=0?'+':'')+n;
const GI={m:0,f:1,n:2};
const CR=window.CR={D,esc,norm,cap,mod,sg};

/* ---------- carregamento dos módulos ---------- */
const RAW={},ST={},X={};
CR.onload=null;
CR.need=fs=>{let ok=true;for(const f of fs){if(RAW[f])continue;ok=false;if(ST[f])continue;ST[f]='load';
 (D.version==='2024'&&['racas','classes','subclasses','antecedentes','talentos','magias','armas','armaduras-e-escudos','equipamentos-e-aventura'].includes(f)?fetch('regras/2024/'+encodeURIComponent(f)+'.json').then(r=>{if(!r.ok)throw Error('SRD 2024: HTTP '+r.status);return r.json()}):I18N.json(f)).then(j=>{RAW[f]=j;ST[f]='ok';for(const k in X)delete X[k]}).catch(e=>{console.error('criação',f,e);ST[f]='err'}).then(()=>{if(CR.onload)CR.onload()})}
 return ok};
CR.failed=fs=>fs.some(f=>ST[f]==='err');
CR.raw=f=>RAW[f];
const memo=(k,fn)=>X[k]||(X[k]=fn());
const lib=(cat,file,id)=>`#biblioteca/${encodeURIComponent(cat)}/${encodeURIComponent(file+'~'+id)}`;
CR.lib=lib;
const slugOf=u=>String(u||'').split('/').pop().split(':').pop();
/* divide um texto markdown em seções por título (## ou ###) */
function parts(md,lvl){const re=new RegExp('(?:^|\\s)'+'#'.repeat(lvl)+' (?!#)');const p=String(md||'').split(re);return{pre:p[0],list:p.slice(1).map(t=>({t,k:norm(t.slice(0,80))}))}}
CR.parts=parts;
/* nomes dos idiomas em inglês (no português "Anão" é raça e idioma; em inglês são Dwarf e Dwarvish) */
const LANG_EN={'Comum':'Common','Anão':'Dwarvish','Élfico':'Elvish','Gigante':'Giant','Gnômico':'Gnomish','Goblin':'Goblin','Halfling':'Halfling','Orc':'Orc','Abissal':'Abyssal','Celestial':'Celestial','Dracônico':'Draconic','Dialeto Subterrâneo':'Deep Speech','Infernal':'Infernal','Primordial':'Primordial','Silvestre':'Sylvan','Subcomum':'Undercommon'};
CR.langN=l=>window.I18N&&I18N.en&&LANG_EN[l]||l;
/* chaves para achar a característica no texto do módulo; em inglês também pelo nome traduzido ("Fúria" -> "rage") */
const FEN={'Crítico brutal':'brutal critical','Inspiração de bardo':'bardic inspiration','Canção de descanso':'song of rest','Canalizar Divindade':'channel divinity','Destruir mortos-vivos':'destroy undead','Surto de ação':'action surge','Indomável':'indomitable','Dois ataques extras':'extra attack','Três ataques extras':'extra attack','Intervenção divina aprimorada':'divine intervention','Magias bestiais':'beast spells','Mente tranquila':'tranquil mind','Idioma do sol e da lua':'tongue of the sun','Mimetismo':'hide in plain sight','Desaparecer':'vanish','Sentidos selvagens':'feral senses','Arcana mística':'mystic arcanum','Fonte de inspiração':'font of inspiration','Druídico':'druidic','Alma de diamante':'diamond soul','Pés ligeiros':"land's stride|lands stride",'Esquiva sobrenatural':'uncanny dodge','Talento confiável':'reliable talent','Elusivo':'elusive','Conjuração':'spellcasting','Mestre de itens mágicos':'magic item master'};
CR.fkeys=(keys,name)=>{const ks=String(keys||'').split('|').map(norm);if(window.I18N&&I18N.en&&name){const base=String(name).replace(/\s*\(.*\)\s*$/,'');if(FEN[base])ks.unshift(...FEN[base].split('|'));const en=I18N.t(base);if(en)ks.unshift(norm(en))}return ks};

const MODS={base:D.version==='2024'?['racas','classes','subclasses','antecedentes','talentos']:['racas','classes','subclasses','antecedentes','talentos','talentos-raciais'],spells:['magias'],gear:['armas','armaduras-e-escudos','equipamentos-e-aventura']};
CR.MODS=MODS;

CR.races=()=>memo('races',()=>{const r=RAW.racas;if(!r)return[];if(r.edition==='2024')return r.entries.map(x=>({key:D.SRD24.species.find(z=>z.name===x.name)?.id,mod:x.name,md:x.md,book:'SRD 5.2.1 (2024)',grp:'Espécies de 2024',lib:lib('Raças','racas',x.id)})).filter(x=>R[x.key]);const out=[];
 r.racas.padrao.forEach((x,i)=>out.push({key:x.proveniencia.indice_array_json_base_zero,mod:cap(x.nome_original),md:x.conteudo_original_integral_markdown,book:x.livro_incluido,grp:'Raças padrão',lib:lib('Raças','racas','p'+i)}));
 r.racas.exotic.forEach((x,i)=>out.push({key:x.proveniencia.indice_array_json_base_zero,mod:cap(x.nome_original),md:x.conteudo_original_integral_markdown,book:x.livro_incluido,grp:'Raças exóticas',lib:lib('Raças','racas','e'+i)}));
 return out.filter(x=>R[x.key])});
CR.classes=()=>memo('classes',()=>{const r=RAW.classes;const m={};if(!r)return m;if(r.edition==='2024'){for(const x of r.entries){const key=x.name.toLowerCase();if(C[key])m[key]={i:0,mod:x.name,md:x.md,p:parts(x.md,3),lib:lib('Classes','classes',x.id)}}return m}
 r.classes.forEach((c,i)=>{const s=slugOf(c.fonte_no_crawler.pagina_de_referencia);if(!C[s])return;m[s]={i,mod:cap(c.nome_original),md:c.markdown.content,p:parts(c.markdown.content,3),lib:lib('Classes','classes','c'+i)}});
 return m});
CR.annex=()=>memo('annex',()=>{if(D.version==='2024')return {invocations:D.SRD24.invocations.map(x=>({...x,lib:lib('Classes','classes','warlock')})),maneuvers:[],disciplines:[],infusions:[]};const r=RAW.classes,s=RAW.subclasses;const o={infusions:[],invocations:[],maneuvers:[],disciplines:[]};if(!r||!s)return o;
 const apx=r.apendices_de_caracteristicas_de_classe||[];
 apx.forEach((a,i)=>{const L=lib('Classes','classes','x'+i);const t=a.markdown.content;
  if(/infus/i.test(a.nome_original)){const p=parts(t,3);const first=p.pre.replace(/^\*\*[\s\S]*?\*\*\s*/,'').replace(/^(_[^_]*_\s*)+/,'');
   const all=[{t:'Armadura de propulsão arcana '+first,first:1},...p.list];
   all.forEach(x=>{const nm=x.first?'Armadura de propulsão arcana':cap(x.t.split(/\s_|\n|\sUsando|\sEsta|\sEnquanto/)[0].trim().split(' ').slice(0,6).join(' '));const lv=(x.first?t:x.t).match(/(\d+)\s*(?:th|º)?[- ]level\s*artific/i);
    if(/\(UA\)/.test(nm))return;o.infusions.push({id:'inf'+o.infusions.length,n:nm,lv:x.first?14:lv?+lv[1]:0,md:x.first?first:x.t,lib:L})})}
  else if(/invoca/i.test(a.nome_original)){parts(t,2).list.forEach(x=>{const src=(x.t.match(/(?:Fonte|Source)[^:]*:\s*([^_]{0,70}?)(?=\s_|\s[A-ZÁ-Úa-z]+ (?:você|Você|que|Escolha)|$)/)||[])[1]||'';
   if(/unearthed|desenterrad/i.test(x.t.slice(0,160)))return;
   let nm=x.t.replace(/^Fonte d[aoe]s?\s+/i,'').split(/\s(?:Fonte|Source)\b|:|\s_|\sque você|\svocê|\sVocê|\sEscolha|\sComo\s|\scomo\s/)[0].trim();if(nm.split(' ').length>6)nm=nm.split(' ').slice(0,4).join(' ');
   const pre=(x.t.match(/_\s*pr[ée]-?requisit[eo]s?:?\s*_?([^_]{0,160})_?/i)||[])[1]||'';const lv=pre.match(/(\d+)\s*(?:th|º|st|nd|rd)?\s*(?:level|n[íi]vel)/i);
   const pact=/l[âa]mina|blade/i.test(pre)?'Pacto da lâmina':/corrente|cadeia|rede|chain/i.test(pre)?'Pacto da corrente':/tom[oé]|tome/i.test(pre)?'Pacto do tomo':/talism/i.test(pre)?'Pacto do talismã':'';
   const eb=/eldritch.?blast/i.test(pre)||(/PreRequisite:?_\s*\[Eldritch Blast/i.test(x.t.slice(0,140)));const hex=/hex/i.test(pre);
   o.invocations.push({id:'inv'+o.invocations.length,n:cap(nm),lv:lv?+lv[1]:0,pact,eb,hex,pre:pre.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').trim(),md:x.t,lib:L})})}});
 const MAN=['Emboscada','Isca e troca','Preparar-se','Ataque do comandante','Presença de comando','Ataque desarmante','Golpe distrativo','Passo evasivo','Ataque fintado','Ataque provocante','Golpe agarrador','Ataque em investida','Ataque de manobra','Ataque ameaçador','Aparar','Ataque preciso','Ataque empurrão','Arremesso rápido','Reunir','Ripostar','Ataque giratório','Avaliação tática','Ataque derrubador'];
 const DIS=['Sopro do inverno','Garra do vento norte','Sintonia elemental','Defesa da montanha eterna','Presas da serpente de fogo','Punho dos quatro trovões','Punho do ar inquebrável','Chamas da fênix','Gongo do cume','Postura de névoa','Cavalgar o vento','Rio de chamas famintas','Ímpeto dos espíritos da ventania','Moldar o rio','Golpe de cinzas','Chicote d’água','Onda de terra'];
 (s.anexos_de_regras||[]).forEach((a,i)=>{const L=lib('Subclasses','subclasses','x'+i);const t=a.conteudo_integral.texto;
  if(/manobra|maneuver/i.test(a.nome))parts(t,2).list.forEach((x,j)=>o.maneuvers.push({id:'man'+j,n:MAN[j]||cap(x.t.split(' ').slice(0,3).join(' ')),md:x.t,lib:L}));
  else if(/disciplin|elementa/i.test(a.nome))parts(t,3).list.forEach((x,j)=>{const lv=x.t.match(/(\d+)\s*(?:º|th)?\s*n[íi]vel|(\d+)(?:th|º)\s*level/i);o.disciplines.push({id:'dis'+j,n:DIS[j]||cap(x.t.split(' ').slice(0,3).join(' ')),lv:lv?+(lv[1]||lv[2]):0,md:x.t,lib:L})})});
 return o});
CR.subclasses=slug=>memo('sub:'+slug,()=>{const s=RAW.subclasses;if(!s)return[];if(s.edition==='2024')return s.entries.filter(x=>D.SRD24.subclasses.some(y=>y.cls===slug&&y.id===x.id)).map(x=>{const sub=D.SRD24.subclasses.find(y=>y.id===x.id);return{slug:sub.slug,mod:x.name,md:x.md,book:'SRD 5.2.1 (2024)',lib:lib('Subclasses','subclasses',x.id),feats:[...x.md.matchAll(/^#### Level (\d+): ([^\n]+)/gm)].map(m=>({lv:+m[1],n:m[2],md:''}))}});const out=[];
 s.classes.forEach((c,ci)=>c.subclasses.forEach((x,i)=>{const u=String(x.url_conforme_indice_original||'');const cs=(u.split('wikidot.com/')[1]||'').split(':')[0];if(cs!==slug)return;
  const sl=slugOf(u);const md=x.conteudo_integral.texto;const p=parts(md,3);
  out.push({slug:sl,mod:cap(x.nome_original),md,book:x.livro_origem_conforme_fonte,lib:lib('Subclasses','subclasses',ci+'-'+i),feats:p.list.map(y=>{const lv=y.t.slice(0,160).match(/(?:em|a partir d[oa]|começando n[oa]|at|starting at|quando você alcança o|ao atingir o)?\s*(\d{1,2})\s*(?:º|o|st|nd|rd|th)?\s*(?:n[íi]vel|level)/i);return{n:cap(y.t.split(/\n/)[0].split(/\s(?:em|a partir|começando|quando|at|starting)\s/i)[0].split(/[.:]/)[0].slice(0,60)),lv:lv?+lv[1]:((C[slug]||{}).sub||0),md:y.t}})})}));
 return out});
CR.bgs=()=>memo('bgs',()=>{const r=RAW.antecedentes;if(!r)return[];if(r.edition==='2024')return r.entries.map(x=>({key:x.id==='guide-2024'?'guide':x.id,mod:x.name,md:x.md,heads:[],var:false,book:x.source||'SRD 5.2.1 (2024)',lib:lib('Antecedentes','antecedentes',x.id)})).filter(x=>B[x.key]);return r.antecedentes.map((x,i)=>({key:slugOf(x.origem.url_no_indice_do_arquivo),mod:cap(x.nome_original),md:x.conteudo_original_integral,heads:((x.estrutura_original||{}).cabecalhos_markdown||[]).map(h=>h.titulo),var:!!x.variante,book:x.origem.livro_declarado_na_pagina,lib:lib('Antecedentes','antecedentes','a'+i)})).filter(x=>B[x.key])});
CR.bg=k=>{const b=B[k];if(!b)return null;return b.base?{...B[b.base],...b}:b};
const prereqTxt=t=>{const m=String(t||'').match(/_?\s*pr[ée][- ]?requisit[eo]s?\s*:\s*([^_]{1,140})_/i);return m?cap(m[1].trim().replace(/[.;]$/,'')):''};
CR.feats=()=>memo('feats',()=>{const o={};const t=RAW.talentos,r=RAW['talentos-raciais'];if(t?.edition==='2024'){for(const x of t.entries)if(F[x.id])o[x.id]={id:x.id,mod:x.name,md:x.md,pre:'',lib:lib('Talentos','talentos',x.id),...F[x.id]};return o}
 if(t)t.talentos.forEach((x,i)=>{const s=slugOf(x.origem.url_catalogo);if(F[s])o[s]={id:s,mod:D.NM.f[s]||cap(x.nome_original),md:x.markdown.content,pre:prereqTxt(x.markdown.content),lib:lib('Talentos','talentos','t'+i),...F[s]}});
 if(r)r.talentos_raciais.publicados.forEach((x,i)=>{const s=slugOf(x.origem.url_do_catalogo);if(FR[s])o['r:'+s]={id:'r:'+s,mod:D.NM.f['r:'+s]||cap(x.nome_catalogo||x.nome_original_registro),md:x.markdown.content,pre:prereqTxt(x.markdown.content),lib:lib('Talentos','talentos-raciais','P'+i),racial:1,...FR[s]}});
 return o});
const SCH={abjur:'Abjuração',conju:'Conjuração',adivi:'Adivinhação',divin:'Adivinhação',encan:'Encantamento',evoca:'Evocação',ilus:'Ilusão',necro:'Necromancia',trans:'Transmutação'};
if(window.I18N&&I18N.en)Object.assign(SCH,{abjur:'Abjuration',conju:'Conjuration',adivi:'Divination',divin:'Divination',encan:'Enchantment',evoca:'Evocation',ilus:'Illusion',necro:'Necromancy',trans:'Transmutation'});
const schoolOf=s=>{const n=norm(s);for(const k in SCH)if(n.includes(k))return SCH[k];return cap(s)};
CR.spells=()=>memo('spells',()=>{const r=RAW.magias;const o={},lists={};if(!r)return{o,lists};if(r.edition==='2024'){for(const x of r.entries){const id=x.id;const cls=x.classes||[];o[id]={id,n:x.name,c:x.level,school:x.descriptor,cls,lib:lib('Magias','magias',id),md:x.md,ua:false};for(const c of cls)(lists[c]=lists[c]||new Set()).add(id)}return{o,lists}}
 for(const[k,x]of Object.entries(r.catalogo_de_magias)){const cl=Object.keys(x.classes_identificadas_na_fonte||{});o[k]={id:k,n:cap(x.nome_original),c:+x.circulo||0,school:schoolOf(x.escola_no_registro_individual||x.escola_no_catalogo_geral||''),cls:cl,lib:lib('Magias','magias',k),md:x.texto_integral&&x.texto_integral.content,ua:/unearthed|ua\b/i.test(x.livro_ou_fonte_do_registro||'')}
  for(const c of cl)(lists[c]=lists[c]||new Set()).add(k)}
 for(const[c,l]of Object.entries(r.listas_por_classe||{}))for(const k of l.identificadores_magias||[])if(o[k])(lists[c]=lists[c]||new Set()).add(k);
 return{o,lists}});
const PO={cp:.01,pc:.01,sp:.1,pp:.1,ep:.5,pe:.5,gp:1,po:1,pp2:10,pl:10};
const cost=s=>{let t=String(s||'');t=/\d,\d{3}\b/.test(t)?t.replace(/,/g,''):t.replace(/\./g,'').replace(',','.');const m=t.match(/([\d.]+)\s*(cp|sp|ep|gp|pp|pc|pe|po|pl)/i);if(!m)return null;const u=m[2].toLowerCase();return +m[1]*(u==='pp'&&/pp/.test(m[2])&&/sp/i.test(s)?.1:u==='pp'?10:PO[u]||1)};
CR.cost=cost;
CR.weapons=()=>memo('wpn',()=>{const r=RAW.armas;if(!r)return[];if(r.edition==='2024')return r.entries.map((x,i)=>({id:x.id,n:x.name,dmg:x.damage,props:x.props||'',mastery:x.mastery,cat:i<14?'simples':'marciais',rng:/Crossbow|Bow|Sling|Blowgun|Dart/i.test(x.name),cost:cost(x.cost),costT:x.cost}));return r.armas.filter(a=>!/<br>/.test(a.nome_original)).map(a=>({id:a.id,n:D.NM.w[a.id]||cap(a.nome_original),dmg:a.dano_original,props:a.propriedades_originais||'',cat:/marc|martial/i.test(a.categoria_tabela)?'marciais':'simples',rng:/dist[âa]ncia|longo alcance|ranged/i.test(a.categoria_tabela),cost:cost(a.custo_original),costT:a.custo_original}))});
CR.armors=()=>memo('arm',()=>{const r=RAW['armaduras-e-escudos'];if(!r)return[];if(r.edition==='2024')return r.entries.map((x,i)=>{const m=/(?:AC|Armor Class):\s*([^\n]+)/.exec(x.md),str=/(?:Strength):\s*([^\n]+)/.exec(x.md),pr=/(?:Cost):\s*([^\n]+)/.exec(x.md),ac=+(m?.[1].match(/\d+/)?.[0]||0),k=i<3?'L':i<8?'M':i<12?'H':'S';return{id:'srd-'+x.id,n:x.name,k,ac,dex:k==='L'?99:k==='M'?2:0,str:+(str?.[1].match(/\d+/)?.[0]||0),stealth:/Stealth:\s*Disadvantage/i.test(x.md),cost:cost(pr?.[1]),costT:pr?.[1]||''}});const out=[];
 r.secoes_integralmente_preservadas.forEach(s=>{const t=norm(s.titulo_original);const k=/leve|light/.test(t)?'L':/media|medium/.test(t)?'M':/pesada|heavy/.test(t)?'H':/escudo|shield/.test(t)?'S':'';if(!k)return;
  (s.entradas_da_tabela||[]).forEach(e=>{const v=Object.values(e.campos_originais).map(String);const acT=v[1]||'';const n=+(acT.match(/\d+/)||[0])[0];
   out.push({id:k+out.length,n:D.NM.a[k+out.length]||cap(e.nome_original),k,ac:n,dex:k==='L'?99:k==='M'?2:0,str:+((v[2]||'').match(/\d+/)||[0])[0],stealth:/desvant|disadv/i.test(v[3]||''),cost:cost(v[5]),costT:v[5]||''})})});
 return out});
CR.gear=()=>memo('gear',()=>{const r=RAW['equipamentos-e-aventura'];if(!r)return[];if(r.edition==='2024')return r.entries.map((x,i)=>({id:'srd-g'+i,n:x.name,cost:cost(x.name),costT:x.name,grp:'Equipamentos de Aventura'})).filter(x=>x.cost!=null);const out=[];
 r.secoes_integralmente_preservadas.forEach(s=>(s.itens||[]).forEach(it=>{const v=it.campos_originais||{};const ks=Object.keys(v);const nm=String(v[ks[0]]||'').split(/<br>|\\\*/)[0].replace(/\\\*|\*/g,'').trim();const c=cost(v.Cost||v.Custo||'');if(!nm||c==null)return;out.push({id:'g'+out.length,n:cap(nm),cost:c,costT:v.Cost||v.Custo,grp:cap(s.titulo_original)})}));
 return out});
CR.house=()=>memo('house',()=>{const r=RAW['regras-da-casa'];if(!r)return{};const o={};for(const c of r.conjuntos_de_regras)o[c.numero]={n:cap(c.nome_original),md:c.texto_original_integral,lib:lib('Regras da Casa','regras-da-casa','C'+r.conjuntos_de_regras.indexOf(c))};return o});

/* ---------- cálculo ---------- */
const gname=(n,g)=>n?n[GI[g]??0]||n[0]:'';
CR.gname=gname;
function race(b){const r=R[b.race];if(!r)return{};const s=(r.sub||[]).find(x=>x.k===b.sub);return{r,s}}
function timeline(b){const cnt={};return(b.levels||[]).map((l,i)=>{const c=l&&C[l.c]?l.c:null;if(c)cnt[c]=(cnt[c]||0)+1;return{i,tl:i+1,c,k:c?cnt[c]:0}})}
CR.timeline=timeline;
function clsMap(b){const m={},ord=[];for(const t of timeline(b))if(t.c){if(!m[t.c]){m[t.c]=0;ord.push(t.c)}m[t.c]=t.k}return{m,ord}}
CR.clsMap=clsMap;
const subOf=(b,c)=>((b.cc||{})[c]||{}).sub||'';
const bgAsiMode=()=>'08';/* Regras da Casa: Rafael escolheu o Conjunto 08 (2026-12-19) */
/* atributos ganhos até antes do índice de nível i (i = nº de níveis já considerados) */
function abAt(b,i){const a={};for(const k of AB)a[k]=+((b.base||{})[k])||10;const add=(k,v)=>{if(AB.includes(k))a[k]=Math.min(20,a[k]+(+v||0))};
 const{r,s}=race(b);
 if(r){if(r.flex){const f=(b.rc||{}).flex||{};for(const k in f)add(k,f[k])}else{if(!(s&&s.reset))for(const k in r.asi||{})add(k,r.asi[k])}
  if(s)for(const k in s.asi||{})add(k,s.asi[k]);
  const p=(s&&s.pick)||r.pick;if(p)for(const k of((b.rc||{}).pick||[]).slice(0,p.n))add(k,p.v)}
 const bc=b.bc||{};for(const k in bc.asi||{})add(k,bc.asi[k]);
 const fa=f=>{if(f&&f.a)add(f.a,1)};fa(bc.feat);fa((b.rc||{}).feat);
 for(let j=0;j<Math.min(i,(b.levels||[]).length);j++){const l=(b.lc||{})[j]||{};fa(l.feat);if(l.plus)add(l.plus,1);if(l.asi){if(l.asi.mode==='feat')fa(l.asi.f);else for(const k in l.asi.a||{})add(k,l.asi.a[k])}}
 return a}
CR.abAt=abAt;
/* talentos escolhidos, com o nível total em que vieram */
function featsOf(b){const o=[];const bc=b.bc||{},rc=b.rc||{};if(bc.feat&&bc.feat.id)o.push({tl:0,src:'Antecedente (talento de origem)',f:bc.feat,path:'bc.feat'});if(rc.feat&&rc.feat.id)o.push({tl:0,src:'Raça',f:rc.feat,path:'rc.feat'});
 (b.levels||[]).forEach((_,j)=>{const l=(b.lc||{})[j]||{};if(l.feat&&l.feat.id)o.push({tl:j+1,src:'Progressão universal',f:l.feat,path:`lc.${j}.feat`});if(l.asi&&l.asi.mode==='feat'&&l.asi.f&&l.asi.f.id)o.push({tl:j+1,src:'Melhoria de atributo da classe',f:l.asi.f,path:`lc.${j}.asi.f`})});return o}
CR.featsOf=featsOf;
/* casters */
function casts(b){const{m,ord}=clsMap(b);const o=[];for(const c of ord){const sx=SUBX[subOf(b,c)];const cast=C[c].cast||(sx&&sx.cast);if(cast&&m[c]>=cast.start)o.push({c,cast,k:m[c]})}return o}
const maxC=(cast,k)=>{if(!cast||k<cast.start)return 0;const t=cast.type;if(t==='full')return FULL[k].length;if(t==='half')return FULL[Math.ceil(k/2)].length;if(t==='art')return FULL[Math.ceil(k/2)].length;if(t==='third')return FULL[Math.ceil(k/3)].length;if(t==='pact')return Math.min(5,Math.ceil(k/2));return 0};
CR.maxC=maxC;
function slots(b){const cs=casts(b).filter(x=>x.cast.type!=='pact');let sl=[];
 if(cs.length===1){const{cast:t,k}=cs[0];sl=t.type==='full'?FULL[k]:t.type==='third'?FULL[Math.ceil(k/3)]:FULL[Math.ceil(k/2)]}
 else if(cs.length>1){let cl=0;for(const{cast:t,k}of cs)cl+=t.type==='full'?k:t.type==='half'?(D.version==='2024'?Math.ceil(k/2):Math.floor(k/2)):t.type==='art'?Math.ceil(k/2):Math.floor(k/3);sl=FULL[Math.min(20,cl)]||[]}
 const pk=casts(b).find(x=>x.cast.type==='pact');const pact=pk?{n:pk.k>=17?4:pk.k>=11?3:pk.k>=2?2:1,c:Math.min(5,Math.ceil(pk.k/2))}:null;
 return{sl:sl.slice(),pact}}
/* grupos de escolha de magia, em ordem de nível total; cada um só libera quando os anteriores estão completos */
function spellGroups(b){const g=[];const tl=timeline(b);const fin=(b.levels||[]).length;const Dz=CR.spells();
 const{r,s}=race(b);
 if(s&&s.cantrip)g.push({key:'race:cant',tl:1,who:'Raça ('+gname(s.n,b.g)+')',type:'cant',n:s.cantrip[1],list:[s.cantrip[0]],maxC:0});
 for(const fo of featsOf(b)){const f=F[fo.f.id];if(!f||!f.spells)continue;const sp=f.spells;const lists=sp.lists?[fo.f.list].filter(Boolean):sp.list?[sp.list]:null;
  if(sp.lists&&!fo.f.list){g.push({key:fo.path+':list',tl:Math.max(1,fo.tl),who:'Talento',type:'needlist',n:0,feat:fo});continue}
  if(sp.cant)g.push({key:fo.path+':cant',tl:Math.max(1,fo.tl),who:'Talento: '+featName(fo.f.id),type:'cant',n:sp.cant,list:lists,maxC:0});
  if(sp.lv1)g.push({key:fo.path+':lv1',tl:Math.max(1,fo.tl),who:'Talento: '+featName(fo.f.id),type:'known',n:sp.lv1,list:lists,exactC:1,maxC:1,school:sp.schools})}
 for(const t of tl){if(!t.c)continue;const cl=C[t.c];const sx=SUBX[subOf(b,t.c)];const cast=cl.cast||(sx&&sx.cast);const who=gname(cl.n,b.g)+' '+t.k;
  if(cast&&t.k>=cast.start){const mc=maxC(cast,t.k);
   if(cast.cant){const n=cast.cant[t.k]-(cast.cant[t.k-1]||0);if(n>0)g.push({key:`${t.c}:${t.tl}:cant`,tl:t.tl,who,type:'cant',n,list:[cast.list],maxC:0,src:t.c,fixed:t.k===cast.start?cast.fixed:null})}
   if(cast.known){const n=cast.known[t.k]-(cast.known[t.k-1]||0);if(n>0)g.push({key:`${t.c}:${t.tl}:known`,tl:t.tl,who,type:'known',n,list:[cast.list],maxC:mc,src:t.c,school:cast.school,free:cast.free&&cast.free.includes(t.k)?1:0})}
   if(cast.book){const n=t.k===1?6:2;g.push({key:`${t.c}:${t.tl}:book`,tl:t.tl,who,type:'book',n,list:[cast.list],maxC:mc,src:t.c})}}
  const chs=[...(cl.ch||[]),...((sx&&sx.ch)||[])].filter(x=>x.lv===t.k);
  for(const x of chs){if(x.t==='secrets'){g.push({key:`${t.c}:${t.tl}:secrets`,tl:t.tl,who:who+' (segredos mágicos)',type:'secrets',n:x.n,list:null,maxC:maxC(cast,t.k)||Math.ceil(t.k/2),src:t.c})}
   if(x.t==='arcanum')g.push({key:`${t.c}:${t.tl}:arcanum`,tl:t.tl,who:who+' (arcana mística)',type:'arcanum',n:1,list:[cl.cast.list],exactC:x.c,maxC:x.c,src:t.c})}}
 if(D.version==='2024')for(const cl of ['cleric','druid'])if(tl.some(t=>t.c===cl&&t.k===1)&&Object.values(b.lc||{}).some(l=>l.order===(cl==='cleric'?'Thaumaturge':'Magician')))g.push({key:cl+':order:cantrip',tl:1.5,who:'Ordem '+(cl==='cleric'?'Divina':'Primordial'),type:'cant',n:1,list:[C[cl].cast.list],maxC:0,src:cl});
 for(const k of casts(b)){if(k.cast.prep){const ab=abAt(b,fin);const n=k.cast.prep==='table'&&k.cast.prepared?Math.max(1,k.cast.prepared[k.k]||1):Math.max(1,mod(ab[k.cast.ab])+(k.cast.prep==='full'?k.k:Math.floor(k.k/2)));
  g.push({key:`${k.c}:prep`,tl:fin+.5,who:gname(C[k.c].n,b.g)+' (magias preparadas)',type:'prep',n,list:[k.cast.list],maxC:maxC(k.cast,k.k),src:k.c,book:!!k.cast.book})}}
 return g.sort((a,b2)=>a.tl-b2.tl)}
CR.spellGroups=spellGroups;
const featName=id=>{const f=CR.feats()[id];return f?f.mod:id};
CR.featName=featName;
/* valida uma magia para um grupo */
function spellOk(b,grp,id,picksSoFar){const{o,lists}=CR.spells();const x=o[id];if(!x)return false;
 if(grp.type==='cant'){if(x.c!==0)return false}else{if(x.c<1)return false;if(grp.exactC?x.c!==grp.exactC:x.c>grp.maxC)return false}
 if(grp.type==='prep'&&grp.book){const book=new Set();for(const[k,v]of Object.entries(b.sp||{}))if(k.startsWith(grp.src+':')&&k.endsWith(':book'))v.forEach(i=>book.add(i));return book.has(id)}
 if(grp.list){if(!grp.list.some(l=>lists[l]&&lists[l].has(id)))return false}
 if(grp.school&&grp.type==='known'&&!grp.free&&!(Array.isArray(grp.school)&&grp.school.includes(x.school)))return false;
 return true}
CR.spellOk=spellOk;
function spellState(b){const gs=spellGroups(b);const sp=b.sp||{};const out=[];let open=true;let prevTl=-1,blockTl=null;const seen={};
 for(const g of gs){if(blockTl!=null&&g.tl>blockTl)open=false;
  let picks=(sp[g.key]||[]).filter(id=>spellOk(b,g,id));
  if(g.school&&g.type==='known'&&!g.free){}else if(g.school&&g.type==='known'&&g.free){const off=picks.filter(id=>!g.school.includes(CR.spells().o[id].school));if(off.length>1)picks=picks.filter(id=>g.school.includes(CR.spells().o[id].school)||id===off[0])}
  const srcKey=g.src||g.key;seen[srcKey]=seen[srcKey]||new Set();
  if(g.type!=='prep')picks=picks.filter(id=>{if(seen[srcKey].has(id))return false;seen[srcKey].add(id);return true});
  picks=picks.slice(0,g.n);const fixed=(g.fixed||[]).filter(f=>!picks.includes(f));
  const need=g.type==='needlist'?1:g.n-fixed.length;const done=g.type==='needlist'?0:picks.length>=need;
  out.push({...g,picks,fixedList:fixed,need,done,open});
  if(!done&&blockTl==null)blockTl=g.tl}
 return out}
CR.spellState=spellState;

/* escolhas por nível (passo Evolução) */
function levelChoices(b){const out=[];const tl=timeline(b);const{ord}=clsMap(b);
 for(const t of tl){const L=[];const cl=t.c&&C[t.c];
  if(cl){if(t.k===1&&t.i>0){const mc=cl.mc;if(mc.skill)L.push({t:'mcskill',n:mc.skill[0],from:mc.skill[1]});if(mc.toolPick)L.push({t:'tool',n:mc.toolPick[0],grp:mc.toolPick[1]})}
   if(t.k===cl.sub)L.push({t:'sub'});
   const sx=SUBX[subOf(b,t.c)];
   for(const x of[...(cl.ch||[]),...((sx&&sx.ch)||[])])if(x.lv===t.k&&!['secrets','arcanum'].includes(x.t))L.push({...x});}
  if(HOUSE.featLv.includes(t.tl))L.push({t:'feat'});
  if(HOUSE.plusLv.includes(t.tl))L.push({t:'plus'});
  if(t.i>0)L.push({t:'hp'});
  out.push({...t,L})}
 return out}
CR.levelChoices=levelChoices;

/* proficiências */
function profs(b){const{m,ord}=clsMap(b);const c0=ord[0];const{r,s}=race(b);const bg=CR.bg(b.bg)||{};const bc=b.bc||{},rc=b.rc||{},cc=b.cc||{};
 const sk={},src={};const addS=(k,w)=>{if(SK[k]&&!sk[k]){sk[k]=1;src[k]=w}};
 for(const k of(r&&r.sk)||[])addS(k,'Raça');for(const k of(s&&s.sk)||[])addS(k,'Raça');for(const k of rc.sk||[])addS(k,'Raça');
 if(c0)for(const k of(cc[c0]||{}).sk||[])addS(k,'Classe');
 for(const c of ord.slice(1))for(const k of(cc[c]||{}).mcsk||[])addS(k,'Multiclasse');
 for(const k of bg.sk||[])addS(k,'Antecedente');for(const k of bc.sk||[])addS(k,'Antecedente');for(const k of bc.rep||[])addS(k,'Antecedente');
 for(const fo of featsOf(b))for(const k of fo.f.sk||[])addS(k,'Talento');
 for(const l of Object.values(b.lc||{})){for(const k of l.mcsk||[])addS(k,'Multiclasse');for(const k of(l.skillpick||[]))addS(k,'Subclasse')}
 const ex={};for(const l of Object.values(b.lc||{})){for(const k of l.expert||[])ex[k]=1;for(const k of l.skillpick||[])if(l.spExpert)ex[k]=1}
 for(const fo of featsOf(b))if(fo.f.ex)ex[fo.f.ex]=1;
 const sv=new Set(c0?C[c0].sv:[]);for(const fo of featsOf(b))if(fo.f.id==='resilient'&&fo.f.a)sv.add(fo.f.a);
 let arm=new Set((c0?C[c0].arm:'').replace(/ /g,'').split(''));for(const c of ord.slice(1))for(const x of(C[c].mc.arm||''))arm.add(x);
 for(const c of ord){const sx=SUBX[subOf(b,c)];if(sx&&sx.arm)for(const x of sx.arm.replace(/ /g,''))arm.add(x)}
 if(s&&s.arm)for(const x of s.arm)arm.add(x);for(const fo of featsOf(b)){const g=(F[fo.f.id]||{}).grant;if(g&&g.arm)for(const x of g.arm)arm.add(x)}
 arm.delete('');
 const wpn=new Set(c0?C[c0].wpn:[]);for(const c of ord.slice(1))for(const x of C[c].mc.wpn||[])wpn.add(x);for(const c of ord){const sx=SUBX[subOf(b,c)];if(sx&&sx.wpn)sx.wpn.forEach(x=>wpn.add(x))}
 for(const x of[...((r&&r.wpn)||[]),...((s&&s.wpn)||[])])wpn.add(x);
 if(D.version==='2024')for(const [cl,v] of [['cleric','Protector'],['druid','Warden']])if(m[cl]&&Object.values(b.lc||{}).some(l=>l.order===v)){arm.add(cl==='cleric'?'H':'M');wpn.add('marciais')}
 const tools=[];if(c0&&C[c0].tools)tools.push(C[c0].tools.replace(/,? ?(e )?(um|uma|três) (tipo de )?(ferramentas? de artesão|instrumentos? musica(l|is)|ferramenta de artesão ou um instrumento musical)/i,'').replace(/ e$/,'').trim());
 for(const c of ord.slice(1))if(C[c].mc.tools)tools.push(C[c].mc.tools);
 for(const t of[...((cc[c0]||{}).tools||[])])tools.push(t);for(const c of ord.slice(1))for(const t of(cc[c]||{}).mctools||[])tools.push(t);
 if(bg.tools)tools.push(bg.tools);for(const t of bc.tools||[])tools.push(t);if(s&&s.tools)tools.push(s.tools);for(const t of rc.tools||[])tools.push(t);
 const langs=[];for(const l of[...((r&&r.lang)||[])])langs.push(l);for(const l of rc.lang||[])langs.push(l);for(const l of bg.langFix||[])langs.push(l);for(const l of bc.lang||[])langs.push(l);for(const fo of featsOf(b))for(const l of fo.f.lang||[])langs.push(l);
 if(m.druid)langs.push('Druídico');if(m.rogue)langs.push('Gíria de ladrão');
 return{sk,src,ex,sv,arm,wpn,tools:[...new Set(tools.filter(Boolean))],langs:[...new Set(langs.filter(Boolean))]}}
CR.profs=profs;

/* ficha calculada */
CR.derive=function(b){b=b||{};const g=b.g||'m';const{m,ord}=clsMap(b);const lvl=(b.levels||[]).filter(l=>l&&C[l.c]).length;const{r,s}=race(b);const bg=CR.bg(b.bg);
 const ab=abAt(b,lvl);const M={};for(const k of AB)M[k]=mod(ab[k]);const pb=2+Math.floor((Math.max(1,lvl)-1)/4);const P=profs(b);
 const raceN=s&&!s.std?gname(s.n,g):r?gname(r.n,g):'';
 const clsN=ord.map(c=>{const sub=subOf(b,c);const sx=sub&&CR.subclasses(c).find(x=>x.slug===sub);return{c,n:gname(C[c].n,g),lv:m[c],sub:sx?sx.mod:''}});
 const bgN=bg?gname(bg.n,g):'';
 /* PV */
 let hp=0;const tl=timeline(b);const hpRows=[];
 tl.forEach(t=>{if(!t.c)return;const hd=C[t.c].hd;const L=b.levels[t.i]||{};let v=t.i===0?hd:(L.hpMode==='roll'&&L.hp!=null?+L.hp:hd/2+1);const row=Math.max(1,v+M.CON);hp+=row;hpRows.push({tl:t.tl,c:t.c,v,con:M.CON})});
 const extra=[];if(s&&s.hpPer){hp+=lvl*s.hpPer;extra.push(`+${lvl} (${gname(s.n,g)})`)}
 if(featsOf(b).some(f=>f.f.id==='tough')){hp+=2*lvl;extra.push(`+${2*lvl} (Resistente)`)}
 if(subOf(b,'sorcerer')==='draconic-bloodline'&&m.sorcerer){hp+=m.sorcerer;extra.push(`+${m.sorcerer} (linhagem dracônica)`)}
 /* CA */
 const arms=CR.armors();const eq=b.eq||{};const worn=arms.find(a=>a.id===eq.armor&&a.k!=='S');const shield=!!eq.shield;
 let ac=10+M.DES,acW='10 + Destreza';
 const opts=[];if(worn)opts.push([worn.ac+Math.min(M.DES,worn.dex===99?99:worn.dex),worn.n]);
 else{opts.push([10+M.DES,'Sem armadura']);if(m.barbarian)opts.push([10+M.DES+M.CON,'Defesa sem armadura (Bárbaro)']);if(m.monk&&!shield)opts.push([10+M.DES+M.SAB,'Defesa sem armadura (Monge)']);
  if(subOf(b,'sorcerer')==='draconic-bloodline')opts.push([13+M.DES,'Resiliência dracônica']);const na=(s&&s.natAC)||(r&&r.natAC);if(na)opts.push([na+(r&&r.noDex?0:M.DES),'Armadura natural'])}
 opts.sort((a,b2)=>b2[0]-a[0]);ac=opts[0][0];acW=opts[0][1];if(shield){ac+=2;acW+=' + escudo'}
 const styles=Object.values(b.lc||{}).map(l=>l.style).filter(Boolean);if(worn&&styles.includes('Defesa')){ac+=1;acW+=' + estilo Defesa'}
 /* deslocamento */
 let sp=(s&&s.sp)||(r&&r.sp)||9;if(m.monk>=2&&!worn&&!shield)sp+=m.monk>=18?9:m.monk>=14?7.5:m.monk>=10?6:m.monk>=6?4.5:3;if(m.barbarian>=5&&!(worn&&worn.k==='H'))sp+=3;
 /* perícias */
 const jack=m.bard>=2;const skills=Object.entries(SK).map(([k,[n,a]])=>{const p=P.sk[k]?1:0,e=P.ex[k]?1:0;return{k,n,a,p,e,src:P.src[k]||'',v:M[a]+(e?2*pb:p?pb:jack?Math.floor(pb/2):0)}});
 const saves=AB.map(k=>({k,p:P.sv.has(k),v:M[k]+(P.sv.has(k)?pb:0)}));
 const perc=skills.find(x=>x.k==='perc').v;const passive=10+perc+(featsOf(b).some(f=>f.f.id==='observant')?5:0);
 const init=M.DES+(featsOf(b).some(f=>f.f.id==='alert')?5:0);
 /* ataques */
 const W=CR.weapons();const atk=(eq.weapons||[]).map(id=>W.find(w=>w.id===id)).filter(Boolean).map(w=>{const fin=/finesse|sutileza/i.test(w.props);const am=w.rng?M.DES:fin?Math.max(M.FOR,M.DES):M.FOR;const prof=P.wpn.has(w.cat)||P.wpn.has(w.id);
  const dice=(String(w.dmg).match(/\d+d\d+|^\d+/)||[''])[0];const ty=cap(String(w.dmg).replace(dice,'').replace(/constrangimento/i,'concussão').replace(/penetrante/i,'perfurante').trim());
  return{n:w.n,id:w.id,bonus:am+(prof?pb:0),prof,dmg:dice?`${dice}${am?sg(am):''}`:'—',ty,props:w.props}});
 /* magia */
 const cs=casts(b);const spc=cs.map(k=>{const a=k.cast.ab;return{c:k.c,n:gname(C[k.c].n,g),ab:a,dc:8+pb+M[a],atk:pb+M[a]}});
 const raceSp=[];const rsp=[...((r&&r.spells)||[]),...((s&&s.spells)||[])];const rab=(s&&s.spAb)||(r&&r.spAb)||(b.rc||{}).spAb||'';
 for(const[l,id,note]of rsp)if(lvl>=l)raceSp.push({id,note:note||'',ab:rab});
 const sl=slots(b);const sps=CR.spells().o?spellState(b):[];
 /* riqueza (Regras da Casa 07) */
 const cc0=(b.cc||{})[ord[0]]||{};const C0=C[ord[0]];
 const goldC=C0&&D.version==='2024'?cc0.pack==='gold'?(C0.gold2024||0):cc0.pack==='pack'?(C0.packGold2024?.[+(cc0.eq||[])[0]||0]||0):0:C0&&cc0.pack==='gold'?(cc0.goldRoll!=null?+cc0.goldRoll:C0.gold[0]*(C0.gold[1]+1)/2*C0.gold[2]):0;
 const band=(bg&&bg.band)||'Regular';const goldB=bg?((b.bc||{}).pack==='gold'?HOUSE.bgGold:bg.gold||0):0;
 const extraW=lvl>=2?Math.round(HOUSE.wealth[Math.min(20,lvl)]*HOUSE.bands[band]):0;
 const spent=(eq.buy||[]).reduce((a,x)=>a+(+x.cost||0)*(+x.q||1),0);
 const gold={cls:goldC,bg:goldB,extra:extraW,band,spent,total:Math.round((goldC+goldB+extraW-spent)*100)/100};
 return{g,lvl,ab,M,pb,P,raceN,clsN,bgN,clsTxt:clsN.map(x=>x.n+(ord.length>1?' '+x.lv:'')).join(' / '),hp:Math.max(1,hp),hpRows,hpExtra:extra,ac,acW,sp,skills,saves,passive,init,atk,spc,raceSp,slots:sl,spells:sps,gold,size:(s&&s.sz)||(r&&r.sz)||'',dv:(s&&s.dv)||(r&&r.dv)||0,fly:r&&r.fly,swim:r&&r.swim,climb:r&&r.climb,worn,shield,hd:ord.map(c=>m[c]+'d'+C[c].hd).join(' + ')}};

/* pendências: o que falta em cada passo */
CR.pending=function(b){const P={};const add=(st,msg)=>(P[st]=P[st]||[]).push(msg);const d=CR.derive(b);const{r,s}=race(b);const bg=CR.bg(b.bg);const{m,ord}=clsMap(b);const cc=b.cc||{},rc=b.rc||{},bc=b.bc||{};
 if(!String(b.name||'').trim())add('inicio','Dê um nome ao personagem.');if(!b.g)add('inicio','Escolha Mulher, Homem ou Outro.');
 if(!r)add('raca','Escolha a raça.');else{if(r.sub&&!s)add('raca','Escolha a sub-raça.');
  if(r.flex){const f=rc.flex||{};const v=Object.values(f).sort().join(',');if(!(v==='1,2'||v==='1,1,1'))add('raca','Distribua o aumento de atributos da raça (+2 e +1, ou +1, +1 e +1).')}
  const p=(s&&s.pick)||r.pick;if(p&&(rc.pick||[]).length<p.n)add('raca',`Escolha ${p.n} ${pl(p.n,'atributo','atributos')} para +${p.v}.`);
  const skp=(s&&s.skPick)||r.skPick;if(skp&&(rc.sk||[]).length<skp[0])add('raca',`Escolha ${skp[0]===1?'1 perícia':skp[0]+' perícias'} da raça.`);
  const lp=((s&&s.langPick)||0)+(r.langPick||0);if(lp&&(rc.lang||[]).length<lp)add('raca',`Escolha ${lp===1?'1 idioma':lp+' idiomas'} da raça.`);
  if(r.dragon&&rc.dragon==null)add('raca','Escolha a ancestralidade dracônica.');
  const tp=(s&&s.toolPick)||r.toolPick;if(tp&&(rc.tools||[]).length<tp[0])add('raca','Escolha a ferramenta da raça.');
  if(r.spAbPick&&!rc.spAb&&(r.spells||[]).length)add('raca','Escolha o atributo de conjuração das magias da raça.');
  if(s&&s.feat&&!(rc.feat&&rc.feat.id))add('raca','Escolha o talento do humano variante.')}
 if(!ord.length)add('classe','Escolha a classe.');
 if(ord[0]){const c0=C[ord[0]];if((cc[ord[0]]||{}).sk?.length!==c0.sk[0])add('classe',`Escolha ${c0.sk[0]} perícias da classe.`);if(c0.toolPick&&((cc[ord[0]]||{}).tools||[]).length<c0.toolPick[0])add('classe','Escolha as ferramentas ou instrumentos da classe.')}
 if((b.levels||[]).some(l=>!l||!C[l.c]))add('classe','Escolha a classe de cada nível.');
 /* multiclasse: pré-requisitos no momento em que entra em cada classe */
 const seen=[];for(const t of timeline(b)){if(!t.c)continue;if(t.k===1&&t.i>0){const a=abAt(b,t.i);const ok=cls=>{const q=C[cls].mc;const all=q.req.every(([k,v])=>a[k]>=v);const alt=q.alt&&q.alt.every(([k,v])=>a[k]>=v);return all||alt};
   const bad=[t.c,...seen].filter(c=>!ok(c));if(bad.length)add('classe',`No nível ${t.tl}, para entrar em ${gname(C[t.c].n,b.g)} você precisa de ${bad.map(c=>C[c].mc.req.map(([k,v])=>k+' '+v).join(' e ')+(C[c].mc.alt?' (ou '+C[c].mc.alt.map(([k,v])=>k+' '+v).join(' e ')+')':'')).join('; ')} naquele momento.`)}
  if(!seen.includes(t.c))seen.push(t.c)}
 if(!bg)add('antecedente','Escolha o antecedente.');else{
  if(bg.skPick&&(bc.sk||[]).length<bg.skPick[0])add('antecedente',`Escolha ${bg.skPick[0]===1?'1 perícia':bg.skPick[0]+' perícias'} do antecedente.`);
  const rep=CR.bgOverlap(b);if(rep.length&&(bc.rep||[]).length<rep.length)add('antecedente','Troque as perícias repetidas do antecedente.');
  if(bg.toolPick&&(bc.tools||[]).length<bg.toolPick[0])add('antecedente','Escolha as ferramentas do antecedente.');
  if(bg.lang&&(bc.lang||[]).length<bg.lang)add('antecedente',`Escolha ${bg.lang===1?'1 idioma':bg.lang+' idiomas'} do antecedente.`);
  const v=Object.values(bc.asi||{}).sort().join(',');if(!(v==='1,2'||v==='1,1,1')||Object.keys(bc.asi||{}).some(k=>!(bg.at||[]).includes(k)))add('antecedente','Distribua os bônus de atributo do antecedente.');
  if(!(bc.feat&&bc.feat.id))add('antecedente','Escolha o talento de origem.')}
 const bs=CR.baseCheck(b.base);if(bs)add('atributos',bs);
 /* evolução */
 const fa=fo=>{const f=F[fo.id]||FR[(fo.id||'').slice(2)]||{};const out=[];if(f.asi&&f.asi.length>1&&!fo.a)out.push('escolha o atributo do talento');if(f.skPick&&(fo.sk||[]).length<f.skPick)out.push('escolha as perícias do talento');if(f.langPick&&(fo.lang||[]).length<f.langPick)out.push('escolha os idiomas do talento');return out};
 for(const fo of featsOf(b)){const st=fo.path.startsWith('lc')?'evolucao':fo.path.startsWith('bc')?'antecedente':'raca';for(const x of fa(fo.f))add(st,`${featName(fo.f.id)}: ${x}.`);const bad=CR.featBlock(b,fo.f.id,Math.max(0,fo.tl-1),fo.path);if(bad)add(st,`${featName(fo.f.id)}: ${bad}`)}
 for(const t of levelChoices(b)){const l=(b.lc||{})[t.i]||{};for(const x of t.L){const miss=CR.choiceMissing(b,t,x,l);if(miss)add('evolucao',`Nível ${t.tl}: ${miss}`)}}
 /* magias */
 for(const g of d.spells)if(g.type==='needlist')add('magias',`${g.who}: escolha a lista de magias do talento.`);else if(!g.done)add('magias',`${g.who}: escolha ${g.need-g.picks.length} ${g.type==='cant'?pl(g.need-g.picks.length,'truque','truques'):pl(g.need-g.picks.length,'magia','magias')}.`);
 /* equipamento */
 const c0=ord[0];if(c0){const cs=cc[c0]||{};if(!cs.pack)add('equipamento','Escolha o pacote da classe ou o ouro da classe.');else if(cs.pack==='pack'&&C[c0].eq.some((o,i)=>o.length>1&&(cs.eq||[])[i]==null))add('equipamento','Escolha os itens do pacote da classe.')}
 if(bg&&!bc.pack)add('equipamento','Escolha o pacote do antecedente ou 50 PO.');
 if(d.gold.total<0)add('equipamento','As compras passam do ouro disponível.');
 if(d.worn&&!d.P.arm.has(d.worn.k))add('equipamento','Você não tem proficiência com a armadura vestida.');
 if(d.worn&&d.worn.str&&d.ab.FOR<d.worn.str)add('equipamento',`A armadura vestida pede Força ${d.worn.str} (sem isso, o deslocamento cai 3 m).`);
 return P};
CR.bgOverlap=b=>{const bg=CR.bg(b.bg);if(!bg)return[];const{r,s}=race(b);const{ord}=clsMap(b);const have=new Set([...((r&&r.sk)||[]),...((s&&s.sk)||[]),...((b.rc||{}).sk||[]),...(ord[0]?(((b.cc||{})[ord[0]]||{}).sk||[]):[])]);return(bg.sk||[]).filter(k=>have.has(k))};
CR.baseCheck=base=>{base=base||{};const v=AB.map(k=>+base[k]||10);if(v.some(x=>x>HOUSE.base.max))return`Nenhum valor-base passa de ${HOUSE.base.max}.`;
 const n9=v.filter(x=>x===9).length,n8=v.filter(x=>x===8).length;if(v.some(x=>x<8))return'Nenhum valor-base fica abaixo de 8.';
 if(n8>1)return'Só um atributo pode ficar em 8.';if(n8&&n9)return'Não dá para ter um atributo em 8 e outro em 9.';if(n9>2)return'No máximo dois atributos em 9.';
 const bud=HOUSE.base.cases.find(([a,c])=>a===n9&&c===n8)[2];const sum=v.reduce((a,x)=>a+x,0);if(sum!==bud)return`A soma dos valores-base precisa ser ${bud} (agora é ${sum}).`;return''};
CR.budget=base=>{const v=AB.map(k=>+((base||{})[k])||10);const n9=v.filter(x=>x===9).length,n8=v.filter(x=>x===8).length;const c=HOUSE.base.cases.find(([a,c2])=>a===n9&&c2===n8);return{bud:c?c[2]:null,sum:v.reduce((a,x)=>a+x,0)}};
/* talento: pré-requisito não cumprido (texto) ou '' */
CR.featBlock=(b,id,i,path)=>{const f=CR.feats()[id]||{...(F[id]||{}),...(FR[(id||'').slice(2)]||{})};const pre=f.pre||{};const a=abAt(b,i);const{r,s}=race(b);
 if(f.racial){const rk=+b.race,sk=b.race+':'+b.sub;if(!((f.race||[]).includes(rk)||(f.sub||[]).includes(sk)))return'pede outra raça.'}
 if(pre.lv&&i+1<pre.lv)return`pede nível ${pre.lv}.`;
 if(D.version==='2024'&&id==='grappler'&&a.FOR<13&&a.DES<13)return'pede Força ou Destreza 13.';
 if(pre.ab){const ok=pre.ab.every(([k,v])=>a[k]>=v)||(pre.alt&&pre.alt.every(([k,v])=>a[k]>=v));if(!ok)return`pede ${pre.ab.map(([k,v])=>k+' '+v).join(' e ')}${pre.alt?' ou '+pre.alt.map(([k,v])=>k+' '+v).join(' e '):''}.`}
 const P=profs(b);if(pre.arm&&!P.arm.has(pre.arm))return'pede proficiência com '+({L:'armaduras leves',M:'armaduras médias',H:'armaduras pesadas'}[pre.arm])+'.';
 if(pre.martial&&!P.wpn.has('marciais'))return'pede proficiência com armas marciais.';
 if(pre.cast&&!casts(b).length&&!race(b).r?.spells)return'pede a capacidade de conjurar magias.';
 if(pre.feat&&!featsOf(b).some(x=>x.f.id===pre.feat&&x.path!==path))return`pede o talento ${featName(pre.feat)}.`;
 if(!f.racial&&!(F[id]||{}).origin&&path==='bc.feat')return'não é talento de origem.';
 const dup=featsOf(b).filter(x=>x.f.id===id);if(dup.length>1&&id!=='magic-initiate'&&dup[0].path!==path)return'já foi escolhido.';
 return''};
/* o que falta numa escolha de nível */
CR.choiceMissing=(b,t,x,l)=>{const n=x.n||1;switch(x.t){
 case'sub':return((b.cc||{})[t.c]||{}).sub?'':'escolha a subclasse ('+C[t.c].subN+').';
 case'mastery':return(l.mastery||[]).length>=n?'':`escolha ${n} ${pl(n,'arma','armas')} com maestria.`;
 case'order':return l.order?'':'escolha a ordem de sua classe.';
 case'feat':return l.feat&&l.feat.id?'':'escolha o talento da progressão universal.';
 case'plus':return l.plus?'':'escolha o atributo que recebe +1.';
 case'asi':return l.asi&&((l.asi.mode==='feat'&&l.asi.f&&l.asi.f.id)||(l.asi.mode==='asi'&&Object.values(l.asi.a||{}).reduce((a,v)=>a+v,0)===2))?'':'escolha a melhoria de atributo (ou um talento).';
 case'style':return l.style?'':'escolha o estilo de luta.';
 case'expert':return(l.expert||[]).length>=n?'':`escolha ${n} ${pl(n,'perícia','perícias')} para aptidão.`;
 case'meta':return(l.meta||[]).length>=n?'':`escolha ${n} ${pl(n,'opção','opções')} de metamagia.`;
 case'invoc':return(l.invoc||[]).length>=n?'':`escolha ${n} ${pl(n,'invocação','invocações')}.`;
 case'pact':return l.pact?'':'escolha a dádiva do pacto.';
 case'maneuver':return(l.maneuver||[]).length>=n?'':`escolha ${n} ${pl(n,'manobra','manobras')}.`;
 case'discipline':return(l.disc||[]).length>=n?'':'escolha a disciplina elemental.';
 case'infusion':return(l.infusion||[]).length>=n?'':`escolha ${n} ${pl(n,'infusão','infusões')}.`;
 case'enemy':return l.enemy?'':'escolha o inimigo favorito.';
 case'terrain':return l.terrain?'':'escolha o terreno favorito.';
 case'mcskill':return(l.mcsk||[]).length>=n?'':'escolha a perícia da multiclasse.';
 case'tool':return(l.mctools||[]).length>=n?'':'escolha a ferramenta da multiclasse.';
 case'skillpick':return(l.skillpick||[]).length>=n?'':`escolha ${n} ${pl(n,'perícia','perícias')} da subclasse.`;
 case'hp':{const L=b.levels[t.i]||{};return L.hpMode&&(L.hpMode!=='roll'||L.hp!=null)?'':'escolha como somar os pontos de vida.'}
 default:return''}};

/* diferenças entre duas versões da ficha (para o histórico do mestre) */
CR.diff=function(oldC,newC){const out=[];const o=oldC||{},n=newC||{};const ob=o.b,nb=n.b;
 const f=(l,a,c)=>{a=a??'';c=c??'';if(String(a)!==String(c))out.push(`${l}: ${a===''?'—':a} → ${c===''?'—':c}`)};
 f('Nome',o.name,n.name);if(o.img!==n.img)out.push(n.img?'Trocou o retrato':'Removeu o retrato');
 f('Raça',o.race,n.race);f('Classe',o.cls,n.cls);f('Nível',o.level,n.level);f('Antecedente',o.bgN,n.bgN);
 for(const k of AB)f(k,o[k],n[k]);f('PV máximos',o.hpMax,n.hpMax);f('PV atuais',o.hp,n.hp);f('CA',o.ca,n.ca);
 f('Perícias',o.skills,n.skills);f('Status',o.status,n.status);
 if(ob||nb){const ls=(x)=>{x=x||{};const t=[];for(const fo of featsOf(x))t.push('Talento '+featName(fo.f.id));for(const[k,v]of Object.entries(x.sp||{}))for(const id of v)t.push('Magia '+((CR.spells().o[id]||{}).n||id));for(const l of Object.values(x.lc||{})){const LB={mastery:'Maestrias em armas',order:'Ordem da classe',style:'Estilo de luta',pact:'Dádiva do pacto',enemy:'Inimigo favorito',terrain:'Terreno favorito',plus:'+1 em',expert:'Aptidão',meta:'Metamagia',invoc:'Invocação',maneuver:'Manobra',infusion:'Infusão',disc:'Disciplina'};const an=CR.annex?CR.annex():{};const nmA=v=>{for(const l of Object.values(an||{}))if(Array.isArray(l)){const x=l.find(y=>y.id===v);if(x)return x.n}return k2(v)};const k2=v=>v==='thieves'?'Ferramentas de ladrão':SK[v]?SK[v][0]:v;for(const k of['style','pact','enemy','terrain','plus'])if(l[k])t.push(LB[k]+': '+k2(l[k]));for(const k of['expert','meta','invoc','maneuver','infusion','disc'])for(const v of l[k]||[])t.push(LB[k]+': '+nmA(v))}
   const W=CR.weapons(),Ar=CR.armors();for(const id of((x.eq||{}).weapons||[]))t.push('Arma '+((W.find(y=>y.id===id)||{}).n||id));if((x.eq||{}).armor)t.push('Armadura '+((Ar.find(y=>y.id===x.eq.armor)||{}).n||x.eq.armor));if((x.eq||{}).shield)t.push('Escudo');for(const p of((x.eq||{}).buy||[]))t.push('Compra '+p.n+' x'+(p.q||1));return t};
  const A=ls(ob),Bx=ls(nb);const add=Bx.filter(x=>!A.includes(x)),rem=A.filter(x=>!Bx.includes(x));for(const x of add)out.push('Adicionou '+x);for(const x of rem)out.push('Removeu '+x);
  const det=['story','looks','pers','ideal','bond','flaw','align','faith','age','height','weight','eyes','hair','skin','inv'];const DL={story:'História',looks:'Aparência',pers:'Traços de personalidade',ideal:'Ideais',bond:'Vínculos',flaw:'Defeitos',align:'Tendência',faith:'Fé',age:'Idade',height:'Altura',weight:'Peso',eyes:'Olhos',hair:'Cabelo',skin:'Pele',inv:'Outros itens'};
  for(const k of det){const a=((ob||{}).det||{})[k]||'',c=((nb||{}).det||{})[k]||'';if(a!==c)out.push(`${DL[k]}: ${a.length>60||c.length>60?'texto alterado':`${a||'—'} → ${c||'—'}`}`)}
  f('Gênero',{m:'Homem',f:'Mulher',n:'Outro'}[(ob||{}).g]||'',{m:'Homem',f:'Mulher',n:'Outro'}[(nb||{}).g]||'')}
 else{f('Itens',o.inv,n.inv);f('Anotações',o.notes,n.notes);f('Conceito',o.concept,n.concept)}
 return out.slice(0,200)};
})();
