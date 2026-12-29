/* Dados estruturados da criação de personagem (D&D 2024: Player's Handbook 2024 + Artífice de Eberron - Forge of the Artificer).
   O texto das regras vem da Biblioteca (Firestore hub_pub, só a mesa lê); aqui ficam só os números e as escolhas.
   As Regras da Casa valem acima de tudo (HOUSE): 03 talento de origem livre, 05 progressão universal, 06 valores-base,
   07 riqueza por nível e 08 bônus do antecedente só nos três atributos dele.
   Nomes: n = [masculino, feminino, neutro] em português; en = inglês (o idioma padrão das regras). */
(function(){
'use strict';
const AB=['FOR','DES','CON','INT','SAB','CAR'];
const ABN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',CAR:'Carisma'};
const ABEN={FOR:'Strength',DES:'Dexterity',CON:'Constitution',INT:'Intelligence',SAB:'Wisdom',CAR:'Charisma'};
/* perícias: chave -> [português, atributo, inglês] */
const SK={acro:['Acrobacia','DES','Acrobatics'],ades:['Adestrar Animais','SAB','Animal Handling'],arca:['Arcanismo','INT','Arcana'],atle:['Atletismo','FOR','Athletics'],atua:['Atuação','CAR','Performance'],enga:['Enganação','CAR','Deception'],furt:['Furtividade','DES','Stealth'],hist:['História','INT','History'],inti:['Intimidação','CAR','Intimidation'],intu:['Intuição','SAB','Insight'],inve:['Investigação','INT','Investigation'],medi:['Medicina','SAB','Medicine'],natu:['Natureza','INT','Nature'],perc:['Percepção','SAB','Perception'],pers:['Persuasão','CAR','Persuasion'],pres:['Prestidigitação','DES','Sleight of Hand'],reli:['Religião','INT','Religion'],sobr:['Sobrevivência','SAB','Survival']};
const ALLSK=Object.keys(SK);
/* ferramentas: [inglês, português] */
const TOOLS={art:[["Alchemist's Supplies",'Suprimentos de alquimista'],["Brewer's Supplies",'Suprimentos de cervejeiro'],["Calligrapher's Supplies",'Suprimentos de calígrafo'],["Carpenter's Tools",'Ferramentas de carpinteiro'],["Cartographer's Tools",'Ferramentas de cartógrafo'],["Cobbler's Tools",'Ferramentas de sapateiro'],["Cook's Utensils",'Utensílios de cozinheiro'],["Glassblower's Tools",'Ferramentas de vidreiro'],["Jeweler's Tools",'Ferramentas de joalheiro'],["Leatherworker's Tools",'Ferramentas de coureiro'],["Mason's Tools",'Ferramentas de pedreiro'],["Painter's Supplies",'Suprimentos de pintor'],["Potter's Tools",'Ferramentas de oleiro'],["Smith's Tools",'Ferramentas de ferreiro'],["Tinker's Tools",'Ferramentas de funileiro'],["Weaver's Tools",'Ferramentas de tecelão'],["Woodcarver's Tools",'Ferramentas de entalhador']],
 mus:[['Bagpipes','Gaita de foles'],['Drum','Tambor'],['Dulcimer','Saltério / Dulcimer'],['Flute','Flauta'],['Horn','Trompa / Corneta'],['Lute','Alaúde'],['Lyre','Lira'],['Pan Flute','Flauta de Pã'],['Shawm','Charamela'],['Viol','Viola / Rabeca']],
 jog:[['Dice','Dados'],['Dragonchess','Xadrez de dragão'],['Playing Cards','Baralho'],['Three-Dragon Ante','Três Dragões']],
 out:[['Disguise Kit','Kit de disfarce'],['Forgery Kit','Kit de falsificação'],['Herbalism Kit','Kit de herbalismo'],["Navigator's Tools",'Ferramentas de navegador'],["Poisoner's Kit",'Kit de envenenador'],["Thieves' Tools",'Ferramentas de ladrão']]};
/* idiomas de 2024: Comum + 2 idiomas padrão na origem do personagem */
const LANGS=[['Common','Comum'],['Common Sign Language','Língua de sinais comum'],['Draconic','Dracônico'],['Dwarvish','Anão'],['Elvish','Élfico'],['Giant','Gigante'],['Gnomish','Gnômico'],['Goblin','Goblin'],['Halfling','Halfling'],['Orc','Orc']];
const RARE=[['Abyssal','Abissal'],['Celestial','Celestial'],['Deep Speech','Dialeto Subterrâneo'],['Druidic','Druídico'],['Gith','Gith'],['Infernal','Infernal'],['Primordial','Primordial'],['Quori','Quori'],['Sylvan','Silvestre'],["Thieves' Cant",'Gíria de ladrão'],['Undercommon','Subcomum']];
/* espaços de magia de conjurador completo por nível */
const FULL=[[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
/* tabelas por nível de classe (índice 0 não usado) */
const T=(...a)=>[0,...a];
const PREP_FULL=T(4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22);
const PREP_HALF=T(2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15);
const PREP_THIRD=T(0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13);
const CANT=(a,b,c,from)=>[0,...Array.from({length:20},(_,i)=>{const k=i+1;if(from&&k<from)return 0;return k>=10?c:k>=4?b:a})];

/* ---------- classes ---------- */
const C={
 artificer:{n:['Artífice','Artífice','Artífice'],en:'Artificer',src:'E',hd:8,sv:['CON','INT'],arm:'LMS',wpn:['simples'],tools:["Thieves' Tools","Tinker's Tools"],toolPick:[1,'art'],sk:[2,['arca','hist','inve','medi','natu','perc','pres']],prim:'INT',
  mc:{req:[['INT',13]],arm:'LMS',tools:["Thieves' Tools","Tinker's Tools"]},
  cast:{ab:'INT',type:'art',list:'Artificer',start:1,cant:CANT(2,2,3).map((v,k)=>k>=14?4:v),prep:PREP_HALF},
  eq:{A:{items:['Studded Leather Armor','Dagger',"Thieves' Tools","Tinker's Tools","Dungeoneer's Pack"],gp:16,wpn:['dagger'],armor:'studded-leather'},B:{gp:150}},
  f:[[1,'Spellcasting'],[1,"Tinker's Magic"],[2,'Replicate Magic Item'],[3,'Artificer Subclass'],[6,'Magic Item Tinker'],[7,'Flash of Genius'],[10,'Magic Item Adept'],[11,'Spell-Storing Item'],[14,'Advanced Artifice'],[18,'Magic Item Master'],[20,'Soul of Artifice']],
  ch:[{lv:2,t:'plans',n:4},{lv:6,t:'plans',n:1},{lv:10,t:'plans',n:1},{lv:14,t:'plans',n:1},{lv:18,t:'plans',n:1}]},
 barbarian:{n:['Bárbaro','Bárbara','Bárbare'],en:'Barbarian',hd:12,sv:['FOR','CON'],arm:'LMS',wpn:['simples','marciais'],sk:[2,['ades','atle','inti','natu','perc','sobr']],prim:'FOR',
  mc:{req:[['FOR',13]],arm:'S',wpn:['marciais']},mastery:[[1,2],[4,3],[10,4]],unarmored:'CON',
  eq:{A:{items:['Greataxe','4 Handaxes',"Explorer's Pack"],gp:15,wpn:['greataxe','handaxe']},B:{gp:75}},
  f:[[1,'Rage'],[1,'Unarmored Defense'],[1,'Weapon Mastery'],[2,'Danger Sense'],[2,'Reckless Attack'],[3,'Barbarian Subclass'],[3,'Primal Knowledge'],[5,'Extra Attack'],[5,'Fast Movement'],[7,'Feral Instinct'],[7,'Instinctive Pounce'],[9,'Brutal Strike'],[11,'Relentless Rage'],[13,'Improved Brutal Strike'],[15,'Persistent Rage'],[17,'Improved Brutal Strike'],[18,'Indomitable Might'],[20,'Primal Champion']],
  ch:[{lv:3,t:'skillpick',n:1,from:['ades','atle','inti','natu','perc','sobr']}]},
 bard:{n:['Bardo','Barda','Barde'],en:'Bard',hd:8,sv:['DES','CAR'],arm:'L',wpn:['simples'],toolPick:[3,'mus'],sk:[3,ALLSK],prim:'CAR',
  mc:{req:[['CAR',13]],arm:'L',skill:[1,ALLSK],toolPick:[1,'mus']},
  cast:{ab:'CAR',type:'full',list:'Bard',start:1,cant:CANT(2,3,4),prep:PREP_FULL},
  eq:{A:{items:['Leather Armor','2 Daggers','Musical Instrument',"Entertainer's Pack"],gp:19,wpn:['dagger'],armor:'leather'},B:{gp:90}},
  f:[[1,'Bardic Inspiration'],[1,'Spellcasting'],[2,'Expertise'],[2,'Jack of All Trades'],[3,'Bard Subclass'],[5,'Font of Inspiration'],[7,'Countercharm'],[9,'Expertise'],[10,'Magical Secrets'],[18,'Superior Inspiration'],[20,'Words of Creation']],
  ch:[{lv:2,t:'expert',n:2},{lv:9,t:'expert',n:2}]},
 cleric:{n:['Clérigo','Clériga','Clérigue'],en:'Cleric',hd:8,sv:['SAB','CAR'],arm:'LMS',wpn:['simples'],sk:[2,['hist','intu','medi','pers','reli']],prim:'SAB',
  mc:{req:[['SAB',13]],arm:'LMS'},
  cast:{ab:'SAB',type:'full',list:'Cleric',start:1,cant:CANT(3,4,5),prep:PREP_FULL},
  eq:{A:{items:['Chain Shirt','Shield','Mace','Holy Symbol',"Priest's Pack"],gp:7,wpn:['mace'],armor:'chain-shirt',shield:1},B:{gp:110}},
  f:[[1,'Spellcasting'],[1,'Divine Order'],[2,'Channel Divinity'],[3,'Cleric Subclass'],[5,'Sear Undead'],[7,'Blessed Strikes'],[10,'Divine Intervention'],[14,'Improved Blessed Strikes'],[20,'Greater Divine Intervention']],
  ch:[{lv:1,t:'order',opts:[['protector','Protector','Protetor'],['thaumaturge','Thaumaturge','Taumaturgo']]},{lv:7,t:'opt',key:'strikes',opts:[['divine','Divine Strike','Golpe divino'],['potent','Potent Spellcasting','Conjuração potente']]}]},
 druid:{n:['Druida','Druida','Druida'],en:'Druid',hd:8,sv:['INT','SAB'],arm:'LS',wpn:['simples'],tools:['Herbalism Kit'],sk:[2,['arca','ades','intu','medi','natu','perc','reli','sobr']],prim:'SAB',
  mc:{req:[['SAB',13]],arm:'LS'},
  cast:{ab:'SAB',type:'full',list:'Druid',start:1,cant:CANT(2,3,4),prep:PREP_FULL},
  eq:{A:{items:['Leather Armor','Shield','Sickle','Druidic Focus (Quarterstaff)',"Explorer's Pack",'Herbalism Kit'],gp:9,wpn:['sickle','quarterstaff'],armor:'leather',shield:1},B:{gp:50}},
  f:[[1,'Spellcasting'],[1,'Druidic'],[1,'Primal Order'],[2,'Wild Shape'],[2,'Wild Companion'],[3,'Druid Subclass'],[5,'Wild Resurgence'],[7,'Elemental Fury'],[15,'Improved Elemental Fury'],[18,'Beast Spells'],[20,'Archdruid']],
  ch:[{lv:1,t:'order',opts:[['magician','Magician','Mago'],['warden','Warden','Guardião']]},{lv:7,t:'opt',key:'fury',opts:[['potent','Potent Spellcasting','Conjuração potente'],['primal','Primal Strike','Golpe primal']]}]},
 fighter:{n:['Guerreiro','Guerreira','Guerreire'],en:'Fighter',hd:10,sv:['FOR','CON'],arm:'LMHS',wpn:['simples','marciais'],sk:[2,['acro','ades','atle','hist','intu','inti','pers','perc','sobr']],prim:'FOR',
  mc:{req:[['FOR',13]],alt:[['DES',13]],arm:'LMS',wpn:['marciais']},mastery:[[1,3],[4,4],[10,5],[16,6]],extraAsi:[6,14],
  eq:{A:{items:['Chain Mail','Greatsword','Flail','8 Javelins',"Dungeoneer's Pack"],gp:4,wpn:['greatsword','flail','javelin'],armor:'chain-mail'},B:{items:['Studded Leather Armor','Scimitar','Shortsword','Longbow','20 Arrows','Quiver',"Dungeoneer's Pack"],gp:11,wpn:['scimitar','shortsword','longbow'],armor:'studded-leather'},C:{gp:155}},
  f:[[1,'Fighting Style'],[1,'Second Wind'],[1,'Weapon Mastery'],[2,'Action Surge'],[2,'Tactical Mind'],[3,'Fighter Subclass'],[5,'Extra Attack'],[5,'Tactical Shift'],[9,'Indomitable'],[9,'Tactical Master'],[11,'Two Extra Attacks'],[13,'Studied Attacks'],[20,'Three Extra Attacks']],
  ch:[{lv:1,t:'style'}]},
 monk:{n:['Monge','Monja','Monje'],en:'Monk',hd:8,sv:['FOR','DES'],arm:'',wpn:['simples','marciais-leves'],toolPick:[1,'art|mus'],sk:[2,['acro','atle','hist','intu','reli','furt']],prim:'DES',
  mc:{req:[['DES',13],['SAB',13]]},unarmored:'SAB',
  eq:{A:{items:['Spear','5 Daggers','Artisan\'s Tools or Musical Instrument',"Explorer's Pack"],gp:11,wpn:['spear','dagger']},B:{gp:50}},
  f:[[1,'Martial Arts'],[1,'Unarmored Defense'],[2,"Monk's Focus"],[2,'Unarmored Movement'],[2,'Uncanny Metabolism'],[3,'Deflect Attacks'],[3,'Monk Subclass'],[4,'Slow Fall'],[5,'Extra Attack'],[5,'Stunning Strike'],[6,'Empowered Strikes'],[7,'Evasion'],[9,'Acrobatic Movement'],[10,'Heightened Focus'],[10,'Self-Restoration'],[13,'Deflect Energy'],[14,'Disciplined Survivor'],[15,'Perfect Focus'],[18,'Superior Defense'],[20,'Body and Mind']]},
 paladin:{n:['Paladino','Paladina','Paladine'],en:'Paladin',hd:10,sv:['SAB','CAR'],arm:'LMHS',wpn:['simples','marciais'],sk:[2,['atle','intu','inti','medi','pers','reli']],prim:'FOR',
  mc:{req:[['FOR',13],['CAR',13]],arm:'LMS',wpn:['marciais']},mastery:[[1,2]],
  cast:{ab:'CAR',type:'half',list:'Paladin',start:1,prep:PREP_HALF},
  eq:{A:{items:['Chain Mail','Shield','Longsword','6 Javelins','Holy Symbol',"Priest's Pack"],gp:9,wpn:['longsword','javelin'],armor:'chain-mail',shield:1},B:{gp:150}},
  f:[[1,'Lay On Hands'],[1,'Spellcasting'],[1,'Weapon Mastery'],[2,'Fighting Style'],[2,"Paladin's Smite"],[3,'Channel Divinity'],[3,'Paladin Subclass'],[5,'Extra Attack'],[5,'Faithful Steed'],[6,'Aura of Protection'],[9,'Abjure Foes'],[10,'Aura of Courage'],[11,'Radiant Strikes'],[14,'Restoring Touch'],[18,'Aura Expansion']],
  ch:[{lv:2,t:'style'}]},
 ranger:{n:['Patrulheiro','Patrulheira','Patrulheire'],en:'Ranger',hd:10,sv:['FOR','DES'],arm:'LMS',wpn:['simples','marciais'],sk:[3,['ades','atle','intu','inve','natu','perc','furt','sobr']],prim:'DES',
  mc:{req:[['DES',13],['SAB',13]],arm:'LMS',wpn:['marciais'],skill:[1,['ades','atle','intu','inve','natu','perc','furt','sobr']]},mastery:[[1,2]],
  cast:{ab:'SAB',type:'half',list:'Ranger',start:1,prep:PREP_HALF},
  eq:{A:{items:['Studded Leather Armor','Scimitar','Shortsword','Longbow','20 Arrows','Quiver','Druidic Focus (sprig of mistletoe)',"Explorer's Pack"],gp:7,wpn:['scimitar','shortsword','longbow'],armor:'studded-leather'},B:{gp:150}},
  f:[[1,'Spellcasting'],[1,'Favored Enemy'],[1,'Weapon Mastery'],[2,'Deft Explorer'],[2,'Fighting Style'],[3,'Ranger Subclass'],[5,'Extra Attack'],[6,'Roving'],[9,'Expertise'],[10,'Tireless'],[13,'Relentless Hunter'],[14,"Nature's Veil"],[17,'Precise Hunter'],[18,'Feral Senses'],[20,'Foe Slayer']],
  ch:[{lv:2,t:'expert',n:1},{lv:2,t:'langs',n:2},{lv:2,t:'style'},{lv:9,t:'expert',n:2}]},
 rogue:{n:['Ladino','Ladina','Ladine'],en:'Rogue',hd:8,sv:['DES','INT'],arm:'L',wpn:['simples','marciais-fin'],tools:["Thieves' Tools"],sk:[4,['acro','atle','enga','intu','inti','inve','perc','pers','pres','furt']],prim:'DES',
  mc:{req:[['DES',13]],arm:'L',skill:[1,['acro','atle','enga','intu','inti','inve','perc','pers','pres','furt']],tools:["Thieves' Tools"]},mastery:[[1,2]],extraAsi:[10],
  eq:{A:{items:['Leather Armor','2 Daggers','Shortsword','Shortbow','20 Arrows','Quiver',"Thieves' Tools","Burglar's Pack"],gp:8,wpn:['dagger','shortsword','shortbow'],armor:'leather'},B:{gp:100}},
  f:[[1,'Expertise'],[1,'Sneak Attack'],[1,"Thieves' Cant"],[1,'Weapon Mastery'],[2,'Cunning Action'],[3,'Rogue Subclass'],[3,'Steady Aim'],[5,'Cunning Strike'],[5,'Uncanny Dodge'],[6,'Expertise'],[7,'Evasion'],[7,'Reliable Talent'],[11,'Improved Cunning Strike'],[14,'Devious Strikes'],[15,'Slippery Mind'],[18,'Elusive'],[20,'Stroke of Luck']],
  ch:[{lv:1,t:'expert',n:2},{lv:1,t:'langs',n:1},{lv:6,t:'expert',n:2}]},
 sorcerer:{n:['Feiticeiro','Feiticeira','Feiticeire'],en:'Sorcerer',hd:6,sv:['CON','CAR'],arm:'',wpn:['simples'],sk:[2,['arca','enga','intu','inti','pers','reli']],prim:'CAR',
  mc:{req:[['CAR',13]]},
  cast:{ab:'CAR',type:'full',list:'Sorcerer',start:1,cant:CANT(4,5,6),prep:T(2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22)},
  eq:{A:{items:['Spear','2 Daggers','Arcane Focus (crystal)',"Dungeoneer's Pack"],gp:28,wpn:['spear','dagger']},B:{gp:50}},
  f:[[1,'Spellcasting'],[1,'Innate Sorcery'],[2,'Font of Magic'],[2,'Metamagic'],[3,'Sorcerer Subclass'],[5,'Sorcerous Restoration'],[7,'Sorcery Incarnate'],[10,'Metamagic'],[17,'Metamagic'],[20,'Arcane Apotheosis']],
  ch:[{lv:2,t:'meta',n:2},{lv:10,t:'meta',n:2},{lv:17,t:'meta',n:2}]},
 warlock:{n:['Bruxo','Bruxa','Bruxe'],en:'Warlock',hd:8,sv:['SAB','CAR'],arm:'L',wpn:['simples'],sk:[2,['arca','enga','hist','inti','inve','natu','reli']],prim:'CAR',
  mc:{req:[['CAR',13]],arm:'L'},
  cast:{ab:'CAR',type:'pact',list:'Warlock',start:1,cant:CANT(2,3,4),prep:T(2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15)},
  eq:{A:{items:['Leather Armor','Sickle','2 Daggers','Arcane Focus (orb)','Book (occult lore)',"Scholar's Pack"],gp:15,wpn:['sickle','dagger'],armor:'leather'},B:{gp:100}},
  f:[[1,'Eldritch Invocations'],[1,'Pact Magic'],[2,'Magical Cunning'],[3,'Warlock Subclass'],[9,'Contact Patron'],[11,'Mystic Arcanum'],[20,'Eldritch Master']],
  ch:[{lv:1,t:'invoc',n:1},{lv:2,t:'invoc',n:2},{lv:5,t:'invoc',n:2},{lv:7,t:'invoc',n:1},{lv:9,t:'invoc',n:1},{lv:12,t:'invoc',n:1},{lv:15,t:'invoc',n:1},{lv:18,t:'invoc',n:1},
   {lv:11,t:'arcanum',c:6},{lv:13,t:'arcanum',c:7},{lv:15,t:'arcanum',c:8},{lv:17,t:'arcanum',c:9}]},
 wizard:{n:['Mago','Maga','Mague'],en:'Wizard',hd:6,sv:['INT','SAB'],arm:'',wpn:['simples'],sk:[2,['arca','hist','intu','inve','medi','natu','reli']],prim:'INT',
  mc:{req:[['INT',13]]},
  cast:{ab:'INT',type:'full',list:'Wizard',start:1,cant:CANT(3,4,5),prep:T(4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25),book:1},
  eq:{A:{items:['2 Daggers','Arcane Focus (Quarterstaff)','Robe','Spellbook',"Scholar's Pack"],gp:5,wpn:['dagger','quarterstaff']},B:{gp:55}},
  f:[[1,'Spellcasting'],[1,'Ritual Adept'],[1,'Arcane Recovery'],[2,'Scholar'],[3,'Wizard Subclass'],[5,'Memorize Spell'],[18,'Spell Mastery'],[20,'Signature Spells']],
  ch:[{lv:2,t:'expert',n:1,from:['arca','hist','inve','medi','natu','reli']}]}
};
for(const k in C){C[k].sub=3;C[k].subN='subclass'}
/* nomes em português das características de classe (as que não estão aqui aparecem em inglês) */
const FPT={'Spellcasting':'Conjuração','Rage':'Fúria','Unarmored Defense':'Defesa sem armadura','Weapon Mastery':'Maestria com armas','Danger Sense':'Sentido de perigo','Reckless Attack':'Ataque descuidado','Primal Knowledge':'Conhecimento primal','Extra Attack':'Ataque extra','Fast Movement':'Movimento rápido','Feral Instinct':'Instinto feral','Instinctive Pounce':'Bote instintivo','Brutal Strike':'Golpe brutal','Relentless Rage':'Fúria implacável','Improved Brutal Strike':'Golpe brutal aprimorado','Persistent Rage':'Fúria persistente','Indomitable Might':'Poder indomável','Primal Champion':'Campeão primal','Bardic Inspiration':'Inspiração de bardo','Expertise':'Especialização','Jack of All Trades':'Pau para toda obra','Font of Inspiration':'Fonte de inspiração','Countercharm':'Contraencanto','Magical Secrets':'Segredos mágicos','Superior Inspiration':'Inspiração superior','Words of Creation':'Palavras da criação','Divine Order':'Ordem divina','Channel Divinity':'Canalizar divindade','Sear Undead':'Queimar mortos-vivos','Blessed Strikes':'Golpes abençoados','Divine Intervention':'Intervenção divina','Improved Blessed Strikes':'Golpes abençoados aprimorados','Greater Divine Intervention':'Intervenção divina maior','Druidic':'Druídico','Primal Order':'Ordem primal','Wild Shape':'Forma selvagem','Wild Companion':'Companheiro selvagem','Wild Resurgence':'Ressurgimento selvagem','Elemental Fury':'Fúria elemental','Improved Elemental Fury':'Fúria elemental aprimorada','Beast Spells':'Magias bestiais','Archdruid':'Arquidruida','Fighting Style':'Estilo de luta','Second Wind':'Retomar o fôlego','Action Surge':'Surto de ação','Tactical Mind':'Mente tática','Tactical Shift':'Mudança tática','Indomitable':'Indomável','Tactical Master':'Mestre tático','Two Extra Attacks':'Dois ataques extras','Studied Attacks':'Ataques estudados','Three Extra Attacks':'Três ataques extras','Martial Arts':'Artes marciais',"Monk's Focus":'Foco do monge','Unarmored Movement':'Movimento sem armadura','Uncanny Metabolism':'Metabolismo sobrenatural','Deflect Attacks':'Desviar ataques','Slow Fall':'Queda lenta','Stunning Strike':'Golpe atordoante','Empowered Strikes':'Golpes fortalecidos','Evasion':'Evasão','Acrobatic Movement':'Movimento acrobático','Heightened Focus':'Foco elevado','Self-Restoration':'Autorrestauração','Deflect Energy':'Desviar energia','Disciplined Survivor':'Sobrevivente disciplinado','Perfect Focus':'Foco perfeito','Superior Defense':'Defesa superior','Body and Mind':'Corpo e mente','Lay On Hands':'Cura pelas mãos',"Paladin's Smite":'Destruição do paladino','Faithful Steed':'Montaria fiel','Aura of Protection':'Aura de proteção','Abjure Foes':'Repelir inimigos','Aura of Courage':'Aura de coragem','Radiant Strikes':'Golpes radiantes','Restoring Touch':'Toque restaurador','Aura Expansion':'Expansão da aura','Favored Enemy':'Inimigo favorito','Deft Explorer':'Explorador hábil','Roving':'Andarilho','Tireless':'Incansável','Relentless Hunter':'Caçador implacável',"Nature's Veil":'Véu da natureza','Precise Hunter':'Caçador preciso','Feral Senses':'Sentidos ferais','Foe Slayer':'Matador de inimigos','Sneak Attack':'Ataque furtivo',"Thieves' Cant":'Gíria de ladrão','Cunning Action':'Ação ardilosa','Steady Aim':'Mira firme','Cunning Strike':'Golpe ardiloso','Uncanny Dodge':'Esquiva sobrenatural','Reliable Talent':'Talento confiável','Improved Cunning Strike':'Golpe ardiloso aprimorado','Devious Strikes':'Golpes traiçoeiros','Slippery Mind':'Mente escorregadia','Elusive':'Elusivo','Stroke of Luck':'Golpe de sorte','Innate Sorcery':'Feitiçaria inata','Font of Magic':'Fonte de magia','Metamagic':'Metamagia','Sorcerous Restoration':'Restauração feiticeira','Sorcery Incarnate':'Feitiçaria encarnada','Arcane Apotheosis':'Apoteose arcana','Eldritch Invocations':'Invocações místicas','Pact Magic':'Magia de pacto','Magical Cunning':'Astúcia mágica','Contact Patron':'Contatar o patrono','Mystic Arcanum':'Arcano místico','Eldritch Master':'Mestre místico','Ritual Adept':'Adepto de rituais','Arcane Recovery':'Recuperação arcana','Scholar':'Erudito','Memorize Spell':'Memorizar magia','Spell Mastery':'Domínio de magias','Signature Spells':'Magias assinatura',"Tinker's Magic":'Magia de funileiro','Replicate Magic Item':'Replicar item mágico','Magic Item Tinker':'Funileiro de itens mágicos','Flash of Genius':'Lampejo de genialidade','Magic Item Adept':'Adepto de itens mágicos','Spell-Storing Item':'Item armazenador de magia','Advanced Artifice':'Artifício avançado','Magic Item Master':'Mestre de itens mágicos','Soul of Artifice':'Alma do artifício'};

/* ---------- subclasses (só o que muda a ficha; o resto vem do texto) ---------- */
const SUBX={
 'fighter-champion':{ch:[{lv:7,t:'style'}]},
 'fighter-eldritch-knight':{cast:{ab:'INT',type:'third',list:'Wizard',start:3,cant:[0,0,0,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3],prep:PREP_THIRD}},
 'rogue-arcane-trickster':{cast:{ab:'INT',type:'third',list:'Wizard',start:3,cant:[0,0,0,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3],prep:PREP_THIRD,fixed:['mage-hand']}},
 'fighter-battle-master':{ch:[{lv:3,t:'maneuver',n:3},{lv:3,t:'toolpick',n:1,grp:'art'},{lv:3,t:'skillpick',n:1,from:['acro','ades','atle','hist','intu','inti','pers','perc','sobr']},{lv:7,t:'maneuver',n:2},{lv:10,t:'maneuver',n:2},{lv:15,t:'maneuver',n:2}]},
 'bard-college-of-lore':{ch:[{lv:3,t:'skillpick',n:3,from:ALLSK},{lv:6,t:'secrets',n:2,lists:['Cleric','Druid','Wizard']}]},
 'bard-college-of-valor':{arm:'MS',wpn:['marciais']},
 'sorcerer-draconic-sorcery':{hpPer:1,natAC:'CAR'},
 'monk-warrior-of-mercy':{sk:['intu','medi'],tools:['Herbalism Kit']},
 'rogue-assassin':{tools:['Disguise Kit',"Poisoner's Kit"]},
 'ranger-fey-wanderer':{ch:[{lv:3,t:'skillpick',n:1,from:['enga','atua','pers']}]},
 'artificer-armorer':{arm:'H'},
 'artificer-battle-smith':{wpn:['marciais']}
};
const MASTERY={Cleave:'Trespassar',Graze:'Raspar',Nick:'Ágil',Push:'Empurrar',Sap:'Debilitar',Slow:'Reduzir',Topple:'Derrubar',Vex:'Atormentar'};

/* ---------- raças ---------- */
const SPAB=['INT','SAB','CAR'];
const R={
 aasimar:{n:['Aasimar','Aasimar','Aasimar'],en:'Aasimar',sz:'MP',sp:9,dv:18,spells:[[1,'light','',0]],spAb:'CAR'},
 dragonborn:{n:['Draconato','Draconata','Draconate'],en:'Dragonborn',sz:'M',sp:9,dv:18,dragon:1},
 dwarf:{n:['Anão','Anã','Anãe'],en:'Dwarf',sz:'M',sp:9,dv:36,hpPer:1,opt:1,subN:'Tipo de anão',
  sub:[{k:'std',std:1,n:['Anão comum','Anã comum','Anãe comum'],en:'Dwarf'},
   {k:'hill',item:'hill-dwarf',n:['Anão da colina','Anã da colina','Anãe da colina'],en:'Hill Dwarf'},
   {k:'mountain',item:'mountain-dwarf',n:['Anão da montanha','Anã da montanha','Anãe da montanha'],en:'Mountain Dwarf',own:{arm:'LM'}},
   {k:'duergar',item:'duergar',n:['Duergar','Duergar','Duergar'],en:'Duergar',spells:[[3,'enlarge-reduce'],[5,'invisibility']],nat:['Undercommon'],own:{hpPer:0,spAbPick:1}}]},
 elf:{n:['Elfo','Elfa','Elfe'],en:'Elf',sz:'M',sp:9,dv:18,skPick:[1,['intu','perc','sobr']],spAbPick:1,
  sub:[{k:'drow',n:['Drow','Drow','Drow'],en:'Drow',dv:36,spells:[[1,'dancing-lights'],[3,'faerie-fire'],[5,'darkness']]},
   {k:'high',n:['Alto elfo','Alta elfa','Alte elfe'],en:'High Elf',spells:[[1,'prestidigitation'],[3,'detect-magic'],[5,'misty-step']]},
   {k:'wood',n:['Elfo da floresta','Elfa da floresta','Elfe da floresta'],en:'Wood Elf',sp:10.5,spells:[[1,'druidcraft'],[3,'longstrider'],[5,'pass-without-trace']]},
   {k:'eladrin',item:'eladrin',n:['Eladrin','Eladrin','Eladrin'],en:'Eladrin',own:{skPick:null,sk:['perc'],spAbPick:0}},
   {k:'sea',item:'sea-elf',n:['Elfo do Mar','Elfa do Mar','Elfe do Mar'],en:'Sea Elf',nat:['Primordial'],own:{skPick:null,sk:['perc'],spAbPick:0,swim:9}},
   {k:'shadar',item:'shadar-kai',n:['Shadar-Kai','Shadar-Kai','Shadar-Kai'],en:'Shadar-Kai',own:{skPick:null,sk:['perc'],spAbPick:0}}],subN:'Linhagem élfica'},
 gnome:{n:['Gnomo','Gnoma','Gnome'],en:'Gnome',sz:'P',sp:9,dv:18,spAbPick:1,
  sub:[{k:'forest',n:['Gnomo da floresta','Gnoma da floresta','Gnome da floresta'],en:'Forest Gnome',spells:[[1,'minor-illusion'],[1,'speak-with-animals']]},
   {k:'rock',n:['Gnomo das rochas','Gnoma das rochas','Gnome das rochas'],en:'Rock Gnome',spells:[[1,'mending'],[1,'prestidigitation']]},
   {k:'deep',item:'deep-gnome',n:['Gnomo das profundezas','Gnoma das profundezas','Gnome das profundezas'],en:'Deep Gnome',spells:[[3,'disguise-self'],[5,'nondetection']],nat:['Undercommon'],own:{dv:36}}],subN:'Linhagem gnômica'},
 goliath:{n:['Golias','Golias','Golias'],en:'Goliath',sz:'M',sp:10.5,
  sub:[{k:'cloud',n:['Golias (nuvens)'],en:'Cloud Giant'},{k:'fire',n:['Golias (fogo)'],en:'Fire Giant'},{k:'frost',n:['Golias (gelo)'],en:'Frost Giant'},{k:'hill',n:['Golias (colina)'],en:'Hill Giant'},{k:'stone',n:['Golias (pedra)'],en:'Stone Giant'},{k:'storm',n:['Golias (tempestade)'],en:'Storm Giant'}],subN:'Ancestralidade gigante',subName:0},
 halfling:{n:['Halfling','Halfling','Halfling'],en:'Halfling',sz:'P',sp:9},
 human:{n:['Humano','Humana','Humane'],en:'Human',sz:'MP',sp:9,skPick:[1,ALLSK],feat:1},
 orc:{n:['Orc','Orc','Orc'],en:'Orc',sz:'M',sp:9,dv:36},
 tiefling:{n:['Tiferino','Tiferina','Tiferine'],en:'Tiefling',sz:'MP',sp:9,dv:18,spAbPick:1,spells:[[1,'thaumaturgy']],
  sub:[{k:'abyssal',n:['Tiferino abissal','Tiferina abissal','Tiferine abissal'],en:'Abyssal',spells:[[1,'poison-spray'],[3,'ray-of-sickness'],[5,'hold-person']]},
   {k:'chthonic',n:['Tiferino ctônico','Tiferina ctônica','Tiferine ctônique'],en:'Chthonic',spells:[[1,'chill-touch'],[3,'false-life'],[5,'ray-of-enfeeblement']]},
   {k:'infernal',n:['Tiferino infernal','Tiferina infernal','Tiferine infernal'],en:'Infernal',spells:[[1,'fire-bolt'],[3,'hellish-rebuke'],[5,'darkness']]}],subN:'Legado ínfero'},
 changeling:{n:['Metamorfo','Metamorfa','Metamorfe'],en:'Changeling',src:'E',sz:'MP',sp:9,skPick:[2,['enga','intu','inti','atua','pers']]},
 kalashtar:{n:['Kalashtar','Kalashtar','Kalashtar'],en:'Kalashtar',src:'E',sz:'M',sp:9},
 khoravar:{n:['Khoravar','Khoravar','Khoravar'],en:'Khoravar',src:'E',sz:'MP',sp:9,dv:18,skPick:[1,ALLSK]},
 shifter:{n:['Transmorfo','Transmorfa','Transmorfe'],en:'Shifter',src:'E',sz:'MP',sp:9,dv:18,skPick:[1,['acro','atle','inti','sobr']]},
 warforged:{n:['Forjado Bélico','Forjada Bélica','Forjade Bélique'],en:'Warforged',src:'E',sz:'MP',sp:9,acBonus:1,skPick:[1,ALLSK],toolPick:[1,'art|mus|jog|out']},
 /* linhagens de 5e acrescentadas pelo Rafael (2026-12-28); o aumento de atributo delas não vale em 2024 */
 aarakocra:{n:['Aarakocra','Aarakocra','Aarakocra'],en:'Aarakocra',src:'L',sz:'M',sp:9,fly:9,spells:[[3,'gust-of-wind']],spAbPick:1},
 fairy:{n:['Fada','Fada','Fada'],en:'Fairy',src:'L',sz:'P',sp:9,fly:9,spells:[[1,'druidcraft'],[3,'faerie-fire'],[5,'enlarge-reduce']],spAbPick:1},
 firbolg:{n:['Firbolg','Firbolg','Firbolg'],en:'Firbolg',src:'L',sz:'M',sp:9,spells:[[1,'detect-magic'],[1,'disguise-self']],spAbPick:1},
 genasi:{n:['Genasi','Genasi','Genasi'],en:'Genasi',src:'L',sz:'MP',sp:9,dv:18,spAbPick:1,subN:'Elemento',
  sub:[{k:'air',item:'genasi-air',n:['Genasi (Ar)'],en:'Genasi (Air)',spells:[[1,'shocking-grasp'],[3,'feather-fall'],[5,'levitate']],own:{sp:10.5}},
   {k:'earth',item:'genasi-earth',n:['Genasi (Terra)'],en:'Genasi (Earth)',spells:[[1,'blade-ward'],[5,'pass-without-trace']]},
   {k:'fire',item:'genasi-fire',n:['Genasi (Fogo)'],en:'Genasi (Fire)',spells:[[1,'produce-flame'],[3,'burning-hands'],[5,'flame-blade']]},
   {k:'water',item:'genasi-water',n:['Genasi (Água)'],en:'Genasi (Water)',spells:[[1,'acid-splash'],[3,'create-or-destroy-water'],[5,'water-walk']],own:{swim:9}}]},
 gith:{n:['Gith','Gith','Gith'],en:'Gith',src:'L',sz:'M',sp:9,spAbPick:1,spells:[[1,'mage-hand']],subN:'Povo',
  sub:[{k:'yanki',item:'githyanki',n:['Githyanki'],en:'Githyanki',spells:[[3,'jump'],[5,'misty-step']]},{k:'zerai',item:'githzerai',n:['Githzerai'],en:'Githzerai',spells:[[3,'shield'],[5,'detect-thoughts']]}]},
 harengon:{n:['Harengon','Harengon','Harengon'],en:'Harengon',src:'L',sz:'MP',sp:9,sk:['perc']},
 kenku:{n:['Kenku','Kenku','Kenku'],en:'Kenku',src:'L',sz:'MP',sp:9,skPick:[2,ALLSK]},
 locathah:{n:['Locathah','Locathah','Locathah'],en:'Locathah',src:'L',sz:'M',sp:9,swim:9,sk:['atle','perc'],natArm:{base:12,dex:1}},
 owlin:{n:['Owlin','Owlin','Owlin'],en:'Owlin',src:'L',sz:'MP',sp:9,dv:36,fly:9,sk:['furt']},
 satyr:{n:['Sátiro','Sátira','Sátire'],en:'Satyr',src:'L',sz:'M',sp:10.5,sk:['atua','pers'],toolPick:[1,'mus']},
 tabaxi:{n:['Tabaxi','Tabaxi','Tabaxi'],en:'Tabaxi',src:'L',sz:'MP',sp:9,dv:18,climb:9,sk:['perc','furt']},
 tortle:{n:['Tortle','Tortle','Tortle'],en:'Tortle',src:'L',sz:'MP',sp:9,skPick:[1,['ades','medi','natu','perc','furt','sobr']],natArm:{base:17,dex:0,only:1}},
 triton:{n:['Tritão','Tritã','Tritãe'],en:'Triton',src:'L',sz:'M',sp:9,swim:9,dv:18,spells:[[1,'fog-cloud'],[3,'gust-of-wind'],[5,'water-walk']],spAbPick:1},
 verdan:{n:['Verdan','Verdan','Verdan'],en:'Verdan',src:'L',sz:'P',grow:5,sp:9,sk:['pers']}
};
for(const k in R){R[k].lang=['Common'];R[k].langPick=2}
/* idiomas nativos (Regras da Casa: automáticos, não gastam as duas escolhas). Nomes como no módulo Idiomas. */
const NAT={aasimar:['Celestial'],dragonborn:['Draconic'],dwarf:['Dwarven'],elf:['Elven'],gnome:['Gnome'],goliath:['Giant'],halfling:['Halfling'],orc:['Orc'],khoravar:['Elven'],
 aarakocra:['Primordial'],genasi:['Primordial'],fairy:['Sylvan'],firbolg:['Elven','Giant'],satyr:['Sylvan'],locathah:['Primordial'],triton:['Primordial'],verdan:['Goblin'],tortle:['Primordial'],kenku:['Primordial'],gith:['Gith'],kalashtar:['Quori'],harengon:['Sylvan'],owlin:['Sylvan']};
for(const k in NAT)R[k].nat=NAT[k];
const NATSUB={elf:{drow:['Undercommon']},tiefling:{abyssal:['Abyssal'],chthonic:['Infernal'],infernal:['Infernal']}};
for(const k in NATSUB)for(const s of R[k].sub)if(NATSUB[k][s.k])s.nat=NATSUB[k][s.k];
const DRAGONS=[['Black','Preto','Acid','ácido'],['Blue','Azul','Lightning','elétrico'],['Brass','Latão','Fire','fogo'],['Bronze','Bronze','Lightning','elétrico'],['Copper','Cobre','Acid','ácido'],['Gold','Ouro','Fire','fogo'],['Green','Verde','Poison','veneno'],['Red','Vermelho','Fire','fogo'],['Silver','Prata','Cold','frio'],['White','Branco','Cold','frio']];

/* ---------- antecedentes: nome em português e faixa econômica (Regra da Casa 07); o resto vem do módulo ---------- */
const B={
 acolyte:[['Acólito','Acólita','Acólite'],'Modesta'],artisan:[['Artesão','Artesã','Artesãe'],'Regular'],charlatan:[['Charlatão','Charlatã','Charlatãe'],'Regular'],criminal:[['Criminoso','Criminosa','Criminose'],'Precária'],
 entertainer:[['Artista','Artista','Artista'],'Modesta'],farmer:[['Fazendeiro','Fazendeira','Fazendeire'],'Modesta'],guard:[['Guarda','Guarda','Guarda'],'Regular'],guide:[['Guia','Guia','Guia'],'Modesta'],
 hermit:[['Eremita','Eremita','Eremita'],'Precária'],merchant:[['Mercador','Mercadora','Mercadore'],'Próspera'],noble:[['Nobre','Nobre','Nobre'],'Privilegiada'],sage:[['Sábio','Sábia','Sábie'],'Regular'],
 sailor:[['Marinheiro','Marinheira','Marinheire'],'Modesta'],scribe:[['Escriba','Escriba','Escriba'],'Regular'],soldier:[['Soldado','Soldada','Soldade'],'Regular'],wayfarer:[['Andarilho','Andarilha','Andarilhe'],'Precária'],
 'aberrant-heir':[['Herdeiro aberrante','Herdeira aberrante','Herdeire aberrante'],'Regular'],archaeologist:[['Arqueólogo','Arqueóloga','Arqueólogue'],'Regular'],'house-agent':[['Agente de casa','Agente de casa','Agente de casa'],'Estável'],inquisitive:[['Investigador','Investigadora','Investigadore'],'Regular']
};
for(const h of['cannith','deneith','ghallanda','jorasco','kundarak','lyrandar','medani','orien','phiarlan','sivis','tharashk','thuranni','vadalis']){const H=h[0].toUpperCase()+h.slice(1);B['house-'+h+'-heir']=[['Herdeiro da Casa '+H,'Herdeira da Casa '+H,'Herdeire da Casa '+H],'Próspera']}

/* ---------- talentos: o que o texto não diz de forma fácil de ler ---------- */
const F={
 alert:{init:'pb'},tough:{hpPer:2},'magic-initiate':{spells:{cant:2,lv1:1,lists:['Cleric','Druid','Wizard']},spAbPick:SPAB,repeat:1},
 skilled:{skPick:3,repeat:1},crafter:{tools:[3,'art']},musician:{tools:[3,'mus']},
 'skill-expert':{skPick:1,expert:1},resilient:{save:1},observant:{expertOpt:['intu','inve','perc']},
 'heavily-armored':{grant:{arm:'H'}},'moderately-armored':{grant:{arm:'MS'}},'lightly-armored':{grant:{arm:'LS'}},'martial-weapon-training':{grant:{wpn:['marciais']}},
 'fey-touched':{spells:{fixed:['misty-step'],lv1:1,schools:['Divination','Enchantment']}},'shadow-touched':{spells:{fixed:['invisibility'],lv1:1,schools:['Illusion','Necromancy']}},
 'ritual-caster':{spells:{rituals:1}},'ability-score-improvement':{asi2:1,repeat:1},'elemental-adept':{repeat:1},
 defense:{acArmor:1},'boon-of-skill':{allSkills:1}
};
const HOUSE={
 featLv:[1,3,6,9,12,15,18,19],plusLv:[4,8,12,16,20],nepLv:[3,9,15],classAsiLv:[4,8,12,16],classBoonLv:19,
 base:{min:10,max:18,cases:[[0,0,72],[1,0,73],[2,0,74],[0,1,74]]},
 bands:{'Precária':.9,'Modesta':.95,'Regular':1,'Estável':1.05,'Próspera':1.1,'Privilegiada':1.15},
 wealth:[0,0,75,225,450,1950,3750,6000,9000,12000,15000,19500,25500,33000,40500,48000,56250,64500,72000,81000,90000],
 bgGold:50,
 /* fontes que entram na criação (escolha do Rafael, 2026-12-19) */
 srcs:["Player's Handbook",'Eberron - Forge of the Artificer']
};

/* ---------- armas e armaduras de 2024 (números do PHB; alcances já em metros) ---------- */
const W=(id,en,pt,cat,rng,dmg,ty,props,mastery,cost)=>({id,en,pt,cat,rng,dmg,ty,props,mastery,cost});
const WEAP=[
 W('club','Club','Clava','simples',0,'1d4','Bludgeoning','Light','Slow',.1),W('dagger','Dagger','Adaga','simples',0,'1d4','Piercing','Finesse, Light, Thrown (6/18 m)','Nick',2),
 W('greatclub','Greatclub','Clava grande','simples',0,'1d8','Bludgeoning','Two-Handed','Push',.2),W('handaxe','Handaxe','Machadinha','simples',0,'1d6','Slashing','Light, Thrown (6/18 m)','Vex',5),
 W('javelin','Javelin','Azagaia','simples',0,'1d6','Piercing','Thrown (9/36 m)','Slow',.5),W('light-hammer','Light Hammer','Martelo leve','simples',0,'1d4','Bludgeoning','Light, Thrown (6/18 m)','Nick',2),
 W('mace','Mace','Maça','simples',0,'1d6','Bludgeoning','—','Sap',5),W('quarterstaff','Quarterstaff','Bordão','simples',0,'1d6','Bludgeoning','Versatile (1d8)','Topple',.2),
 W('sickle','Sickle','Foice curta','simples',0,'1d4','Slashing','Light','Nick',1),W('spear','Spear','Lança','simples',0,'1d6','Piercing','Thrown (6/18 m), Versatile (1d8)','Sap',1),
 W('dart','Dart','Dardo','simples',1,'1d4','Piercing','Finesse, Thrown (6/18 m)','Vex',.05),W('light-crossbow','Light Crossbow','Besta leve','simples',1,'1d8','Piercing','Ammunition (24/96 m; Bolt), Loading, Two-Handed','Slow',25),
 W('shortbow','Shortbow','Arco curto','simples',1,'1d6','Piercing','Ammunition (24/96 m; Arrow), Two-Handed','Vex',25),W('sling','Sling','Funda','simples',1,'1d4','Bludgeoning','Ammunition (9/36 m; Bullet)','Slow',.1),
 W('battleaxe','Battleaxe','Machado de batalha','marciais',0,'1d8','Slashing','Versatile (1d10)','Topple',10),W('flail','Flail','Mangual','marciais',0,'1d8','Bludgeoning','—','Sap',10),
 W('glaive','Glaive','Glaive','marciais',0,'1d10','Slashing','Heavy, Reach, Two-Handed','Graze',20),W('greataxe','Greataxe','Machado grande','marciais',0,'1d12','Slashing','Heavy, Two-Handed','Cleave',30),
 W('greatsword','Greatsword','Espada grande','marciais',0,'2d6','Slashing','Heavy, Two-Handed','Graze',50),W('halberd','Halberd','Alabarda','marciais',0,'1d10','Slashing','Heavy, Reach, Two-Handed','Cleave',20),
 W('lance','Lance','Lança de montaria','marciais',0,'1d10','Piercing','Heavy, Reach, Two-Handed (unless mounted)','Topple',10),W('longsword','Longsword','Espada longa','marciais',0,'1d8','Slashing','Versatile (1d10)','Sap',15),
 W('maul','Maul','Malho','marciais',0,'2d6','Bludgeoning','Heavy, Two-Handed','Topple',10),W('morningstar','Morningstar','Maça estrela','marciais',0,'1d8','Piercing','—','Sap',15),
 W('pike','Pike','Pique','marciais',0,'1d10','Piercing','Heavy, Reach, Two-Handed','Push',5),W('rapier','Rapier','Rapieira','marciais',0,'1d8','Piercing','Finesse','Vex',25),
 W('scimitar','Scimitar','Cimitarra','marciais',0,'1d6','Slashing','Finesse, Light','Nick',25),W('shortsword','Shortsword','Espada curta','marciais',0,'1d6','Piercing','Finesse, Light','Vex',10),
 W('trident','Trident','Tridente','marciais',0,'1d8','Piercing','Thrown (6/18 m), Versatile (1d10)','Topple',5),W('warhammer','Warhammer','Martelo de guerra','marciais',0,'1d8','Bludgeoning','Versatile (1d10)','Push',15),
 W('war-pick','War Pick','Picareta de guerra','marciais',0,'1d8','Piercing','Versatile (1d10)','Sap',5),W('whip','Whip','Chicote','marciais',0,'1d4','Slashing','Finesse, Reach','Slow',2),
 W('blowgun','Blowgun','Zarabatana','marciais',1,'1','Piercing','Ammunition (7,5/30 m; Needle), Loading','Vex',10),W('hand-crossbow','Hand Crossbow','Besta de mão','marciais',1,'1d6','Piercing','Ammunition (9/36 m; Bolt), Light, Loading','Vex',75),
 W('heavy-crossbow','Heavy Crossbow','Besta pesada','marciais',1,'1d10','Piercing','Ammunition (30/120 m; Bolt), Heavy, Loading, Two-Handed','Push',50),W('longbow','Longbow','Arco longo','marciais',1,'1d8','Piercing','Ammunition (45/180 m; Arrow), Heavy, Two-Handed','Slow',50),
 W('musket','Musket','Mosquete','marciais',1,'1d12','Piercing','Ammunition (12/36 m; Bullet), Loading, Two-Handed','Slow',500),W('pistol','Pistol','Pistola','marciais',1,'1d10','Piercing','Ammunition (9/27 m; Bullet), Loading','Vex',250)];
const DTY={Bludgeoning:'Concussão',Piercing:'Perfurante',Slashing:'Cortante'};
const A=(id,en,pt,k,ac,str,stealth,cost)=>({id,en,pt,k,ac,dex:k==='L'?99:k==='M'?2:0,str,stealth,cost});
const ARM=[A('padded','Padded Armor','Armadura acolchoada','L',11,0,1,5),A('leather','Leather Armor','Armadura de couro','L',11,0,0,10),A('studded-leather','Studded Leather Armor','Couro batido','L',12,0,0,45),
 A('hide','Hide Armor','Gibão de peles','M',12,0,0,10),A('chain-shirt','Chain Shirt','Camisão de malha','M',13,0,0,50),A('scale-mail','Scale Mail','Brunea','M',14,0,1,50),A('breastplate','Breastplate','Peitoral','M',14,0,0,400),A('half-plate','Half Plate Armor','Meia-armadura','M',15,0,1,750),
 A('ring-mail','Ring Mail','Cota de anéis','H',14,0,1,30),A('chain-mail','Chain Mail','Cota de malha','H',16,13,1,75),A('splint','Splint Armor','Cota de talas','H',17,15,1,200),A('plate','Plate Armor','Armadura de placas','H',18,15,1,1500),
 A('shield','Shield','Escudo','S',2,0,0,10)];

window.CRD={AB,ABN,ABEN,SK,ALLSK,TOOLS,LANGS,RARE,FULL,C,FPT,SUBX,MASTERY,R,SPAB,DRAGONS,B,F,HOUSE,WEAP,DTY,ARM,PREP_FULL,PREP_HALF,PREP_THIRD};
})();
