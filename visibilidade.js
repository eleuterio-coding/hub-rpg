/* Quem vê o quê. Campanha, aventura, sessão, encontro, facção, NPC e local liberados
   chegam só a quem participa: um jogador com personagem ligado àquele item.
   O envio é por jogador (hub_whispers), que o Firestore só deixa o próprio jogador ler. */
(function(){
const PART=['campaign','adventure','session','encounter','faction','npc','place'];
/* sobe a cadeia sessão → aventura → campanha, do item ou do personagem */
function cadeia(gm,x){
 const ses=x.session||'',s=gm[ses]||{};
 const adv=x.adventure||s.adventure||'',a=gm[adv]||{};
 return{ses,adv,camp:x.campaign||a.campaign||s.campaign||''};
}
function participa(gm,chars,pid,id,it){
 const meus=((chars[pid]||{}).list)||[];
 const eu={...it,...(it.type==='campaign'?{campaign:id}:it.type==='adventure'?{adventure:id}:it.type==='session'?{session:id}:{})};
 const i=cadeia(gm,eu);
 return meus.some(c=>{
  if(it.type==='faction'&&(it.pcs||[]).some(k=>String(k).split(/[~|]/).pop()===c.id))return true;
  const p=cadeia(gm,c);
  return i.camp?p.camp===i.camp:i.adv?p.adv===i.adv:i.ses?p.ses===i.ses:false;
 });
}
/* lista dos jogadores que recebem o item; 'all' só para o que não é de mesa (regras, biblioteca) */
function publico(gm,chars,players,id,it){
 if(Array.isArray(it.reveal))return it.reveal.slice();
 if(it.reveal!=='all')return[];
 return PART.includes(it.type)?players.filter(p=>participa(gm,chars,p,id,it)):'all';
}
window.VIS={PART,participa,publico};
})();
