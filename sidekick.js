/* Sidekicks (regras de Tasha's): criatura de ND até ½ dos Monstros, com classe e nível, ligada a um personagem de jogador.
   O texto das regras vem da Biblioteca (importado em Regras, nome com "Sidekick"); aqui só ficam os cálculos.
   Usa as funções do index.html (S, h, open, put...), lidas só na hora do clique. */
(function(){
const CLS={expert:'Especialista',caster:'Conjurador',warrior:'Combatente'};
const ROLE={mage:'Mago',healer:'Curandeiro',prodigy:'Prodígio'};
const AB=['FOR','DES','CON','INT','SAB','CAR'];
const crNum=v=>{const s=String(v||'').trim().split(' ')[0];if(s.includes('/'))return 1/(+s.split('/')[1]||1);return s===''||isNaN(+s)?99:+s};
const fv=(x,...ks)=>((x.f||[]).find(p=>ks.includes(p[0]))||[])[1]||'';
/* "11 (2d8+2)" -> média, número de dados, dado, bônus */
function parsePV(s){const m=String(s||'').match(/(\d+)\s*(?:\(\s*(\d+)\s*d\s*(\d+)\s*(?:([+\-−])\s*(\d+))?\s*\))?/);if(!m)return{avg:1,n:1,die:8,bonus:0};
 return{avg:+m[1],n:+m[2]||1,die:+m[3]||8,bonus:m[5]?(m[4]==='+'?1:-1)*+m[5]:0}}
function parseAttrs(t){const m=String(t||'').match(/\|\s*(?:FOR|STR)\s*\|[^\n]*\n\|[\s:|\-]+\n\|([^\n]+)/);const v=m?m[1].split('|').map(x=>parseInt(x,10)):[];
 return Object.fromEntries(AB.map((a,i)=>[a,v[i]>0?v[i]:10]))}
const line=(t,re)=>((String(t||'').match(new RegExp('^[*\\s]*(?:'+re+')[*\\s]*:?[*\\s]*([^\\n]*)','m'))||[])[1]||'').trim();
function speaks(t){const l=line(t,'Idiomas|Languages');return!!l&&!/^(—|-|–|nenhum|none)/i.test(l)&&!/não fala|não consegue falar|mas não|can't speak|can’t speak|cannot speak|but can/i.test(l)}
/* PV no máximo (Regra da Casa 09): dados da criatura no máximo, mais um dado no máximo + Con por nível acima do 1º */
function hpAt(pv,con,level){const c=Math.floor((con-10)/2);return pv.n*pv.die+pv.bonus+(Math.max(1,level)-1)*Math.max(1,pv.die+c)}
const prof=l=>2+Math.floor((Math.max(1,l)-1)/4);
/* nível médio dos personagens de jogador da mesma campanha; sem campanha, o nível do próprio personagem */
function avgLevel(chars,pc){if(!pc)return 1;const g=pc.campaign?chars.filter(c=>!c.sk&&c.campaign===pc.campaign):[pc];
 return Math.max(1,Math.round(g.reduce((a,c)=>a+(+c.level||1),0)/(g.length||1)))}
const api={CLS,ROLE,crNum,parsePV,parseAttrs,speaks,hpAt,prof,avgLevel};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
window.SKK=api;
/* o script do index.html fica dentro de um bloco: ele entrega aqui o que as telas usam */
let S,$,h,uid,nm,asGM,put,open,close,toast,findChar,allChars,LINKS,render,renderNow,nHead;
window.skInit=x=>({S,$,h,uid,nm,asGM,put,open,close,toast,findChar,allChars,LINKS,render,renderNow,nHead}=x);

/* ---------- telas ---------- */
const monsters=()=>(window.RGextra?window.RGextra('Monstros'):[]).filter(x=>crNum(fv(x,'ND','CR'))<=.5).sort((a,b)=>a.name.localeCompare(b.name,'pt'));
const pcs=()=>allChars().filter(c=>!c.sk).sort((a,b)=>String(a.name).localeCompare(b.name));
const sks=()=>allChars().filter(c=>c.sk).sort((a,b)=>String(a.name).localeCompare(b.name));
const keyOf=c=>c.owner+'~'+c.id;
const pcLabel=c=>(c.name||'Sem nome')+' ('+(c.owner===S.gmUid?'Mestre':nm(c.owner))+')';
/* o jogador cria e edita os sidekicks dos próprios personagens; o mestre, qualquer um (pedido do Rafael, 2026-12-29) */
const meus=()=>asGM()?pcs():pcs().filter(c=>c.owner===S.me);
const pode=c=>asGM()||(!!S.canW&&c.owner===S.me);
const pcOpts=cur=>(asGM()?'<option value="">Nenhum (fica com o mestre)</option>':'')+meus().map(c=>`<option value="${h(keyOf(c))}"${keyOf(c)===cur?' selected':''}>${h(pcLabel(c))}</option>`).join('');

/* grava o sidekick no documento do dono do personagem ligado (assim o jogador o vê e controla) */
function store(rec,oldOwner){const pc=rec.pc?findChar(rec.pc):null,owner=pc?pc.owner:(S.gmUid||S.me);
 for(const k of LINKS)rec[k]=pc?pc[k]||'':rec[k]||'';
 delete rec.owner;const lst=((S.chars[owner]||{}).list||[]).filter(x=>x.id!==rec.id);lst.push(rec);S.chars[owner]={list:lst};put('hub_chars/'+owner,{list:lst});
 if(oldOwner&&oldOwner!==owner){const old=((S.chars[oldOwner]||{}).list||[]).filter(x=>x.id!==rec.id);S.chars[oldOwner]={list:old};put('hub_chars/'+oldOwner,{list:old})}
 return owner}

function form(key){const cur=key?findChar(key):null;if(cur?!pode(cur):!(asGM()||S.canW))return;
 if(!asGM()&&!meus().length){toast('Crie primeiro um personagem para ligar o sidekick a ele.');return}
 const ms=monsters(),pcIni=cur?cur.pc:asGM()?'':keyOf(meus()[0]);
 S.skform={key:key||''};
 if(!ms.length){toast('Nenhum monstro de ND até ½ na Biblioteca. Abra a Biblioteca uma vez e tente de novo.');return}
 const sk=cur?cur.sk:{cls:'warrior',role:'mage',mon:''};
 open(`<h2>${cur?'Editar Sidekick':'Criar Sidekick'}</h2><form id="skf" class="fields">
 <label class="full">Criatura (ND até ½)<select name="mon"><option value="">Escolha…</option>${ms.map(m=>`<option value="${h(m.k)}"${m.k===sk.mon?' selected':''}>${h(m.name)} · ND ${h(fv(m,'ND','CR'))}</option>`).join('')}</select></label>
 <label class="full">Nome<input name="name" value="${h(cur?cur.name:'')}"></label>
 <label>Classe<select name="cls">${Object.entries(CLS).map(([k,v])=>`<option value="${k}"${k===sk.cls?' selected':''}>${v}</option>`).join('')}</select></label>
 <label>Papel do Conjurador<select name="role">${Object.entries(ROLE).map(([k,v])=>`<option value="${k}"${k===sk.role?' selected':''}>${v}</option>`).join('')}</select></label>
 <label class="full">Personagem jogador<select name="pc">${pcOpts(pcIni)}</select></label>
 <label>Nível<input type="number" name="level" min="1" max="20" value="${h(cur?cur.level:asGM()?1:avgLevel(allChars(),findChar(pcIni)))}"${asGM()?'':' readonly'}></label></form>
 <p class="note" id="skPv" style="margin:0"></p>
 <div class="row"><button class="p" data-a="sksave">Salvar</button><button data-a="close">Cancelar</button>${cur?'<button class="s" data-a="skdel">Excluir</button>':''}</div>`);
 preview()}
function preview(){const f=$('#skf'),out=$('#skPv');if(!f||!out)return;const m=monsters().find(x=>x.k===f.elements.mon.value),cls=f.elements.cls.value,l=+f.elements.level.value||1;
 f.elements.role.disabled=cls!=='caster';
 if(!m){out.textContent='';return}const a=parseAttrs(m.text);
 out.textContent=`PV ${hpAt(parsePV(fv(m,'PV','HP')),a.CON,l)} · Bônus de Proficiência +${prof(l)}`+(cls!=='warrior'&&!speaks(m.text)?' · Esta criatura não fala: só pode ser Combatente.':'')}
function save(){const f=$('#skf');if(!f)return;const v=k=>f.elements[k].value,m=monsters().find(x=>x.k===v('mon'));
 if(!m){toast('Escolha a criatura.');return}const cls=v('cls');
 if(cls!=='warrior'&&!speaks(m.text)){toast('Especialista e Conjurador precisam falar um idioma.');return}
 const cur=S.skform.key?findChar(S.skform.key):null;if(cur&&!pode(cur))return;
 const meu=meus().find(c=>keyOf(c)===v('pc'));if(!asGM()&&!meu){toast('Escolha um personagem seu.');return}
 /* o nível do sidekick do jogador segue o nível médio do grupo */
 const level=Math.min(20,Math.max(1,asGM()?+v('level')||1:avgLevel(allChars(),meu))),a=parseAttrs(m.text),pv=parsePV(fv(m,'PV','HP')),hpMax=hpAt(pv,a.CON,level);
 const rec={...(cur||{}),id:cur?cur.id:uid(),name:v('name').trim()||m.name,race:m.name,cls:CLS[cls]+(cls==='caster'?` (${ROLE[v('role')]})`:''),level,pc:v('pc'),
  sk:{cls,role:v('role'),mon:m.k},...a,hpMax,hp:cur?Math.max(0,Math.min(hpMax,(+cur.hp||0)+hpMax-(+cur.hpMax||0))):hpMax,
  ca:parseInt(fv(m,'CA','AC'),10)||10,initB:0,skills:line(m.text,'Perícias|Skills'),inv:(cur||{}).inv||'',concept:'Sidekick',notes:(cur||{}).notes||'',status:(cur||{}).status||'Ativo',star:!!(cur||{}).star,upd:Date.now()};
 const owner=store(rec,cur&&cur.owner);close();toast(cur?'Sidekick salvo.':'Sidekick criado.');location.hash='#personagens/ver/'+owner+'~'+rec.id;render()}
function remove(el){const cur=findChar(S.skform.key);if(!cur||!pode(cur))return;if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Confirmar exclusão';return}
 const lst=((S.chars[cur.owner]||{}).list||[]).filter(x=>x.id!==cur.id);S.chars[cur.owner]={list:lst};put('hub_chars/'+cur.owner,{list:lst});close();toast('Sidekick excluído.');location.hash='#personagens/sidekicks';render()}
function link(key,pcKey){const c=findChar(key);if(!c||!asGM())return;const pc=pcKey?findChar(pcKey):null;const rec={...c,pc:pcKey};
 if(!pc)for(const k of LINKS)rec[k]='';store(rec,c.owner);toast(pc?'Sidekick vinculado.':'Vínculo retirado.');renderNow()}

const row=c=>`<div class="nrow"><div class="nbody" role="link" tabindex="0" data-a="nopen" data-h="#personagens/ver/${h(keyOf(c))}"><h3>${h(c.name)}</h3><div class="nsub">${h([c.race,c.cls+' Lv. '+c.level].join(' · '))}</div></div><div class="nright"><select data-sklink="${h(keyOf(c))}" aria-label="Personagem jogador de ${h(c.name)}">${pcOpts(c.pc||'')}</select><button class="sm" data-a="skedit" data-v="${h(keyOf(c))}">Editar</button></div></div>`;
/* #personagens/sidekicks: onde o mestre atrela cada sidekick a um personagem jogador */
window.skPage=()=>{const all=sks(),list=pcs(),free=all.filter(c=>!list.some(p=>keyOf(p)===c.pc));
 const groups=list.map(p=>[p,all.filter(c=>c.pc===keyOf(p))]).filter(g=>g[1].length);
 const sec=(t,l)=>`<section class="ngrp"><h2>${h(t)} <span class="cnt2">(${l.length})</span></h2><div class="nlist">${l.map(row).join('')}</div></section>`;
 return`<div class="vstack npg">${nHead('Sidekicks dos Personagens','Escolha, em cada sidekick, o personagem jogador a que ele fica atrelado.')}<div class="row"><button class="p" data-a="skopen">Criar Sidekick</button></div>
 ${free.length?sec('Sem personagem',free):''}${groups.map(([p,l])=>sec(pcLabel(p),l)).join('')}${all.length?'':'<div class="empty">Nenhum sidekick criado.</div>'}</div>`};
/* na ficha: do sidekick (criatura e características da classe) ou do personagem (seus sidekicks) */
window.skSheet=c=>{
 if(!c.sk){const l=sks().filter(x=>x.pc===keyOf(c));return l.length?`<section class="ngrp"><h2>Sidekicks</h2><div class="nlist">${l.map(x=>`<div class="nrow" role="link" tabindex="0" data-a="nopen" data-h="#personagens/ver/${h(keyOf(x))}"><div class="nbody"><h3>${h(x.name)}</h3><div class="nsub">${h(x.race+' · '+x.cls+' Lv. '+x.level)}</div></div></div>`).join('')}</div></section>`:''}
 const pc=c.pc?findChar(c.pc):null,m=(window.RGextra?window.RGextra('Monstros'):[]).find(x=>x.k===c.sk.mon);
 const re={expert:/expert|especialista/i,caster:/spellcaster|conjurador/i,warrior:/warrior|combatente/i}[c.sk.cls];
 const rule=(window.RGextra?window.RGextra('Regras'):[]).find(x=>/sidekick/i.test(x.k+' '+x.name)&&re.test(x.k+' '+x.name));
 const feats=rule?String(rule.text).split(/\n(?=#{2,4} )/).filter(p=>{const q=p.match(/^#{2,4} (?:Level|N[ií]vel) (\d+)/);return q&&+q[1]<=c.level}):[];
 return`<section class="ngrp"><h2>Sidekick</h2><div class="box nkvs"><div class="nkv"><small>Personagem jogador</small><span>${pc?h(pc.name):'Nenhum'}</span></div><div class="nkv"><small>Bônus de Proficiência</small><span>+${prof(c.level)}</span></div></div>${pode(c)?`<div class="row"><button data-a="skedit" data-v="${h(keyOf(c))}">Editar Sidekick</button></div>`:''}</section>
 <section class="ngrp"><h2>Características de ${h(c.cls)}</h2><div class="box rgmd">${feats.length?RG.md(feats.join('\n\n')):'<p>O texto das regras de sidekick ainda não foi importado na Biblioteca.</p>'}</div></section>
 ${m?`<section class="ngrp"><h2>Criatura: ${h(m.name)}</h2><div class="box rgmd">${RG.md(m.text)}</div></section>`:''}`};
window.skForm=form;
document.addEventListener('click',ev=>{const el=ev.target.closest&&ev.target.closest('[data-a^="sk"]');if(!el)return;const a=el.dataset.a;
 if(a==='skopen')form();else if(a==='skedit')form(el.dataset.v);else if(a==='sksave')save();else if(a==='skdel')remove(el);else if(a==='skview'){S.skv=el.dataset.v;renderNow()}});
document.addEventListener('change',ev=>{const el=ev.target;if(el.dataset&&el.dataset.sklink){link(el.dataset.sklink,el.value);el.blur();return}
 const f=el.closest&&el.closest('#skf');if(!f)return;
 if(el.name==='mon'){const n=f.elements.name,m=monsters().find(x=>x.k===el.value);if(m&&!n.value)n.value=m.name}
 if(el.name==='pc'){const pc=el.value?findChar(el.value):null;if(pc)f.elements.level.value=avgLevel(allChars(),pc)}
 preview()});
})();
