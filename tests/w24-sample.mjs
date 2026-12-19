// Amostra SINTÉTICA dos módulos de 2024 para os testes da criação (mesmo formato do hub_rules).
// Todo o texto aqui foi escrito para o teste; o texto real das regras nunca vai para o repositório.
const PHB="Player's Handbook",EB='Eberron - Forge of the Artificer';
const T='Texto de teste.';
const lv=(...a)=>a.map(([n,x])=>`### Level ${n}: ${x}\n\n${T}`).join('\n\n');
const ent=(id,name,src,o)=>({id,name,src,md:T,...o});
export const SAMPLE={
 species:{title:'Species',entries:[ent('elf','Elf',PHB,{md:'**Speed:** 30 feet\n\nDarkvision with a range of 60 feet.'}),ent('human','Human',PHB),ent('dwarf','Dwarf',PHB),ent('warforged','Warforged',EB),ent('orc-x','Orc X','Outro Livro')]},
 classes:{title:'Classes',entries:[
  ent('wizard','Wizard',PHB,{md:lv([1,'Spellcasting'],[1,'Ritual Adept'],[1,'Arcane Recovery'],[2,'Scholar'],[3,'Wizard Subclass'],[4,'Ability Score Improvement'],[19,'Epic Boon'])}),
  ent('fighter','Fighter',PHB,{md:lv([1,'Fighting Style'],[1,'Second Wind'],[1,'Weapon Mastery'],[2,'Action Surge'],[3,'Fighter Subclass'])}),
  ent('warlock','Warlock',PHB,{md:lv([1,'Eldritch Invocations'],[1,'Pact Magic'],[2,'Magical Cunning'])}),
  ent('cleric','Cleric',PHB,{md:lv([1,'Spellcasting'],[1,'Divine Order'])}),
  ent('artificer','Artificer',EB,{md:lv([1,'Spellcasting'],[2,'Replicate Magic Item'])+'\n\n###### Magic Item Plans (Artificer Level 2+)\n\n| Magic Item Plan | Attunement |\n| --- | --- |\n| Alpha Jug | No |\n| Beta Bag | No |\n| Gamma Cap | No |\n| Delta Stones | No |\n| Epsilon Wand | Yes |\n\n###### Magic Item Plans (Artificer Level 6+)\n\n| Magic Item Plan | Attunement |\n| --- | --- |\n| Zeta Boots | No |\n'}),
  ent('warlock-eldritch-invocation','Eldritch Invocation Options',PHB,{md:'## Invocations\n\n### Pact of the Tome\n\n_Prerequisite: Level 1+ Warlock_\n\nSource: Player\'s Handbook\n\n'+T+'\n\n### Agonizing Blast\n\n_Prerequisite: Level 2+ Warlock, a Warlock Cantrip That Deals Damage_\n\nSource: Player\'s Handbook\n\n'+T+'\n\n### Armor of Shadows\n\nSource: Player\'s Handbook\n\n'+T+'\n\n### Health Funnel\n\n_Prerequisite: Level 2+ Warlock_\n\nSource: World of Warcraft\n\n'+T}),
  ent('sorcerer-metamagic','Metamagic Options',PHB,{md:'## Metamagic Options\n\n### Careful Spell\n\n'+T+'\n\n### Quickened Spell\n\n'+T})]},
 subclasses:{title:'Subclasses',entries:[ent('wizard-evoker','Evoker',PHB,{cls:'Wizard',md:lv([3,'Evocation Savant'],[3,'Potent Cantrip'])}),ent('fighter-battle-master','Battle Master',PHB,{cls:'Fighter',md:lv([3,'Combat Superiority'])+'\n\n### Maneuver Options\n\n**Ambush.**\n'+T+'\n\n**Parry.**\n'+T+'\n\n**Riposte.**\n'+T+'\n\n**Rally.**\n'+T}),ent('fighter-champion','Champion',PHB,{cls:'Fighter',md:lv([3,'Improved Critical'])}),ent('warlock-fiend-patron','Fiend Patron',PHB,{cls:'Warlock'})]},
 backgrounds:{title:'Backgrounds',entries:[
  ent('acolyte','Acolyte',PHB,{ab:'Intelligence, Wisdom, Charisma',feat:'Magic Initiate (Cleric)',skills:'Insight and Religion',tool:"Calligrapher's Supplies",md:'**Equipment:** Choose A or B: (A) Calligrapher’s Supplies, Book (prayers), Holy Symbol, 8 GP; or (B) 50 GP'}),
  ent('soldier','Soldier',PHB,{ab:'Strength, Dexterity, Constitution',feat:'Savage Attacker',skills:'Athletics and Intimidation',tool:'Choose one kind of Gaming Set',md:'**Equipment:** Choose A or B: (A) Spear, Shortbow, 14 GP; or (B) 50 GP'}),
  ent('house-cannith-heir','House Cannith Heir',EB,{ab:'Dexterity, Intelligence, Wisdom',feat:'Mark of Making',skills:'Arcana and Investigation',tool:"Tinker's Tools",md:'**Equipment:** Choose A or B: (A) Tinker’s Tools, 20 GP; or (B) 50 GP'})]},
 feats:{title:'Feats',entries:[
  ent('magic-initiate','Magic Initiate',PHB,{cat:'Origin',pre:'—',md:T+' **Repeatable.** '+T}),ent('alert','Alert',PHB,{cat:'Origin',pre:'—'}),ent('tough','Tough',PHB,{cat:'Origin',pre:'—'}),ent('savage-attacker','Savage Attacker',PHB,{cat:'Origin',pre:'—'}),
  ent('skilled','Skilled',PHB,{cat:'Origin',pre:'—'}),
  ent('ability-score-improvement','Ability Score Improvement',PHB,{cat:'General',pre:'Level 4+'}),
  ent('war-caster','War Caster',PHB,{cat:'General',pre:'Level 4+, Spellcasting or Pact Magic Feature',md:'**Ability Score Increase.** Increase your Intelligence, Wisdom, or Charisma score by 1, to a maximum of 20.'}),
  ent('resilient','Resilient',PHB,{cat:'General',pre:'Level 4+',md:'**Ability Score Increase.** Choose one ability in which you lack saving throw proficiency. Increase it by 1.'}),
  ent('heavy-armor-master','Heavy Armor Master',PHB,{cat:'General',pre:'Level 4+, Heavy Armor Training',md:'**Ability Score Increase.** Increase your Constitution or Strength score by 1, to a maximum of 20.'}),
  ent('defense','Defense',PHB,{cat:'Fighting Style',pre:'Fighting Style Feature'}),ent('archery','Archery',PHB,{cat:'Fighting Style',pre:'Fighting Style Feature'}),
  ent('mark-of-making','Mark of Making',EB,{cat:'Dragonmark',pre:'Eberron Campaign, Can’t Have Another Dragonmark Feat'}),
  ent('boon-of-skill','Boon of Skill',PHB,{cat:'Epic Boon',pre:'Level 19+'}),ent('feat-ua','Feat Fora',  'Outro Livro',{cat:'Origin',pre:'—'})]},
 spells:{title:'Spells',entries:[]},
 'adventuring-gear':{title:'Adventuring Gear',secs:[{t:'Adventuring Gear',md:'| Item | Weight | Cost | Function |\n| --- | --- | --- | --- |\n| Rope | 5 lb. | 1 GP | Tie |\n| Torch | 1 lb. | 1 CP | Light |'}]}
};
const S=(id,name,l,cls,o)=>SAMPLE.spells.entries.push(ent(id,name,PHB,{lv:l,lvl:l?'Level '+l:'Cantrip',school:'Evocation',cls,md:T,...o}));
const WZ=['Sorcerer','Wizard'];
S('fire-bolt','Fire Bolt',0,WZ,{md:'Deals 1d10 Fire damage.'});S('mage-hand','Mage Hand',0,WZ);S('prestidigitation','Prestidigitation',0,WZ);S('light','Light',0,['Cleric','Wizard']);S('minor-illusion','Minor Illusion',0,WZ,{school:'Illusion'});
S('eldritch-blast','Eldritch Blast',0,['Warlock'],{md:'Deals 1d10 Force damage.'});S('chill-touch','Chill Touch',0,['Warlock','Wizard']);S('guidance','Guidance',0,['Cleric','Druid']);S('sacred-flame','Sacred Flame',0,['Cleric']);S('thaumaturgy','Thaumaturgy',0,['Cleric']);S('mending','Mending',0,['Artificer','Cleric','Wizard']);
for(const[i,n]of['Magic Missile','Shield','Sleep','Detect Magic','Burning Hands','Mage Armor','Feather Fall','Thunderwave','Chromatic Orb','Grease'].entries())S(n.toLowerCase().replace(/ /g,'-'),n,1,WZ);
S('find-familiar','Find Familiar',1,['Wizard'],{ct:'1 hour or Ritual'});S('bless','Bless',1,['Cleric']);S('cure-wounds','Cure Wounds',1,['Cleric','Druid']);S('healing-word','Healing Word',1,['Cleric']);S('hex','Hex',1,['Warlock']);S('armor-of-agathys','Armor of Agathys',1,['Warlock']);S('comprehend-languages','Comprehend Languages',1,['Warlock','Wizard'],{ct:'Action or Ritual'});
S('misty-step','Misty Step',2,['Sorcerer','Warlock','Wizard']);S('scorching-ray','Scorching Ray',2,WZ);S('invisibility','Invisibility',2,['Warlock','Wizard']);
SAMPLE.spells.entries.push(ent('spell-ua','Spell Fora','Outro Livro',{lv:1,school:'Evocation',cls:['Wizard']}));
