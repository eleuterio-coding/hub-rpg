/* Anel de Armazenamento de Magias (pedido do Rafael, 2026-12-29): guardar, ver e conjurar magias pela ficha.
   O anel guarda até 5 círculos somados (magias de 1º a 5º); quem conjura para dentro dele gasta o próprio espaço;
   ao usar, valem o círculo, a CD e o ataque de quem guardou, e a magia sai do anel. */
(function(){
const CR=window.CR=window.CR||{};
const CAP=5,NOME=/armazena(mento|r) (de )?magias?|guardar (de )?magias?|spell.?storing/i;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* só vale anel que o personagem tem de verdade (comprado ou liberado pelo mestre) */
const anel=p=>((p&&p.items)||[]).find(i=>!i.achado&&NOME.test(i.n));
const emUso=(p,d)=>{const i=anel(p);return !!i&&(!!i.eq||Object.values((d&&d.magic&&d.magic.espacos)||{}).some(n=>NOME.test(n||'')))};
const usados=p=>((p&&p.ring)||[]).reduce((t,x)=>t+(+x.lv||0),0);
const sg=n=>(n>=0?'+':'')+n;
const livre=(d,p,lv)=>((d.slots.sl[lv-1]||0)-(p.slots[lv]||0))>0;
/* v: {id,lv,who,dc,atk,slot} */
function guardar(c,d,p,v,spells){const s=spells[v.id];if(!s)return'Escolha a magia.';if(!anel(p))return'Este personagem não tem o anel.';
 if(!(s.c>=1&&s.c<=CAP))return'O anel só guarda magias de 1º a 5º círculo.';
 const lv=Math.floor(+v.lv)||s.c;if(lv<s.c||lv>CAP)return`${s.n} precisa de ${s.c}º círculo ou maior (até o 5º).`;
 const vagos=CAP-usados(p);if(lv>vagos)return`Não cabe: o anel tem ${vagos} de ${CAP} círculos livres.`;
 if(v.slot){const pc=d.slots.pact;/* bruxo: o espaço de pacto também serve */
  if(livre(d,p,lv))p.slots[lv]=(p.slots[lv]||0)+1;else if(pc&&pc.c===lv&&pc.n-(p.slots.pact||0)>0)p.slots.pact=(p.slots.pact||0)+1;else return`Sem espaço de magia de ${lv}º círculo livre.`}
 const proprio=v.slot||!String(v.who||'').trim();
 const meu=(d.spc||[])[0]||{};
 const dc=Math.floor(+v.dc)||(proprio?meu.dc:0)||0,atk=String(v.atk==null?'':v.atk).trim()!==''&&!isNaN(+v.atk)?Math.floor(+v.atk):(proprio&&meu.atk!=null?meu.atk:null);
 p.ring=[...(p.ring||[]),{id:v.id,n:s.n,lv,who:String(v.who||'').trim().slice(0,60)||c.name||'',dc,atk}];
 return`${s.n} guardada no anel.`}
const detalhe=x=>[x.lv+'º círculo',x.who&&'por '+x.who,x.dc&&'CD '+x.dc,x.atk!=null&&'ataque '+sg(x.atk)].filter(Boolean).join(' · ');
/* linhas para a ficha completa e o PDF */
const linhas=p=>anel(p)||((p&&p.ring)||[]).length?((p.ring||[]).map(x=>`${x.n} (${detalhe(x)})`)):null;
function html(c,d,p,ro,spells){if(!anel(p))return'';
 const u=usados(p),l=p.ring||[],uso=emUso(p,d);
 const lista=l.map((x,i)=>{const s=spells[x.id]||{};return`<div class="pm-sp"><a ${s.lib?`href="${s.lib}" target="_blank" rel="noopener"`:''}>${esc(x.n)}</a><small>${esc([detalhe(x),s.time,s.range].filter(Boolean).join(' · '))}</small><span>${ro?'':`<button class="sm" data-m="ringcast" data-arg="${i}"${uso?'':' disabled'}>Conjurar</button><button class="sm s" data-m="ringdel" data-arg="${i}" aria-label="Tirar ${esc(x.n)} do anel">✕</button>`}</span></div>`}).join('')||'<p class="pm-hint">Nenhuma magia guardada.</p>';
 let form='';
 if(!ro&&u<CAP){const todas=Object.values(spells).filter(s=>s.c>=1&&s.c<=CAP-u).sort((a,z)=>a.c-z.c||a.n.localeCompare(z.n,'pt'));
  const conj=(d.slots.sl||[]).some(Boolean)||!!d.slots.pact;
  form=`<div class="pm-add pm-found"><select data-v="ringspell" aria-label="Magia para guardar"><option value="">Escolha a magia…</option>${[...new Set(todas.map(s=>s.c))].map(n=>`<optgroup label="${n}º círculo">${todas.filter(s=>s.c===n).map(s=>`<option value="${esc(s.id)}">${esc(s.n)}</option>`).join('')}</optgroup>`).join('')}</select>
  <select data-v="ringlv" aria-label="Círculo usado"><option value="">Círculo da magia</option>${Array.from({length:CAP-u},(_,i)=>`<option value="${i+1}">${i+1}º círculo</option>`).join('')}</select>
  <input data-v="ringwho" placeholder="Quem conjurou (vazio = ${esc(c.name||'eu')})" aria-label="Quem conjurou">
  <input type="number" data-v="ringdc" placeholder="CD" aria-label="CD de quem conjurou" style="width:80px"><input type="number" data-v="ringatk" placeholder="Ataque" aria-label="Ataque mágico de quem conjurou" style="width:90px">
  ${conj?'<label class="cb"><input type="checkbox" data-v="ringslot" checked> Gastar meu espaço de magia</label>':''}
  <button class="sm p" data-m="ringadd">Guardar no anel</button></div>`}
 return`<p class="pm-hint"><b>${u} de ${CAP}</b> círculos ocupados.${uso?'':' Equipe o anel no Inventário para conjurar.'}</p>${lista}${form}`}
CR.ring={CAP,anel,usados,guardar,linhas,html,emUso};
if(typeof module!=='undefined'&&module.exports)module.exports=CR.ring;
})();
