/* Efeitos dos itens mágicos na ficha (pedido do Rafael, 2026-12-28). Não há sintonização:
   vale o que o personagem possui e está usando (um item por espaço). Puro; testado em tests/itens.test.mjs. */
(function(){
'use strict';
const CR=window.CR=window.CR||{};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
const semSufixo=n=>norm(String(n||'').replace(/\s*\([^)]*\)\s*$/,''));
const RARO=n=>{const t=norm((String(n).match(/\(([^)]*)\)\s*$/)||[])[1]||'');return/lendario|legendary/.test(t)?4:/muito raro|very rare/.test(t)?3:/incomum|uncommon/.test(t)?1:/raro|rare/.test(t)?2:0};

/* "Arco Longo +1", "Cota de Malha +2", "Escudo +3": o nome é só o da peça (pedido do Rafael, 2026-12-29) */
const maisN=n=>{const m=String(n||'').replace(/\s*×\s*\d+\s*$/,'').trim().match(/^(.+?) \+([123])$/);if(!m)return null;const k=norm(m[1]),b=+m[2];const igual=y=>[y.n,y.pt,y.en].some(t=>t&&norm(t)===k);
 if(/^(escudo|shield)$/.test(k))return{k:'shield-1-2-or-3',base:'',r:b};
 const w=((CR.weapons&&CR.weapons())||[]).find(igual);if(w)return{k:'weapon-1-2-or-3',base:w.id,r:b};
 const a=((CR.armors&&CR.armors())||[]).find(igual);return a&&a.k!=='S'?{k:'armor-1-2-or-3',base:a.id,r:b+1}:null};

/* números que entram sozinhos na ficha; o resto continua sendo lido na página do item */
const FX={
 'cloak-of-protection':{ac:1,save:1},'ring-of-protection':{ac:1,save:1},'rod-of-alertness':{ac:1,save:1},'scarab-of-protection':{ac:1},
 'stone-of-good-luck-luckstone':{save:1,check:1},'robe-of-stars':{save:1},
 'bracers-of-defense':{acSemArmadura:2},'bracers-of-archery':{arcoDano:2},
 'gauntlets-of-ogre-power':{fixa:{FOR:19}},'amulet-of-health':{fixa:{CON:19}},'headband-of-intellect':{fixa:{INT:19}},
 'belt-of-giant-strength':{fixaRar:{FOR:[21,21,21,23,27]}},'belt-of-dwarvenkind':{soma:{CON:2}},
 'goggles-of-night':{dv:18},'boots-of-striding-and-springing':{spMin:9},'winged-boots':{voo:1},
 'ring-of-swimming':{natacao:12},'cloak-of-the-manta-ray':{natacao:18},'gloves-of-swimming-and-climbing':{escalada:1,natacao:1},'slippers-of-spider-climbing':{escalada:1},
 'dwarven-plate':{armadura:2},'demon-armor':{armadura:1},'dragon-scale-mail':{armadura:1},'elven-chain':{armadura:1},'glamoured-studded-leather':{armadura:1},'efreeti-chain':{armadura:3},'tramontane-armor':{armadura:1},'salubrious-armor':{armadura:1},
 'armor-1-2-or-3':{armaduraRar:[0,0,1,2,3]},'shield-1-2-or-3':{escudoRar:[0,1,2,3,3]},'shield-of-the-cavalier':{escudo:2},
 'wand-of-the-war-mage-1-2-or-3':{magiaAtkRar:[1,1,2,3,3]},'rod-of-the-pact-keeper':{magiaAtkRar:[1,1,2,3,3],magiaCdRar:[1,1,2,3,3]},
 'weapon-1-2-or-3':{armaRar:[1,1,2,3,3]}};

/* espaço do corpo que cada item ocupa; sem espaço = basta carregar */
function espaco(k,kind){
 if(kind==='w'||/^(shield|wand|rod|staff|stone|ioun|potion|scroll)/.test(k)||/-shield$|ammunition/.test(k))return'';
 if(/^ring-/.test(k))return'ring';if(/^(cloak|mantle|cape)|-cloak$/.test(k))return'shoulders';if(/^robe/.test(k))return'body';
 if(/^(amulet|necklace|periapt|talisman|brooch|scarab|medallion)/.test(k))return'neck';if(/^(boots|slippers)|-boots$/.test(k))return'feet';if(/^(gloves|gauntlets)/.test(k))return'hands';
 if(/^bracers/.test(k))return'arms';if(/^belt/.test(k))return'waist';if(/^(goggles|eyes|lenses|mask)/.test(k))return'face';if(/^(headband|helm|hat|circlet|crown|cap-)/.test(k))return'head';
 return kind==='a'?'torso':''}

/* o que o personagem tem consigo: kit inicial, compras e o que está no inventário da ficha.
   eq.inv = inventário da mesa; eq.seen = o que veio da criação (para não contar de novo o que foi devolvido). */
const semQtd=n=>String(n||'').replace(/\s*×\s*\d+\s*$/,'').trim();
function consigo(b){const eq=b.eq||{};const criacao=CR.eqList?CR.eqList(b):[...(eq.buy||[]),...(eq.magic||[])].map(x=>x.n);
 const daCriacao=new Set([...(eq.seen||[]),...criacao].map(n=>norm(semQtd(n))));
 /* tudo o que veio de classe, antecedente e compra vale; o inventário soma o que foi achado na aventura */
 return[...criacao,...(eq.inv||[]).filter(n=>!daCriacao.has(norm(semQtd(n))))]}
const chave=n=>norm(semQtd(n).replace(/\([^)]*\)/g,'').replace(/\s\+\d+$/,'').replace(/^\d+\s*[x×]?\s+/,''));
const singular=k=>k.split(' ').map(p=>p.replace(/s$/,'')).join(' ');
function posse(b){const nomes=consigo(b);const w=new Set(),a=new Set();
 const mapa=lista=>{const m=new Map();for(const x of lista||[])for(const t of[x.n,x.pt,x.en])if(t)m.set(norm(t),x.id);return m};
 const W=mapa(CR.weapons&&CR.weapons()),A=mapa(CR.armors&&CR.armors());for(const t of['escudo','shield','escudo padrao'])A.set(t,'escudo-padrao');
 /* o que foi comprado vale pelo código da compra */
 for(const x of(b.eq||{}).buy||[]){const[t,id]=String(x.k||'').split(':');if(t==='w'&&id)w.add(id);if(t==='a'&&id)a.add(id)}
 for(const n of nomes){const k=chave(n);const s=singular(k);const wi=W.get(k)||W.get(s);if(wi)w.add(wi);
  /* "Foco Druídico (Bordão)" também é a arma */
  const par=norm((String(n).match(/\(([^)]*)\)/)||[])[1]||'');if(/^(foco|focus|druidic focus|arcane focus)/.test(k)&&W.get(par))w.add(W.get(par));const ai=A.get(k)||A.get(s);if(ai)a.add(ai)}
 /* item mágico: a arma, armadura ou escudo de base também passa a ser do personagem (pedido do Rafael, 2026-12-29) */
 const lib=new Map(((CR.magic&&CR.magic())||[]).map(m=>[norm(m.n),m]));
 for(const n of nomes){const q=semQtd(n),m=lib.get(norm(q))||lib.get(semSufixo(q));if(!m)continue;
  if(m.fixed)(m.kind==='w'?w:a).add(m.fixed);
  for(const p of(String(q).match(/\(([^)]*)\)/g)||[]).join(',').replace(/[()]/g,',').split(',')){const k=norm(p);if(!k)continue;if(m.kind==='w'&&W.get(k))w.add(W.get(k));if(m.kind==='a'&&A.get(k))a.add(A.get(k))}}
 return{w,a,nomes}}
CR.posse=posse;
/* regras do próprio personagem: restrição do item (classe, raça, conjurador) e treino com a peça */
const CLASSES={bard:/bard/,cleric:/cleri/,druid:/drui/,paladin:/paladin/,ranger:/patrulheiro|ranger/,sorcerer:/feiticeiro|sorcerer/,warlock:/bruxo|warlock/,wizard:/\bmago\b|wizard/};
function quem(b){const ord=(CR.clsMap?CR.clsMap(b).ord:[])||[];const P=CR.profsOf?CR.profsOf(b):null;
 const sub=ord.map(c=>String(CR.subOf?CR.subOf(b,c)||'':''));
 const conjura=ord.some(c=>CLASSES[c])||sub.some(s=>/eldritch-knight|arcane-trickster/.test(s))||Object.values(b.sp||{}).some(l=>(l||[]).length);
 return{cls:ord,race:String(b.race||''),conjura,arm:P?P.arm:null,P}}
function podeUsar(m,q,temCinturao){if(!m)return true;const r=norm(m.res);
 if(r&&!/escolhid|chosen|humanoid/.test(r)){
  if(/anao|dwarf/.test(r)){if(!(/dwarf|duergar|anao/.test(q.race)||temCinturao))return false}
  else if(/conjurador|spellcaster/.test(r)){if(!q.conjura)return false}
  else{const pede=Object.keys(CLASSES).filter(c=>CLASSES[c].test(r));if(pede.length&&!pede.some(c=>q.cls.includes(c)))return false}}
 /* armadura e escudo pedem treino (a cota élfica dispensa) */
 if(q.arm&&m.kind==='a'&&m.id!=='elven-chain'){if(/shield/.test(m.id))return q.arm.has('S');const base=m.fixed&&(CR.armors?CR.armors():[]).find(a=>a.id===m.fixed);if(base)return q.arm.has(base.k);return['L','M','H'].some(k=>q.arm.has(k))}
 return true}
CR.magicPode=(b,m)=>podeUsar(m,quem(b),consigo(b).some(n=>/cinturao do povo anao|belt of dwarvenkind/.test(norm(n))));
/* os itens mágicos possuídos */
function possuidos(b){const eq=b.eq||{};const lib=(CR.magic?CR.magic():[])||[];const porNome=new Map(lib.map(m=>[norm(m.n),m]));const porK=new Map(lib.map(m=>[m.id,m]));
 const out=[];const add=(k,n)=>{if(out.some(x=>norm(x.n)===norm(n)))return;const m=porK.get(k)||{};const fx=FX[k]||{};const kind=fx.armaRar?'w':fx.armadura||fx.armaduraRar?'a':m.kind||'';const p=maisN(n);out.push({k,n,m,fx,kind,slot:espaco(k,kind),r:p?p.r:RARO(n),base:p?p.base:''})};
 const nomes=consigo(b);const tem=new Set(nomes.map(n=>norm(semQtd(n))));
 for(const x of eq.magic||[])if(tem.has(norm(semQtd(x.n))))add(x.k,x.n);
 for(const n of nomes){const q=semQtd(n);const m=porNome.get(norm(q))||porNome.get(semSufixo(q));if(m)add(m.id,q);else{const p=maisN(q);if(p&&porK.has(p.k))add(p.k,q)}}
 return out}

/* espaço → nome do item. body[s] '' = o jogador deixou vazio; sem valor = veste sozinho o que couber */
function vestidos(b,lista){const body=(b.eq||{}).body||{};const S={};const tem=n=>lista.find(x=>norm(x.n)===norm(n));
 const SLOTS=['head','face','neck','shoulders','torso','body','arms','hands','ring1','ring2','waist','feet'];
 for(const s of SLOTS)if(body[s]&&tem(body[s])&&CR.magicPode(b,tem(body[s]).m))S[s]=tem(body[s]).n;
 for(const x of lista){if(!x.slot||!CR.magicPode(b,x.m)||Object.values(S).some(n=>norm(n)===norm(x.n)))continue;
  const livre=(x.slot==='ring'?['ring1','ring2']:[x.slot]).find(s=>S[s]==null&&body[s]==null);if(livre)S[livre]=x.n}
 return S}

function efeitos(b){const lista=possuidos(b),S=vestidos(b,lista);const usando=Object.values(S).map(norm);
 const ativos=lista.filter(x=>(!x.slot||usando.includes(norm(x.n)))&&CR.magicPode(b,x.m));
 const e={lista,ativos,espacos:S,ac:[],acSemArmadura:[],save:0,check:0,fixa:{},soma:{},armas:[],armaduras:[],escudos:[],magiaAtk:0,magiaCd:0,dv:0,spMin:0,voo:false,natacao:0,escalada:false,arcoDano:0,nomes:[]};
 const max=(o,k,v)=>{o[k]=Math.max(o[k]||0,v)};
 for(const x of ativos){const f=x.fx,r=x.r;
  if(f.ac)e.ac.push([f.ac,x.n]);if(f.acSemArmadura)e.acSemArmadura.push([f.acSemArmadura,x.n]);
  e.save+=f.save||0;e.check+=f.check||0;
  for(const k in f.fixa||{})max(e.fixa,k,f.fixa[k]);for(const k in f.fixaRar||{})max(e.fixa,k,f.fixaRar[k][r]);for(const k in f.soma||{})max(e.soma,k,f.soma[k]);
  e.dv+=f.dv||0;e.spMin=Math.max(e.spMin,f.spMin||0);if(f.voo)e.voo=true;if(f.natacao)e.natacao=Math.max(e.natacao,f.natacao);if(f.escalada)e.escalada=true;e.arcoDano=Math.max(e.arcoDano,f.arcoDano||0);
  if(f.magiaAtkRar)e.magiaAtk=Math.max(e.magiaAtk,f.magiaAtkRar[r]);if(f.magiaCdRar)e.magiaCd=Math.max(e.magiaCd,f.magiaCdRar[r]);
  const base=x.m.fixed||x.base||(()=>{const s=norm((String(x.n).match(/\(([^)]*)\)\s*$/)||[])[1]||'').split(',')[0].trim();const p=x.kind==='w'?CR.weapons&&CR.weapons():x.kind==='a'?CR.armors&&CR.armors():[];return((p||[]).find(y=>norm(y.n)===s)||{}).id||''})();
  if(x.kind==='w'&&base){const t=String(x.m.md||'').match(/\+\s?([123]) (?:nas jogadas de ataque e de dano|bonus to attack rolls and damage)/i);e.armas.push({base,n:x.n,bonus:f.armaRar?f.armaRar[r]:t?+t[1]:0})}
  if(f.armadura||f.armaduraRar)e.armaduras.push({base,n:x.n,bonus:f.armadura||f.armaduraRar[r]});
  if(f.escudo||f.escudoRar)e.escudos.push({n:x.n,bonus:f.escudo||f.escudoRar[r]});
  if(Object.keys(f).length)e.nomes.push(x.n)}
 return e}
CR.magicFx=efeitos;CR.magicSlot=espaco;
})();
