/* Ficha de mesa: PV, descansos, recursos, espaços de magia, Concentração Expandida, condições,
   exaustão, testes contra a morte, rolagens e inventário. O estado fica em personagem.play. */
(function(){
'use strict';
const CR=window.CR,D=window.CRD;const{esc,sg}=CR;const{AB,C}=D;

/* ---------- regras ---------- */
const CAST_LV={full:k=>k,half:k=>Math.ceil(k/2),art:k=>Math.ceil(k/2),third:k=>Math.floor(k/3),pact:k=>k};
/* nível de conjurador para a tabela de coexistência (Regra da Casa 02) */
CR.casterLevel=b=>{let sp=0,pact=0;for(const x of CR.casts(b)){const v=CAST_LV[x.cast.type](x.k);if(x.cast.type==='pact')pact=v;else sp+=v}return Math.min(20,Math.max(sp,pact,1))};
/* a combinação de categorias é permitida neste nível? */
CR.concOk=(cats,lv)=>{if(cats.length<=1)return true;if(lv<5)return false;
 if(cats.some(c=>!/^C[MIZL]$/.test(c)))return false; /* sem categoria não combina */
 const cl=cats.filter(c=>c==='CL').length,big=cats.filter(c=>c!=='CL');
 if(lv===20&&cats.length===2&&big.length===2)return big.includes('CM')&&(big.includes('CI')||big.includes('CZ'));
 if(big.length>1)return false;
 if(lv<10)return big.length?cl<=1:cl<=2;
 return cl<=2};
const CAT={CM:'Concentração Maior',CI:'Concentração de Invocação',CZ:'Concentração de Zona',CL:'Concentração Leve'};
const RULE=lv=>lv<5?'Uma magia de concentração, de qualquer categoria.':lv<10?'Uma CM, CI ou CZ + uma CL; ou duas CL.':lv<20?'Uma CM, CI ou CZ + duas CL.':'Uma CM, CI ou CZ + duas CL; ou uma CM + uma CI; ou uma CM + uma CZ.';
/* recursos com usos: {k,n,max,sr:'all'|1|0, act:'A'|'B'|'R'|''}. sr = quanto volta no descanso curto */
CR.resources=(b,d)=>{const out=[];const{m}=CR.clsMap(b);const M=d.M,pb=d.pb;const lv=d.lvl;const ge=(k,t)=>t.reduce((a,[l,v])=>k>=l?v:a,0);
 const add=(k,n,max,sr,act)=>{if(max>0)out.push({k,n,max,sr:sr||0,act:act||''})};
 if(m.barbarian)add('rage','Fúria',ge(m.barbarian,[[1,2],[3,3],[6,4],[12,5],[17,6]]),1,'B');
 if(m.bard)add('bardic','Inspiração de bardo',Math.max(1,M.CAR),m.bard>=5?'all':0,'B');
 if(m.cleric){add('cd-c','Canalizar divindade (Clérigo)',ge(m.cleric,[[2,2],[6,3],[18,4]]),1,'A');if(m.cleric>=10)add('interv','Intervenção divina',1,0,'A')}
 if(m.druid)add('wild','Forma selvagem',ge(m.druid,[[2,2],[6,3],[17,4]]),1,'B');
 if(m.fighter){add('wind','Retomar o fôlego',ge(m.fighter,[[1,2],[4,3],[10,4]]),1,'B');add('surge','Surto de ação',ge(m.fighter,[[2,1],[17,2]]),'all','');add('indom','Indomável',ge(m.fighter,[[9,1],[13,2],[17,3]]),0,'')}
 if(m.monk>=2)add('focus','Foco do monge',m.monk,'all','B');
 if(m.paladin){add('lay','Cura pelas mãos (PV)',5*m.paladin,0,'B');if(m.paladin>=2)add('smite','Destruição do paladino (sem espaço)',1,0,'B');add('cd-p','Canalizar divindade (Paladino)',ge(m.paladin,[[3,2],[11,3]]),1,'');if(m.paladin>=5)add('steed','Montaria fiel (sem espaço)',1,0,'A')}
 if(m.ranger)add('mark',"Inimigo favorito",ge(m.ranger,[[1,2],[5,3],[9,4],[13,5],[17,6]]),0,'B');
 if(m.rogue>=20)add('luckR','Golpe de sorte',1,'all','');
 if(m.sorcerer){add('innate','Feitiçaria inata',2,0,'B');if(m.sorcerer>=2)add('sorc','Pontos de feitiçaria',m.sorcerer,0,'')}
 if(m.warlock){if(m.warlock>=2)add('cunning','Astúcia mágica',1,0,'');for(const[l,c]of[[11,6],[13,7],[15,8],[17,9]])if(m.warlock>=l)add('arc'+c,`Arcano místico (${c}º círculo)`,1,0,'A')}
 if(m.wizard)add('arcrec','Recuperação arcana',1,0,'');
 if(m.artificer){add('tinker','Magia de funileiro',Math.max(1,M.INT),0,'A');if(m.artificer>=7)add('flash','Lampejo de genialidade',Math.max(1,M.INT),0,'R')}
 const r=b.race;
 if(r==='aasimar'){add('heal','Mãos curativas',1,0,'A');if(lv>=3)add('celest','Revelação celestial',1,0,'B')}
 if(r==='dragonborn'){add('breath','Arma de sopro',pb,0,'A');if(lv>=5)add('flight','Voo dracônico',1,0,'B')}
 if(r==='dwarf')add('stone','Astúcia de pedra',pb,0,'B');
 if(r==='goliath'){add('giant','Ancestralidade gigante',pb,0,{cloud:'B',stone:'R',storm:'R'}[b.sub]||'');if(lv>=5)add('large','Forma grande',1,0,'B')}
 if(r==='orc'){add('rush','Surto de adrenalina',pb,'all','B');add('relent','Resistência implacável',1,0,'')}
 /* traços com usos das linhagens e raças (pedido do Rafael, 2026-12-29); o nome é o do traço, para a descrição acompanhar */
 const racial={'elf:eladrin':['feystep','Passo Feérico'],'elf:shadar':['raven','Bênção da Rainha Corvo'],'genasi:earth':['stonemerge','Fundir-se à Pedra'],'firbolg:':['hidden','Passo Oculto'],'harengon:':['hop','Salto de Coelho'],'shifter:':['shift','Transmutação']}[r+':'+((r==='elf'||r==='genasi')?b.sub||'':'')];
 if(racial)add(racial[0],racial[1],pb,0,'B');
 if(r==='gnome'&&b.sub==='forest')add('speak','Falar com Animais (sem espaço)',pb,0,'A');
 if(CR.featsOf(b).some(f=>f.f.id==='lucky'))add('lucky','Pontos de sorte',pb,0,'');
 return out};
const FREE={rogue:[[2,'B','Ação ardilosa (Disparada, Desengajar ou Esconder-se)'],[3,'B','Mira firme'],[5,'R','Esquiva sobrenatural']],monk:[[1,'B','Golpe desarmado (Artes marciais)'],[3,'R','Desviar ataques'],[4,'R','Queda lenta']],fighter:[],barbarian:[],ranger:[],paladin:[],bard:[[7,'R','Contraencanto']]};
/* descrição do que todo personagem ou a classe já tem (usada quando o texto da Biblioteca não vem junto) */
const DESC={'Ataque de oportunidade':'Quando uma criatura que você vê sai do seu alcance usando a ação, ação bônus, reação ou deslocamento dela, você pode usar sua Reação para fazer um ataque corpo a corpo com arma ou um Golpe Desarmado contra ela.',
 'Esquiva sobrenatural':'Quando um atacante que você vê acerta você com um ataque, use sua Reação para reduzir o dano pela metade.',
 'Desviar ataques':'Quando um ataque acerta você causando dano concussão, perfurante ou cortante, use sua Reação para reduzir o dano em 1d10 + seu modificador de Destreza + seu nível de Monge.',
 'Queda lenta':'Ao cair, use sua Reação para reduzir o dano da queda em cinco vezes o seu nível de Monge.',
 'Contraencanto':'Quando você ou uma criatura a até 9 m falha em uma salvaguarda contra ficar Amedrontado ou Enfeitiçado, use sua Reação para que a salvaguarda seja refeita com Vantagem.'};
const CONDS=['Agarrado','Amedrontado','Atordoado','Caído','Cego','Contido','Enfeitiçado','Envenenado','Incapacitado','Inconsciente','Invisível','Paralisado','Petrificado','Surdo'];
const BODY=[['head','Cabeça'],['face','Rosto'],['neck','Garganta'],['shoulders','Ombros'],['torso','Torso'],['body','Corpo'],['arms','Braços'],['hands','Mãos'],['ring1','Anel 1'],['ring2','Anel 2'],['waist','Cintura'],['feet','Pés']];

/* ---------- visuais da ficha (tela e PDF) ---------- */
const LOOKS=[['arcano','Arcano','Escuro e moderno','#2f8ff5'],['grimorio','Grimório','Pergaminho e serifa','#8a2b1f'],['cristal','Cristal','Claro, bom para imprimir','#2f8ff5']];
const COLORS=[['#2f8ff5','Azul'],['#8b6cf0','Violeta'],['#d6457a','Rosa'],['#b8322f','Vermelho'],['#d9771f','Laranja'],['#b8901c','Dourado'],['#2f9e6b','Verde'],['#0f93ad','Ciano']];
CR.LOOKS=LOOKS;CR.COLORS=COLORS;
CR.bodyName=k=>(BODY.find(x=>x[0]===k)||[])[1];
CR.lookOf=c=>{const l=((c||{}).play||{}).look||{};const t=LOOKS.find(x=>x[0]===l.theme)||LOOKS[0];return{theme:t[0],color:/^#[0-9a-f]{6}$/i.test(l.color||'')?l.color:t[3]}};
const lookBar=(look)=>`<div class="pm-lookbar"><span>Visual</span>${LOOKS.map(([k,n,t])=>`<button class="pm-look pm-look-${k}${look.theme===k?' on':''}" data-m="look" data-arg="${k}" aria-pressed="${look.theme===k}" title="${t}"><i></i>${n}</button>`).join('')}<span>Cor</span>${COLORS.map(([v,n])=>`<button class="pm-sw${look.color===v?' on':''}" data-m="color" data-arg="${v}" style="--sw:${v}" aria-label="Cor ${n}" title="${n}" aria-pressed="${look.color===v}"></button>`).join('')}<input type="color" class="pm-pick" value="${look.color}" data-mc="color" aria-label="Outra cor" title="Outra cor"></div>`;

/* ---------- estado ---------- */
/* as moedas da ficha valem sempre o saldo do personagem (ouro inicial, compras, devoluções e ajustes) */
/* só PO: sobras antigas em outras moedas entram no total, arredondado a favor do jogador */
const emPO=k=>Math.ceil((+k.pl||0)*10+(+k.po||0)+(+k.pp||0)/10+(+k.pc||0)/100-1e-6);
function acertaMoedas(p,total){const po=Math.max(0,Math.ceil(total-1e-6)),k=p.coins;if(k&&k.po===po&&Object.keys(k).length===1)return;p.coins={po}}
/* nomes que só diferem em maiúsculas são o mesmo item */
const low=n=>String(n).toLowerCase();
function mescla(p,lista,antes){const conta=l=>l.reduce((m,n)=>m.set(low(n),(m.get(low(n))||0)+1),new Map());const a=conta(antes),l=conta(lista);
 const base=n=>low(n).replace(/\s*×\s*\d+$/,''),uso=new Set();
 p.items=p.items.filter(i=>{const sai=a.has(low(i.n))&&!l.has(low(i.n));if(sai&&i.eq)uso.add(base(i.n));return!sai});
 const tem=new Set(p.items.map(i=>low(i.n))),vez=new Map();
 for(const n of lista){const k=low(n),v=(vez.get(k)||0)+1;vez.set(k,v);const ja=a.get(k)||0;
  if(v>ja&&(ja>0||!tem.has(k))){p.items.push({n,eq:uso.has(base(n))});tem.add(k)}}}
/* o que passou a ser comprado deixa de estar só "achado" */
function pago(p,lista){const k=n=>low(n).replace(/\s*×\s*\d+$/,''),s=new Set(lista.map(k));for(const i of p.items)if(i.achado&&s.has(k(i.n)))delete i.achado}
function state(c,d){const p=c.play=c.play||{};p.used=p.used||{};p.slots=p.slots||{};p.hdUsed=p.hdUsed||{};p.cond=p.cond||[];p.conc=p.conc||[];p.ds=p.ds||{s:0,f:0};p.body=p.body||{};p.temp=+p.temp||0;p.exh=+p.exh||0;
 acertaMoedas(p,d.gold.total);
 const lista=CR.eqList(c.b,d);
 if(!p.items){p.items=lista.map(n=>({n,eq:false}));p.seen=lista.slice()}
 /* compras e devoluções feitas depois na criação entram e saem do inventário */
 else{mescla(p,lista,p.seen||[]);p.seen=lista.slice()}
 /* quem estava com a vida cheia continua cheio quando o máximo muda */
 const full=c.hp!=null&&c.hp!==''&&+c.hpMax>0&&+c.hp>=+c.hpMax;c.hpMax=d.hp;if(full||c.hp==null||c.hp==='')c.hp=d.hp;c.hp=Math.max(0,Math.min(d.hp,+c.hp||0));
 return p}
/* aplica uma ação da ficha; devolve texto para avisar (ou '') */
CR.playApply=function(c,d,act,arg,val,gm){const p=state(c,d),b=c.b;const res=CR.resources(b,d);const num=Math.max(0,Math.floor(+val||0));
 const{m,ord}=CR.clsMap(b);
 if(act==='dmg'){let n=num;const t=Math.min(p.temp,n);p.temp-=t;n-=t;const was=c.hp;c.hp=Math.max(0,c.hp-n);
  if(p.conc.length&&num){const dc=Math.min(30,Math.max(10,Math.floor(num/2))+2*(p.conc.length-1));return`Faça o teste de concentração: Constituição CD ${dc}.`}
  if(was>0&&c.hp===0){p.ds={s:0,f:0};return'0 PV: comece os testes contra a morte.'}return''}
 if(act==='heal'){if(num&&c.hp===0)p.ds={s:0,f:0};c.hp=Math.min(d.hp,c.hp+num);return''}
 if(act==='temp'){p.temp=Math.max(p.temp,num);return''}
 if(act==='use'){const r=res.find(x=>x.k===arg);if(r)p.used[arg]=Math.max(0,Math.min(r.max,(p.used[arg]||0)+(+val||1)));return''}
 if(act==='slot'){const[k,i]=arg.split(':');p.slots[k]=p.slots[k]===+i?+i-1:+i;return''}
 if(act==='hd'){const cl=arg;const left=m[cl]-(p.hdUsed[cl]||0);if(left<1)return'Sem dados de vida desse tipo.';p.hdUsed[cl]=(p.hdUsed[cl]||0)+1;const die=C[cl].hd;const roll=num||1+Math.floor(Math.random()*die);const got=Math.max(1,roll+d.M.CON);c.hp=Math.min(d.hp,c.hp+got);return`Dado de vida d${die}: ${roll} ${sg(d.M.CON)} = ${got} PV recuperados.`}
 if(act==='sr'){for(const r of res){if(r.sr==='all')delete p.used[r.k];else if(r.sr===1&&p.used[r.k])p.used[r.k]--}delete p.slots.pact;return'Descanso curto: recursos e espaços de pacto recuperados. Gaste dados de vida para curar.'}
 if(act==='lr'){if(c.hp<1)return'É preciso ter ao menos 1 PV para começar um descanso longo.';p.used={};p.slots={};p.hdUsed={};c.hp=d.hp;p.temp=0;p.ds={s:0,f:0};p.exh=Math.max(0,p.exh-1);p.conc=[];if(b.race==='human')p.insp=true;return'Descanso longo: PV, dados de vida, espaços e recursos recuperados.'}
 /* anel de armazenar magias */
 if(act==='ringadd')return CR.ring.guardar(c,d,p,val||{},CR.spells().o);
 if(act==='ringdel'){(p.ring||[]).splice(+arg,1);return''}
 if(act==='ringcast'){const x=(p.ring||[])[+arg];if(!x||!CR.ring.emUso(p,d))return'Equipe o anel para conjurar.';p.ring.splice(+arg,1);
  const s=CR.spells().o[x.id]||{};const aviso=`${x.n} conjurada pelo anel (${x.lv}º círculo${x.dc?', CD '+x.dc:''}).`;
  if(s.conc&&!p.conc.includes(x.id)){const m2=CR.playApply(c,d,'concadd',x.id,null,gm);return m2?aviso+' '+m2:aviso}return aviso}
 if(act==='cond'){const i=p.cond.indexOf(arg);if(i<0)p.cond.push(arg);else p.cond.splice(i,1);if(['Incapacitado','Atordoado','Inconsciente','Paralisado','Petrificado'].includes(arg)&&i<0&&p.conc.length){p.conc=[];return'Incapacitado: a concentração termina.'}return''}
 if(act==='exh'){p.exh=Math.max(0,Math.min(6,p.exh+(+val||0)));return p.exh===6?'Exaustão 6: o personagem morre.':''}
 if(act==='ds'){const[k,i]=arg.split(':');p.ds[k]=p.ds[k]===+i?+i-1:+i;return p.ds.s>=3?'Estabilizado.':p.ds.f>=3?'Três falhas: o personagem morre.':''}
 if(act==='insp'){p.insp=!p.insp;return''}
 if(act==='concadd'){const x=CR.spells().o[arg];if(!x)return'';if(p.conc.includes(arg))return'';const lv=CR.casterLevel(b);const cats=[...p.conc,arg].map(id=>(CR.spells().o[id]||{}).ce||'');
  if(!CR.concOk(cats,lv))return`Combinação não permitida no nível de conjurador ${lv}. Encerre uma concentração antes. ${RULE(lv)}`;p.conc.push(arg);return''}
 if(act==='look'){if(LOOKS.some(x=>x[0]===arg))p.look={...(p.look||{}),theme:arg};return''}
 if(act==='color'){const v=String(arg||val||'');if(/^#[0-9a-f]{6}$/i.test(v))p.look={...(p.look||{}),color:v.toLowerCase()};return''}
 if(act==='concdel'){p.conc=p.conc.filter(x=>x!==arg);return''}
 /* moeda mexida na mesa vira ajuste do saldo, para a compra seguinte partir do valor certo */
 if(act==='coin'){const antes=emPO(p.coins);p.coins={po:Math.max(0,Math.round(num))};b.eq=b.eq||{};b.eq.goldAdj=Math.round((+b.eq.goldAdj||0)*100+(p.coins.po-antes)*100)/100;return''}
 if(act==='body'){const v=String(val||'').slice(0,120);/* o mesmo item não ocupa dois espaços */
  const atual=CR.magicFx(b).espacos;if(v)for(const k in atual)if(k!==arg&&atual[k]===v)p.body[k]='';p.body[arg]=v;sincroniza(c);return''}
 /* só entra em uso o que o jogador comprou ou veio de classe e antecedente; o que ele mesmo põe na mochila espera o Mestre liberar (pedido do Rafael, 2026-12-29) */
 if(act==='itemadd'){const n=String(val||'').trim().slice(0,100);if(n)p.items.push(gm?{n,eq:false}:{n,eq:false,achado:true});return''}
 if(act==='itemfree'){const it=p.items[+arg];if(it&&gm)delete it.achado;sincroniza(c);return''}
 /* item encontrado na aventura: entra na mochila sem custar ouro; se já houver, soma a quantidade */
 if(act==='itemfound'){const n=String(val||'').trim().slice(0,100);const q=Math.max(1,Math.min(999,Math.floor(+arg)||1));if(!n)return'Escolha um item na lista.';
  const re=/\s*×\s*(\d+)\s*$/;const it=p.items.find(i=>i.n.replace(re,'').toLowerCase()===n.toLowerCase());
  if(it){const tem=+((it.n.match(re)||[])[1]||1);it.n=n+' ×'+(tem+q);if(gm)delete it.achado}else p.items.push({n:n+(q>1?' ×'+q:''),eq:false,...(gm?{}:{achado:true})});return n+' foi para a mochila.'}
 if(act==='itemdel'){p.items.splice(+arg,1);return''}
 /* compra feita direto na ficha: entra nas compras do personagem e desconta o ouro */
 if(act==='itembuy'){const n=String(val||'').trim();const q=Math.max(1,Math.min(999,Math.floor(+arg)||1));if(!n)return'Escolha um item na lista.';
  const g=((CR.gear&&CR.gear())||[]).find(x=>x.n===n);const m=!g&&((CR.magic&&CR.magic())||[]).find(x=>x.n===n);
  if(m&&(m.opts.length!==1||m.kind))return'Este item tem versões: compre em Editar, na parte de equipamento.';
  if(!g&&!m)return'Escolha um item na lista.';
  const custo=g?+g.cost:+m.opts[0].cost,total=Math.round(custo*q*100)/100,saldo=CR.derive(b).gold.total;
  if(total>saldo)return`Ouro insuficiente: custa ${CR.fmtPO(total)} e há ${CR.fmtPO(saldo)}.`;
  const eq=b.eq=b.eq||{},onde=g?'buy':'magic';eq[onde]=eq[onde]||[];
  const k=g?g.id.replace(/^([wa])-/,'$1:').replace(/^(?![wa]:)/,'g:'):m.id;const ex=eq[onde].find(y=>y.k===k&&y.n===n);if(ex)ex.q=(ex.q||1)+q;else eq[onde].push({k,n,cost:custo,q});
  const[t,id]=k.split(':');if(t==='w'&&!(eq.weapons||[]).includes(id))eq.weapons=[...(eq.weapons||[]),id];
  if(t==='a'){const x=CR.armors().find(y=>y.id===id);const vaga=x&&x.k==='S'?'shield':'armor';if(x&&!eq[vaga])eq[vaga]=id}
  const lista=CR.eqList(b,CR.derive(b));mescla(p,lista,p.seen||[]);pago(p,[...lista,n]);p.seen=lista.slice();sincroniza(c);acertaMoedas(p,CR.derive(b).gold.total);
  return`Comprado: ${n}${q>1?' ×'+q:''} por ${CR.fmtPO(total)}.`}
 if(act==='itemeq'){const it=p.items[+arg];if(it&&it.achado&&!gm)return'Só dá para usar o que foi comprado. Peça ao Mestre para liberar.';if(it)it.eq=!it.eq;return''}
 if(act==='notes'){p.notes=String(val||'').slice(0,20000);return''}
 void ord;return''};

/* ---------- tela ---------- */
/* todo o equipamento que se pode encontrar, por tipo (sem preço: não desconta ouro) */
function achados(){const g=new Map();const add=(grp,n,cost)=>{if(!g.has(grp))g.set(grp,new Map());g.get(grp).set(n,cost)};
 for(const x of(CR.gear&&CR.gear())||[])add(x.grp,x.n,x.cost);for(const x of(CR.magic&&CR.magic())||[])add('Itens mágicos',x.n,x.opts.length===1&&!x.kind?x.opts[0].cost:null);
 if(!g.size)return'';
 return`<p class="pm-hint"><b>Loja</b> (armas, armaduras, escudos, equipamentos e itens mágicos): Comprar desconta o ouro. Encontrei coloca na mochila sem custo, mas só dá para usar depois que o Mestre liberar.</p><div class="pm-add pm-found"><select data-v="found" aria-label="Item encontrado"><option value="">Escolha um item…</option>${[...g].map(([k,l])=>`<optgroup label="${esc(k)}">${[...l].sort((a,z)=>a[0].localeCompare(z[0])).map(([n,c])=>`<option value="${esc(n)}">${esc(n)}${c?' — '+esc(CR.fmtPO(c)):''}</option>`).join('')}</optgroup>`).join('')}</select><input type="number" data-v="foundq" min="1" max="999" value="1" aria-label="Quantidade"><button class="sm" data-m="itembuy">Comprar</button><button class="sm s" data-m="itemfound">Encontrei</button></div>`}
const TABS=[['combate','Combate'],['ataques','Ataques'],['magias','Magias'],['pericias','Perícias e atributos'],['inventario','Inventário'],['caracteristicas','Características'],['notas','Notas']];
const ui={tab:'combate',lvl:'',atk:{}};
CR.playUi=ui;
const dots=(act,key,max,used,label)=>`<span class="pm-dots">${Array.from({length:max},(_,i)=>`<button class="pm-dot${i<used?' on':''}" data-m="${act}" data-arg="${key}:${i+1}" aria-pressed="${i<used}" aria-label="${esc(label)} ${i+1}"></button>`).join('')}</span>`;
const counter=(r,used,ro)=>r.max>12?`<div class="pm-res"><span>${esc(r.n)}</span><b>${r.max-used}<small>/${r.max}</small></b>${ro?'':`<input type="number" min="1" value="1" data-v="${r.k}" aria-label="Quantidade de ${esc(r.n)}"><button class="sm" data-m="spend" data-arg="${r.k}">Gastar</button><button class="sm" data-m="regain" data-arg="${r.k}">+</button>`}</div>`
 :`<div class="pm-res"><span>${esc(r.n)}</span><b>${r.max-used}<small>/${r.max}</small></b>${ro?'':`<button class="sm" data-m="use" data-arg="${r.k}" data-val="1"${used>=r.max?' disabled':''}>Usar</button><button class="sm" data-m="use" data-arg="${r.k}" data-val="-1"${used?'':' disabled'}>Devolver</button>`}</div>`;
const box=(t,body,cls)=>body?`<section class="pm-box${cls?' '+cls:''}"><h3>${t}</h3>${body}</section>`:'';
const rollB=(label,mod,dis)=>`<button class="pm-roll" data-m="roll" data-arg="${esc(label)}" data-val="${mod}" data-d="${dis?1:0}" title="Rolar ${esc(label)}">${sg(mod)}</button>`;
const timeKind=t=>/b[ôo]nus|bonus/i.test(t)?'B':/rea[çc][ãa]o|reaction/i.test(t)?'R':/^(1 )?(a[çc][ãa]o|action)|^a[çc][ãa]o|1 action/i.test(t)?'A':'O';

/* opts: {ro, full(html), rolls} */
/* o que a ficha muda (espaços e inventário) entra na conta do personagem */
function sincroniza(c){const b=c.b,p=c.play;if(!p)return;b.eq=b.eq||{};if(p.body)b.eq.body=p.body;if(p.items)b.eq.inv=p.items.filter(i=>!i.achado).map(i=>i.n);if(p.seen)b.eq.seen=p.seen.slice()}
/* ao salvar na criação: o que foi comprado entra no inventário e o que foi devolvido sai, mesmo que a ficha não tenha sido aberta */
CR.acertaMochila=function(c,antigo){const p=c.play;if(!p)return;if(p.coins)acertaMoedas(p,CR.derive(c.b).gold.total);if(!p.items)return;const lista=CR.eqList(c.b,CR.derive(c.b));const antes=antigo?CR.eqList(antigo,CR.derive(antigo)):p.seen||[];
 mescla(p,lista,antes);pago(p,lista);
 /* o que está marcado em Em Uso precisa estar no inventário */
 const pos=CR.posse&&CR.posse(c.b);const eq=c.b.eq||{};const uso=[...(eq.weapons||[]).map(id=>(CR.weapons().find(w=>w.id===id)||{}).n),...[eq.armor,eq.shield].map(id=>id&&(CR.armors().find(a=>a.id===id)||{}).n)].filter(Boolean);
 if(pos)for(const u of uso){const n=lista.find(x=>x.toLowerCase().startsWith(u.toLowerCase()));if(n&&!p.items.some(i=>low(i.n)===low(n)))p.items.push({n,eq:true})}
 p.seen=lista.slice();sincroniza(c)};
CR.playHtml=function(c,opts){opts=opts||{};const b=c.b;sincroniza(c);let d=CR.derive(b),p=state(c,d),ro=!!opts.ro;sincroniza(c);d=CR.derive(b);p=state(c,d);c.ca=d.ac;const res=CR.resources(b,d);const{m,ord}=CR.clsMap(b);
 const pen=-2*p.exh;const sp=Math.max(0,d.sp-1.5*p.exh);const lvC=CR.casterLevel(b);const SP=CR.spells().o;const book=CR.spellBook(b,d);
 const dis=ro?' disabled':'';
 const hdTxt=ord.map(x=>`${m[x]-(p.hdUsed[x]||0)}/${m[x]} d${C[x].hd}`).join(' · ');
 const head=`<div class="pm-head">
  <div class="pm-hp"><div><small>Pontos de vida</small><b>${c.hp}<i>/${d.hp}</i></b>${p.temp?`<em>+${p.temp} temporários</em>`:''}<div class="pm-bar"><span style="width:${Math.round(100*c.hp/Math.max(1,d.hp))}%"></span></div></div>
  ${ro?'':`<div class="pm-hpa"><input type="number" min="0" inputmode="numeric" data-v="hp" placeholder="0" aria-label="Quantidade de PV"><button class="sm" data-m="dmg" data-arg="hp">Dano</button><button class="sm" data-m="heal" data-arg="hp">Curar</button><button class="sm" data-m="temp" data-arg="hp">PV temp.</button></div>`}</div>
  <div class="pm-stats">${[['CA',d.ac],['Iniciativa',rollB('Iniciativa',d.init+pen)],['Deslocamento',String(sp).replace('.',',')+' m'+[['voo',d.fly],['natação',d.swim],['escalada',d.climb]].filter(x=>x[1]).map(([n,v])=>` <span class="pm-small">${n} ${String(v).replace('.',',')} m</span>`).join('')],['Percepção passiva',d.passive+pen],...d.spc.map(s=>[`CD de magia${d.spc.length>1?' ('+esc(s.n)+')':''}`,s.dc]),['Dados de vida',`<span class="pm-small">${hdTxt}</span>`]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
  <div class="pm-actions"><button class="sm${p.insp?' p':''}" data-m="insp"${dis} aria-pressed="${!!p.insp}">${p.insp?'★':'☆'} Inspiração heroica</button>${ro?'':'<button class="sm" data-m="sr">Descanso curto</button><button class="sm" data-m="lr">Descanso longo</button>'}
   <span class="pm-exh">Exaustão <button class="sm" data-m="exh" data-val="-1"${dis} aria-label="Diminuir exaustão">−</button><b>${p.exh}</b><button class="sm" data-m="exh" data-val="1"${dis} aria-label="Aumentar exaustão">+</button></span></div>
  ${p.exh?`<div class="pm-warn">Exaustão ${p.exh}: ${pen} nos testes de d20 e −${String(1.5*p.exh).replace('.',',')} m de deslocamento (já aplicados).</div>`:''}
  <div class="pm-conds">${CONDS.map(x=>`<button class="pm-chip${p.cond.includes(x)?' on':''}" data-m="cond" data-arg="${x}"${dis} aria-pressed="${p.cond.includes(x)}">${x}</button>`).join('')}</div>
  ${p.conc.length?`<div class="pm-conc">Concentrando em ${p.conc.map(id=>{const x=SP[id]||{n:id};return`<span class="pm-tag">${esc(x.n)} <small>${esc(x.ce||'sem categoria')}</small>${ro?'':`<button data-m="concdel" data-arg="${id}" aria-label="Encerrar ${esc(x.n)}">✕</button>`}</span>`}).join('')}</div>`:''}
  ${c.hp===0?`<div class="pm-death"><b>Testes contra a morte</b><span>Sucessos ${dots('ds','s',3,p.ds.s,'Sucesso')}</span><span>Falhas ${dots('ds','f',3,p.ds.f,'Falha')}</span>${ro?'':'<button class="sm" data-m="roll" data-arg="Teste contra a morte" data-val="0">Rolar d20</button>'}</div>`:''}
 </div>`;
 const tab=ui.tab;const tabs=`<div class="pm-tabs" role="tablist">${TABS.map(([k,n])=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}" data-m="tab" data-arg="${k}">${n}</button>`).join('')}</div>`;
 let body='';
 const spRow=x=>{const s=SP[x.id]||{};const on=p.conc.includes(x.id);return`<div class="pm-sp"><a ${x.lib?`href="${x.lib}" target="_blank" rel="noopener"`:''}>${esc(x.n)}</a><small>${esc([x.c?x.c+'º círculo':'Truque',s.time,s.range,x.src,x.tag].filter(Boolean).join(' · '))}</small><span>${s.conc?`<em title="${esc(CAT[s.ce]||'Sem categoria')}">${esc(s.ce||'C?')}</em>`:''}${s.ritual?'<em title="Ritual">R</em>':''}${s.conc&&!ro?`<button class="sm${on?' p':''}" data-m="${on?'concdel':'concadd'}" data-arg="${x.id}">${on?'Encerrar':'Concentrar'}</button>`:''}</span></div>`};
 if(tab==='combate'){
  const ms=CR.masteries(b);void ms;
  const atk=d.atk.map(a=>`<tr><td>${esc(a.n)}${a.prof?'':' <small>(sem proficiência)</small>'}</td><td>${ro?sg(a.bonus+pen):rollB('Ataque: '+a.n,a.bonus+pen)}</td><td>${ro?esc(a.dmg):`<button class="pm-roll" data-m="dmgroll" data-arg="${esc('Dano: '+a.n)}" data-val="${esc(a.dmg)}">${esc(a.dmg)}</button>`} ${esc(a.ty)}</td><td>${esc(a.props||'—')}${a.mastery?` · <b>${esc(a.mastery)}</b>`:''}</td></tr>`).join('')+d.spc.map(s=>`<tr><td>Ataque mágico (${esc(s.n)})</td><td>${ro?sg(s.atk+pen):rollB('Ataque mágico',s.atk+pen)}</td><td>CD ${s.dc}</td><td>${esc(CR.abN(s.ab))}</td></tr>`).join('');
  const table=`<div class="pm-scroll"><table class="rgt"><thead><tr><th>Ataque</th><th>Bônus</th><th>Dano</th><th>Propriedades</th></tr></thead><tbody>${atk||'<tr><td colspan="4">Nenhuma arma escolhida.</td></tr>'}<tr><td>Golpe desarmado</td><td>${ro?sg(d.M.FOR+d.pb+pen):rollB('Golpe desarmado',d.M.FOR+d.pb+pen)}</td><td>${Math.max(1,1+d.M.FOR)} concussão</td><td>—</td></tr></tbody></table></div>`;
  const col=(k,title)=>{const rs=res.filter(r=>r.act===k);const free=[];for(const cl of ord)for(const[l,a,n]of FREE[cl]||[])if(a===k&&m[cl]>=l)free.push(n);
   const sps=book.filter(x=>timeKind((SP[x.id]||{}).time||'')===k);
   if(k==='A')free.unshift('Atacar, Disparada, Desengajar, Esquivar, Ajudar, Esconder-se, Preparar, Procurar, Usar objeto');
   if(k==='R')free.unshift('Ataque de oportunidade');
   /* talentos, classe, subclasse e raça que usam essa ação, cada um com a sua descrição */
   const ac=CR.acoes?CR.acoes(b)[k]:[];const usado=new Set();
   const item=(n,de,d)=>`<li><b>${esc(n)}</b>${de?` <small>(${esc(de)})</small>`:''}${d?`<p class="pm-desc">${esc(d)}</p>`:''}</li>`;
   const lis=free.map(x=>{const y=ac.find(a=>x.startsWith(a.n));if(y)usado.add(y.n);const fixo=DESC[x];return item(x,'',fixo||(y&&y.d)||'')});
   for(const x of ac)if(!usado.has(x.n)&&!rs.some(r=>r.n===x.n))lis.push(item(x.n,x.de,x.d));
   /* recursos com usos e magias dessa ação também explicados */
   const recD=rs.map(r=>{const y=ac.find(a=>a.n===r.n);return y?item(r.n,'',y.d):''}).join('');
   const magia=x=>{const md=(SP[x.id]||{}).md;return k==='R'&&md&&CR.acoes?`<p class="pm-desc">${esc(CR.acoes.limpa(String(md).split(/\n\n+/).filter(p=>!/^\*[^*]+\*$/.test(p.trim())&&!/^\*\*(Tempo|Alcance|Componentes|Duração|Casting|Range|Components|Duration)/.test(p.trim())).join('\n')))}</p>`:''};
   return box(title,(rs.map(r=>counter(r,p.used[r.k]||0,ro)).join(''))+(lis.length||recD?`<ul class="pm-ul">${lis.join('')}${recD}</ul>`:'')+(sps.length?sps.map(x=>spRow(x)+magia(x)).join(''):''))};
  const other=res.filter(r=>!r.act);
  body=box('Ataques',table)+`<div class="pm-cols">${col('A','Ação')}${col('B','Ação bônus')}${col('R','Reação')}</div>`+box('Outros recursos',other.map(r=>counter(r,p.used[r.k]||0,ro)).join(''))}
 else if(tab==='ataques'){if(ui.atk.quem!==c.id)ui.atk={quem:c.id};body=CR.atkHtml(b,d,{st:ui.atk,pen,book,items:p.items.filter(i=>!i.achado)})}
 else if(tab==='magias'){
  const anel=CR.ring.html(c,d,p,ro,SP),temAnel=anel?box('Anel de Armazenamento de Magias',anel):'';
  const slot=[...d.slots.sl.map((n,i)=>n?`<div class="pm-res"><span>${i+1}º círculo</span>${dots('slot',String(i+1),n,p.slots[i+1]||0,'Espaço gasto de '+(i+1)+'º círculo')}<small>${n-(p.slots[i+1]||0)} livres</small></div>`:''),d.slots.pact?`<div class="pm-res"><span>Pacto (${d.slots.pact.c}º círculo)</span>${dots('slot','pact',d.slots.pact.n,p.slots.pact||0,'Espaço de pacto gasto')}<small>${d.slots.pact.n-(p.slots.pact||0)} livres</small></div>`:''].join('');
  const lvls=[...new Set(book.map(x=>x.c))].sort((a,z)=>a-z);const f=ui.lvl;
  const list=book.filter(x=>f===''||x.c===+f);
  body=temAnel+((d.spc.length||book.length)?box('Concentração Expandida',`<p class="pm-hint">Nível de conjurador ${lvC}. ${RULE(lvC)} Cada categoria além da primeira soma 2 à CD do teste.</p>`)+box('Espaços de magia',slot)+box('Magias',`<div class="pm-filter">${['',...lvls].map(l=>`<button class="pm-chip${String(f)===String(l)?' on':''}" data-m="lvl" data-arg="${l}">${l===''?'Todas':l===0?'Truques':l+'º'}</button>`).join('')}</div>${list.map(spRow).join('')||'<p class="pm-hint">Nenhuma magia escolhida.</p>'}`):temAnel?'':'<p class="pm-hint">Este personagem não conjura magias.</p>')}
 else if(tab==='pericias'){
  const ab=AB.map(k=>{const s=d.saves.find(x=>x.k===k);return`<div class="pm-ab"><small>${esc(CR.abN(k))}</small><b>${d.ab[k]}</b><span>Teste ${rollB('Teste de '+CR.abN(k),d.M[k]+pen)}</span><span class="${s.p?'p':''}">Salvaguarda ${rollB('Salvaguarda de '+CR.abN(k),s.v+pen)}</span></div>`}).join('');
  const sk=d.skills.map(s=>`<div class="pm-sk"><i class="${s.e?'e':s.p?'p':''}" title="${s.e?'Especialização':s.p?'Proficiente':'Sem proficiência'}"></i><span>${esc(s.n)} <small>${esc(CR.abN(s.a))}</small></span>${rollB(s.n,s.v+pen)}</div>`).join('');
  body=box('Atributos e salvaguardas',`<div class="pm-abs">${ab}</div>`)+box('Perícias',`<div class="pm-sks">${sk}</div>`)+box('Proficiências e idiomas',`<p><b>Armaduras:</b> ${esc(CR.armTxt([...d.P.arm].join('')))}</p><p><b>Armas:</b> ${esc(CR.wpnTxt([...d.P.wpn]))}</p><p><b>Ferramentas:</b> ${esc(d.P.tools.map(CR.toolN).join('; ')||'Nenhuma')}</p><p><b>Idiomas:</b> ${esc(d.P.langs.map(CR.langN).join(', '))}</p>`)}
 else if(tab==='inventario'){
  const coins=[['po','PO']].map(([k,n])=>`<label>${n}<input type="number" min="0" value="${p.coins[k]||0}" data-mc="coin" data-arg="${k}"${dis}></label>`).join('');
  const li=eq=>p.items.map((it,i)=>({it,i})).filter(x=>!!x.it.eq===eq).map(({it,i})=>`<div class="pm-item"><span>${esc(it.n)}${it.achado?' <small>(não comprado)</small>':''}</span>${ro?'':`${it.achado&&opts.gm?`<button class="sm" data-m="itemfree" data-arg="${i}">Liberar</button>`:''}${it.achado&&!opts.gm&&!it.eq?'':`<button class="sm" data-m="itemeq" data-arg="${i}">${eq?'Guardar':'Equipar'}</button>`}<button class="sm s" data-m="itemdel" data-arg="${i}" aria-label="Remover ${esc(it.n)}">✕</button>`}</div>`).join('')||'<p class="pm-hint">Nada aqui.</p>';
  body=box('Moedas',`<div class="pm-coins">${coins}</div>`)+box('Espaços de itens mágicos',`<p class="pm-hint">Um item por espaço (dois anéis). Não há sintonização. A lista mostra o que o personagem pode usar pela raça e classe; só dá para escolher o que ele tem.</p><div class="pm-body">${BODY.map(([k,n])=>{const cur=d.magic.espacos[k]||'';const cabe=sl=>sl&&(sl==='ring'?/^ring/.test(k):sl===k);const meus=d.magic.lista.filter(x=>cabe(x.slot));const op=meus.filter(x=>CR.magicPode(b,x.m));const proibido=meus.filter(x=>!CR.magicPode(b,x.m));
    const tenho=new Set(meus.map(x=>x.m.id));const falta=((CR.magic&&CR.magic())||[]).filter(x=>!tenho.has(x.id)&&cabe(CR.magicSlot(x.id,x.kind))&&CR.magicPode(b,x)).sort((a,c)=>a.n.localeCompare(c.n));
    return`<label>${n}<select data-mc="body" data-arg="${k}"${dis}><option value="">—</option>${op.map(x=>`<option value="${esc(x.n)}"${x.n===cur?' selected':''}>${esc(x.n)}</option>`).join('')}${proibido.length?`<optgroup label="Não pode usar">${proibido.map(x=>`<option disabled>${esc(x.n)}${x.m.res?' (só '+esc(x.m.res)+')':''}</option>`).join('')}</optgroup>`:''}${falta.length?`<optgroup label="Não possui">${falta.map(x=>`<option disabled>${esc(x.n)}</option>`).join('')}</optgroup>`:''}</select></label>`}).join('')}</div>${d.magic.nomes.length?`<p class="pm-hint">Já somados na ficha: ${d.magic.nomes.map(esc).join(', ')}.</p>`:''}`)+`<div class="pm-cols">${box('Equipado',li(true))}${box('Mochila',li(false)+(ro?'':'<div class="pm-add"><input data-v="item" placeholder="Novo item" aria-label="Novo item"><button class="sm" data-m="itemadd" data-arg="item">Adicionar</button></div>'+achados()))}</div>`}
 else if(tab==='caracteristicas'){body=opts.full||'<p class="pm-hint">Nada aqui.</p>'}
 else{
  body=box('Notas',`<textarea rows="12" data-mc="notes"${dis} aria-label="Notas">${esc(p.notes||'')}</textarea>`)}
 const look=CR.lookOf(c);const title=`<div class="pm-title"><h2>${esc(c.name||b.name||'Sem nome')}</h2><p>${esc([d.raceN,d.clsN.map(x=>x.n+' Lv. '+x.lv+(x.sub?` (${x.sub})`:'')).join(' / '),d.bgN,d.clsN.length!==1&&'Nível '+d.lvl].filter(Boolean).join(' · '))}</p></div>`;
 /* sempre apontar o que ainda falta (pedido do Rafael, 2026-12-28) */
 const falta=Object.values(CR.pending(b)).flat();const aviso=falta.length?`<details class="pm-warn pm-pend" open><summary><b>⚠ ${falta.length} ${falta.length===1?'pendência':'pendências'} nesta ficha</b> (use Editar para completar)</summary><ul>${falta.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:'';
 return`${ro?'':lookBar(look)}<div class="pm" data-wkc="${esc([...ord.map(x=>'Classes:'+x),...ord.map(x=>CR.subOf(b,x)).filter(Boolean).map(x=>'Subclasses:'+x),b.race?'Raças:'+b.race:''].filter(Boolean).join(' '))}" data-look="${look.theme}" style="--acc:${look.color}">${title}${aviso}${head}${tabs}<div class="pm-pane">${body}</div></div>`};

/* ---------- eventos ---------- */
/* host (do index.html): get(owner,id) → {char, ro}; save(owner,char); roll(expr,rótulo,nome); say(texto); redraw() */
function ctx(el){const root=el.closest('[data-play]');if(!root||!CR.playHost)return null;const[o,id]=root.dataset.play.split('~');const got=CR.playHost.get(o,id);return got&&{root,o,...got}}
function run(el,act,arg,val){const k=ctx(el);if(!k)return;const H=CR.playHost;const c=k.char;const d=CR.derive(c.b);
 if(act==='tab'){ui.tab=arg;return H.redraw()}
 if(act==='lvl'){ui.lvl=arg;return H.redraw()}
 if(CR.atkAct&&CR.atkAct(ui.atk,act,arg,val))return H.redraw();/* só na tela: quem só lê também usa */
 if(k.ro)return;
 if(act==='roll'){const m=+val||0;return H.roll('1d20'+(m<0?m:'+'+m),arg,c.name)}
 if(act==='dmgroll'){return H.roll(String(val).replace(/\s/g,''),arg,c.name)}
 const inp=v=>k.root.querySelector(`[data-v="${v}"]`);
 if(act==='dmg'||act==='heal'||act==='temp'){const x=inp('hp');val=x&&x.value;if(!+val)return H.say('Digite a quantidade de PV.')}
 if(act==='spend'||act==='regain'){const x=inp(arg);val=(act==='spend'?1:-1)*Math.max(1,+(x&&x.value)||1);act='use'}
 if(act==='itemadd'){const x=inp('item');val=x&&x.value}
 if(act==='ringadd'){const g=v=>(inp(v)||{}).value;const s=inp('ringslot');val={id:g('ringspell'),lv:g('ringlv'),who:g('ringwho'),dc:g('ringdc'),atk:g('ringatk'),slot:!!(s&&s.checked)}}
 if(act==='itemfound'||act==='itembuy'){const x=inp('found'),q=inp('foundq');val=x&&x.value;arg=q&&q.value}
 if(act==='lr'&&!confirm('Fazer um descanso longo?'))return;
 if(act==='itemdel'&&!confirm('Remover este item?'))return;
 const msg=CR.playApply(c,d,act,arg,val,k.gm);H.save(k.o,c);
 if(act==='coin'&&H.gold)H.gold(c);
 /* moedas, itens mágicos e anotações não redesenham, para não tirar o cursor do próximo campo */
 if(!['coin','body','notes'].includes(act))H.redraw();if(msg)H.say(msg)}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-m]');if(!el||el.disabled)return;e.preventDefault();run(el,el.dataset.m,el.dataset.arg,el.dataset.val)});
 document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-mc]');if(el)run(el,el.dataset.mc,el.dataset.arg,el.value)});
}
const css=`.pm{display:flex;flex-direction:column;gap:12px;min-width:0}
.pm-head,.pm-box{border:var(--bd);border-radius:12px;padding:12px 14px;background:var(--s1);display:flex;flex-direction:column;gap:10px;min-width:0}
.pm-head small,.pm-hint{color:var(--mute);font-size:12.5px;margin:0}.pm-box h3{font:700 17px var(--serif);margin:0}.pm-box p{margin:0}
.pm-hp{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;justify-content:space-between}.pm-hp>div:first-child{flex:1 1 180px}.pm-hp b{display:block;font:700 30px var(--serif)}.pm-hp b i{font-style:normal;font-size:17px;color:var(--mute)}.pm-hp em{color:var(--blue2);font-style:normal;font-size:13px}
.pm-bar{height:8px;border-radius:99px;background:#ffffff14;overflow:hidden}.pm-bar span{display:block;height:100%;background:var(--green,#3fb37a)}
.pm-hpa,.pm-actions,.pm-add,.pm-filter,.pm-conds,.pm-conc,.pm-death{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.pm-hpa input{width:76px}
.pm-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.pm-stats>div{border:var(--bd);border-radius:8px;padding:6px 8px;text-align:center}.pm-stats b{display:block;font-size:18px}.pm-small{font-size:13px}
.pm-exh{display:inline-flex;gap:6px;align-items:center}.pm-warn{color:#ffb3b8;font-size:13.5px}
.pm-chip{min-height:30px;padding:2px 10px;font-size:13px;border-radius:99px}.pm-chip.on,.pm-tabs button.on{background:color-mix(in srgb,var(--blue) 24%,transparent);border-color:var(--blue);color:#fff}
.pm-tag{border:1px solid var(--blue);border-radius:99px;padding:2px 10px;display:inline-flex;gap:6px;align-items:center}.pm-tag button{background:none;border:0;min-height:0;padding:0 2px}
.pm-atk{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.pm-atk>div{border:var(--bd);border-radius:8px;padding:6px 8px;text-align:center;display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:space-between}.pm-atk b{font-size:20px}.pm-atkin{display:flex;flex-wrap:wrap;gap:8px}.pm-atkin label{display:flex;flex-direction:column;gap:4px;font-size:13px}.pm-atkin input{width:110px}
.pm-tabs{display:flex;gap:6px;overflow-x:auto}.pm-tabs button{white-space:nowrap}.pm-pane{display:flex;flex-direction:column;gap:12px;min-width:0}
.pm-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;align-items:start}
.pm-res{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pm-res>span:first-child{flex:1 1 130px}.pm-res input{width:64px}
.pm-dots{display:inline-flex;gap:5px;flex-wrap:wrap}.pm-dot{width:22px;height:22px;min-height:0;padding:0;border-radius:50%;border:2px solid var(--blue2);background:transparent}.pm-dot.on{background:var(--blue2)}
.pm-roll{min-height:30px;padding:2px 10px;font-weight:700}.pm-ul{margin:0;padding-left:18px;font-size:14px}.pm-scroll{overflow-x:auto}
.pm-sp{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;border-top:var(--bd);padding-top:6px}.pm-sp a{font-weight:600}.pm-sp small{color:var(--mute);flex:1 1 160px}.pm-sp em{font-style:normal;font-size:11.5px;border:var(--bd);border-radius:6px;padding:1px 6px;margin-right:4px}
.pm-abs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.pm-ab{border:var(--bd);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:4px;align-items:center}.pm-ab b{font:700 24px var(--serif)}.pm-ab .p{color:var(--blue2);font-weight:700}
.pm-sks{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px 16px}.pm-sk{display:flex;gap:8px;align-items:center}.pm-sk span{flex:1}.pm-sk small{color:var(--mute)}.pm-sk i{width:10px;height:10px;border-radius:50%;border:1px solid var(--mute)}.pm-sk i.p{background:var(--blue2);border-color:var(--blue2)}.pm-sk i.e{background:var(--blue2);box-shadow:0 0 0 2px var(--blue2),0 0 0 3px var(--s1)}
.pm-coins,.pm-body{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}.pm-body{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}.pm input,.pm textarea{max-width:100%}.pm-coins input,.pm-body input,.pm textarea{width:100%}
.pm-item{display:flex;gap:8px;align-items:center}.pm-item span{flex:1}
.pm-lookbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}.pm-lookbar>span{color:var(--mute);font-size:13px;margin:0 2px 0 6px}
.pm-look{display:inline-flex;gap:6px;align-items:center;min-height:32px;padding:2px 10px}.pm-look i{width:14px;height:14px;border-radius:4px;border:1px solid #8886}.pm-look-arcano i{background:#111a29}.pm-look-grimorio i{background:#ead9ae}.pm-look-cristal i{background:#fff}.pm-look.on{outline:2px solid var(--blue);outline-offset:1px}
.pm-sw{width:24px;height:24px;min-height:0;padding:0;border-radius:50%;background:var(--sw)!important;border:2px solid transparent}.pm-sw.on{border-color:#fff;box-shadow:0 0 0 2px var(--sw)}.pm-pick{width:34px;height:28px;padding:0;border:0;background:none}
.pm[data-look]{--blue:var(--acc);border-radius:16px;padding:14px;color:var(--ink)}
.pm-title h2{margin:0;font:700 28px var(--serif)}.pm-title p{margin:2px 0 0;font-size:14px;color:var(--ink2)}
/* Arcano: escuro, com o brilho da cor */
.pm[data-look=arcano]{--blue2:color-mix(in srgb,var(--acc) 70%,#fff);--link:var(--blue2);--s1:color-mix(in srgb,var(--acc) 6%,#111724);--bd:1px solid color-mix(in srgb,var(--acc) 32%,#1d2635);--ink:#eef1f6;--ink2:#c5ccd8;--mute:#96a1b2;--k7:#0b111b;--k8:#141c2a;background:radial-gradient(120% 60% at 0 0,color-mix(in srgb,var(--acc) 26%,#0a0f19),#0a0f19 60%)}
.pm[data-look=arcano] .pm-title{border-left:4px solid var(--acc);padding-left:12px}
/* Grimório: pergaminho, serifa e bordas duplas */
.pm[data-look=grimorio]{--ink:#2b2116;--ink2:#4a3a26;--mute:#76613f;--s1:#f6ead0;--k7:#f1e2bf;--k8:#e9d5a8;--blue2:color-mix(in srgb,var(--acc) 75%,#000);--link:var(--blue2);--bd:1px solid #b89a63;--sans:var(--serif);font-family:var(--serif);background:radial-gradient(100% 70% at 50% 0,#f7ecd2,#e6d2a4);border-radius:6px}
.pm[data-look=grimorio] .pm-head,.pm[data-look=grimorio] .pm-box{border:4px double color-mix(in srgb,var(--acc) 55%,#b89a63);border-radius:4px}
.pm[data-look=grimorio] .pm-title{text-align:center;border-bottom:2px solid var(--blue2);padding-bottom:8px}.pm[data-look=grimorio] .pm-title h2{color:var(--blue2);font-variant:small-caps;font-size:34px}
.pm[data-look=grimorio] .pm-box h3{text-align:center;color:var(--blue2);font-variant:small-caps;font-size:20px}.pm[data-look=grimorio] .pm-box h3::before{content:'◆ '}.pm[data-look=grimorio] .pm-box h3::after{content:' ◆'}
/* Cristal: claro, faixa colorida */
.pm[data-look=cristal]{--ink:#152030;--ink2:#38475a;--mute:#5d6b7d;--s1:#fff;--k7:#f6f8fb;--k8:#eef2f7;--blue2:color-mix(in srgb,var(--acc) 72%,#000);--link:var(--blue2);--bd:1px solid #dae1ea;background:#eef2f7}
.pm[data-look=cristal] .pm-title{background:linear-gradient(120deg,color-mix(in srgb,var(--acc) 75%,#000),var(--acc));border-radius:14px;padding:14px 18px}.pm[data-look=cristal] .pm-title h2,.pm[data-look=cristal] .pm-title p{color:#fff}
.pm[data-look=cristal] .pm-head,.pm[data-look=cristal] .pm-box{border-top:4px solid var(--acc);box-shadow:0 4px 14px #1b2b4514;border-radius:14px}
/* controles dentro dos visuais */
.pm[data-look] button:not(.pm-dot),.pm[data-look] input,.pm[data-look] textarea,.pm[data-look] select{background:var(--k7);color:var(--ink);border:var(--bd);box-shadow:none}
.pm[data-look] button.on,.pm[data-look] button.p:not(.pm-dot){background:var(--acc);border-color:var(--acc);color:#fff}
.pm[data-look] a{color:var(--link)}.pm[data-look] .pm-dot{border-color:var(--acc)}.pm[data-look] .pm-dot.on{background:var(--acc)}
.pm[data-look] .box,.pm[data-look] .rgt,.pm[data-look] details,.pm[data-look] .cs-stats>div,.pm[data-look] .cs-ab>div,.pm[data-look] .cw-sl>div,.pm[data-look] .cs-spl a{background:var(--s1);color:var(--ink);border-color:color-mix(in srgb,var(--ink) 18%,transparent)}
.pm[data-look] .rgt th{background:color-mix(in srgb,var(--acc) 16%,var(--s1));color:var(--ink)}.pm[data-look] .rgt td{background:transparent;color:var(--ink)}
.pm[data-look] h1,.pm[data-look] h2:not(.pm-title h2),.pm[data-look] h4,.pm[data-look] summary,.pm[data-look] b{color:inherit}
.pm[data-look=cristal] .pm-title h2{color:#fff}.pm[data-look=grimorio] .pm-title h2{color:var(--blue2)}
.pm[data-look] .pm-warn{color:#c0262f}
@media(max-width:600px){.pm[data-look]{padding:8px}}
.pm-found{flex-wrap:wrap}.pm-found select{flex:1 1 180px;min-width:0}.pm-found input{flex:0 0 70px;width:70px}`;
if(typeof document!=='undefined'&&document.head){const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
})();
