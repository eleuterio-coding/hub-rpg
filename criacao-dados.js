/* Dados da criação de personagens e NPCs. Em 2026-12-22 as regras antigas foram apagadas: a estrutura do passo a passo
   continua e as tabelas abaixo estão vazias, à espera das novas regras. Atributos, perícias (campos da ficha) e as
   Regras da Casa (HOUSE: 05 progressão universal, 06 valores-base, 07 riqueza por nível, 08 bônus do antecedente) ficam.
   Nomes: n = [masculino, feminino, neutro] em português; en = inglês. md = texto da regra; lib = endereço na Biblioteca.

   Formato de cada tabela (chave = id):
   C  classes: {n,en,md,src,hd,sv:[atributos],arm:'LMHS',wpn:[],tools:[],toolPick:[qtd,grupo],sk:[qtd,[perícias]],prim,sub:nível da subclasse,
      mc:{req:[[atributo,mínimo]],alt,arm,wpn,tools,skill,toolPick},cast:{ab,type:'full|half|third|pact',list,start,cant:[],prep:[],book:[no 1º nível,nos seguintes]},
      mastery:[[nível,total]],extraAsi:[níveis],unarmored:atributo,eq:{A:{items:[],gp,wpn,armor,shield}},f:[[nível,característica,texto]],ch:[{lv,t,n,…}]}
   SUB subclasses: {c:classe,name,md,src,secs:[{lv,n,md}],cast,ch,arm,wpn,sk,tools,hpPer,natAC}
   R  espécies: {n,en,md,src,sz:'M|P|MP',sp,dv,sub:[{k,n,en,sp,dv,spells}],subN,skPick,toolPick,lang:[],langPick,feat,spells:[[nível,magia]],spAb,spAbPick,hpPer,acBonus,dragon}
   B  antecedentes: {n,en,md,src,band,at:[3 atributos],sk:[],feat:{id,list},tool,toolPick,eqA,goldA}
   F  talentos: {name,md,src,cat,pre,P:{lv,ab,abv,arm,cast,style,featId,feat},asi:[],asiMax,asi2,save,repeat,skPick,expert,expertOpt,tools,spells,spAbPick,grant,hpPer,init:'pb',acArmor,allSkills}
   SPELLS magias: {n,c:círculo,school,cls:[listas],md,ritual,dmg}
   ANNEX  opções de classe: invocations, metamagic, maneuvers, plans: [{id,n,md,lv,…}]
   WEAP, ARM, GEAR  armas, armaduras (k = L, M, H ou S para escudo) e equipamento: [{id,en,pt,…,cost}] */
(function(){
'use strict';
const AB=['FOR','DES','CON','INT','SAB','CAR'];
const ABN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',CAR:'Carisma'};
const ABEN={FOR:'Strength',DES:'Dexterity',CON:'Constitution',INT:'Intelligence',SAB:'Wisdom',CAR:'Charisma'};
/* perícias: chave -> [português, atributo, inglês] */
const SK={acro:['Acrobacia','DES','Acrobatics'],ades:['Adestrar Animais','SAB','Animal Handling'],arca:['Arcanismo','INT','Arcana'],atle:['Atletismo','FOR','Athletics'],atua:['Atuação','CAR','Performance'],enga:['Enganação','CAR','Deception'],furt:['Furtividade','DES','Stealth'],hist:['História','INT','History'],inti:['Intimidação','CAR','Intimidation'],intu:['Intuição','SAB','Insight'],inve:['Investigação','INT','Investigation'],medi:['Medicina','SAB','Medicine'],natu:['Natureza','INT','Nature'],perc:['Percepção','SAB','Perception'],pers:['Persuasão','CAR','Persuasion'],pres:['Prestidigitação','DES','Sleight of Hand'],reli:['Religião','INT','Religion'],sobr:['Sobrevivência','SAB','Survival']};
const ALLSK=Object.keys(SK);
/* idiomas e ferramentas: [inglês, português]; ferramentas por grupo (artesão, música, jogo, outras) */
const TOOLS={art:[],mus:[],jog:[],out:[]};
const LANGS=[],RARE=[];
/* espaços de magia de um conjurador completo, por nível */
const FULL=[];
const C={},SUB={},R={},B={},F={},SPELLS={};
const ANNEX={invocations:[],metamagic:[],maneuvers:[],plans:[]};
const DRAGONS=[],WEAP=[],ARM=[],GEAR=[];
/* nomes em português de características, maestrias e tipos de dano que vierem em inglês */
const FPT={},MASTERY={},DTY={};
const SPAB=['INT','SAB','CAR'];

const HOUSE={
 featLv:[1,3,6,9,12,15,18,19],plusLv:[4,8,12,16,20],
 base:{min:10,max:18,cases:[[0,0,72],[1,0,73],[2,0,74],[0,1,74]]},
 bands:{'Precária':.9,'Modesta':.95,'Regular':1,'Estável':1.05,'Próspera':1.1,'Privilegiada':1.15},
 wealth:[0,0,25,75,150,650,1250,2000,3000,4000,5000,6500,8500,11000,13500,16000,18750,21500,24000,27000,30000],
 bgGold:50
};

window.CRD={AB,ABN,ABEN,SK,ALLSK,TOOLS,LANGS,RARE,FULL,C,SUB,R,B,F,SPELLS,ANNEX,DRAGONS,WEAP,ARM,GEAR,FPT,MASTERY,DTY,SPAB,HOUSE};
})();
