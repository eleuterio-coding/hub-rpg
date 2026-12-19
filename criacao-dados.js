/* Dados mecânicos da criação de personagem.
   Os textos (descrições, características, magias, talentos, invocações...) vêm dos módulos em regras/pt;
   aqui ficam só os números e as escolhas que os módulos não trazem de forma estruturada,
   sempre presos ao item do módulo pela chave estável dele (endereço de origem ou índice do registro).
   As Regras da Casa (regras-da-casa.json) valem acima disto: veja HOUSE no fim do arquivo. */
(function(){
'use strict';
const AB=['FOR','DES','CON','INT','SAB','CAR'];
const ABN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',CAR:'Carisma'};
/* perícias: chave → [nome, atributo] */
const SK={acro:['Acrobacia','DES'],ades:['Adestrar Animais','SAB'],arca:['Arcanismo','INT'],atle:['Atletismo','FOR'],atua:['Atuação','CAR'],enga:['Enganação','CAR'],furt:['Furtividade','DES'],hist:['História','INT'],inti:['Intimidação','CAR'],intu:['Intuição','SAB'],inve:['Investigação','INT'],medi:['Medicina','SAB'],natu:['Natureza','INT'],perc:['Percepção','SAB'],pers:['Persuasão','CAR'],pres:['Prestidigitação','DES'],reli:['Religião','INT'],sobr:['Sobrevivência','SAB']};
const ALLSK=Object.keys(SK);
const TOOLS={art:['Ferramentas de alquimista','Suprimentos de cervejeiro','Suprimentos de calígrafo','Ferramentas de carpinteiro','Ferramentas de cartógrafo','Ferramentas de sapateiro','Utensílios de cozinheiro','Ferramentas de vidreiro','Ferramentas de joalheiro','Ferramentas de coureiro','Ferramentas de pedreiro','Suprimentos de pintor','Ferramentas de oleiro','Ferramentas de ferreiro','Ferramentas de funileiro','Ferramentas de tecelão','Ferramentas de entalhador'],
 mus:['Alaúde','Charamela','Flauta','Flauta de pã','Gaita de foles','Lira','Tambor','Trompa','Viola','Saltério'],
 jog:['Dados','Baralho','Xadrez de dragão','Jogo dos Três Dragões'],
 out:['Kit de disfarce','Kit de falsificação','Kit de herbalismo','Kit de venenos','Ferramentas de navegador','Ferramentas de ladrão','Veículos terrestres','Veículos aquáticos']};
const LANGS=['Comum','Anão','Élfico','Gigante','Gnômico','Goblin','Halfling','Orc','Abissal','Celestial','Dracônico','Dialeto Subterrâneo','Infernal','Primordial','Silvestre','Subcomum'];

/* tabelas de magia */
const FULL=[[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
const L20=a=>[0,...a];/* índice = nível de classe */
const step=(pairs)=>{const r=[0];let v=0;for(let l=1;l<=20;l++){for(const[a,b]of pairs)if(l===a)v=b;r.push(v)}return r};

/* características por nível de classe: [nível, nome, palavra que acha a seção no texto do módulo] */
const C={
 artificer:{n:['Artífice','Artífice','Artífice'],hd:8,sv:['CON','INT'],arm:'LMS',wpn:['simples'],tools:'Ferramentas de ladrão, ferramentas de funileiro e um tipo de ferramenta de artesão',toolPick:[1,'art'],sk:[2,['arca','hist','inve','medi','natu','perc','pres']],sub:3,subN:'Especialidade de Artífice',prim:['INT'],
  mc:{req:[['INT',13]],arm:'LMS',wpn:[],tools:'Ferramentas de ladrão e de funileiro'},
  cast:{ab:'INT',type:'art',prep:'half',list:'Artificer',cant:step([[1,2],[10,3],[14,4]]),start:1},
  gold:[5,4,10],eq:[[['Duas armas simples quaisquer']],[['Besta leve e 20 virotes']],[['Armadura de couro batido'],['Brunea']],[['Ferramentas de ladrão e pacote de explorador de masmorras']]],
  f:[[1,'Consertos mágicos','ajustes magic'],[1,'Conjuração','conjura'],[2,'Infundir item','infundir'],[3,'Especialidade de Artífice','especialista em art'],[3,'A ferramenta certa para o trabalho','ferramenta certa'],[6,'Especialização em ferramentas','expertise da ferr|experiencia da ferr'],[7,'Lampejo de genialidade','flash'],[10,'Adepto de itens mágicos','adepto do item'],[11,'Item armazenador de magia','armazenamento'],[14,'Sábio de itens mágicos','savant'],[18,'Mestre de itens mágicos','mestre de itens'],[20,'Alma do artifício','alma do artif']],
  ch:[{lv:2,t:'infusion',n:4},{lv:6,t:'infusion',n:2},{lv:10,t:'infusion',n:2},{lv:14,t:'infusion',n:2},{lv:18,t:'infusion',n:2}]},
 barbarian:{n:['Bárbaro','Bárbara','Bárbare'],hd:12,sv:['FOR','CON'],arm:'LMS',wpn:['simples','marciais'],tools:'',sk:[2,['ades','atle','inti','natu','perc','sobr']],sub:3,subN:'Caminho Primal',prim:['FOR'],
  mc:{req:[['FOR',13]],arm:'S',wpn:['simples','marciais']},gold:[2,4,10],unarmored:['CON'],
  eq:[[['Machado grande'],['Qualquer arma marcial corpo a corpo']],[['Dois machados de mão'],['Qualquer arma simples']],[['Pacote de aventureiro e quatro azagaias']]],
  f:[[1,'Fúria','raiva na'],[1,'Defesa sem armadura','defesa sem'],[2,'Ataque imprudente','ataque impru'],[2,'Sentido de perigo','sentido do perigo'],[3,'Caminho Primal','caminho primal'],[5,'Ataque extra','ataque extra'],[5,'Movimento rápido','movimento rap'],[7,'Instinto selvagem','instinto'],[9,'Crítico brutal (1 dado)','critico brutal'],[11,'Fúria implacável','raiva implac'],[13,'Crítico brutal (2 dados)','critico brutal'],[15,'Fúria persistente','raiva persist'],[17,'Crítico brutal (3 dados)','critico brutal'],[18,'Poder indomável','indomav'],[20,'Campeão primitivo','campeao']]},
 bard:{n:['Bardo','Barda','Barde'],hd:8,sv:['DES','CAR'],arm:'L',wpn:['simples','crossbow-hand','longsword','rapier','shortsword'],tools:'Três instrumentos musicais',toolPick:[3,'mus'],sk:[3,ALLSK],sub:3,subN:'Colégio de Bardo',prim:['CAR'],
  mc:{req:[['CAR',13]],arm:'L',wpn:[],skill:[1,ALLSK],toolPick:[1,'mus']},
  cast:{ab:'CAR',type:'full',list:'Bard',cant:step([[1,2],[4,3],[10,4]]),known:L20([4,5,6,7,8,9,10,11,12,14,15,15,16,18,19,19,20,22,22,22]),start:1},
  gold:[5,4,10],eq:[[['Rapieira'],['Espada longa'],['Qualquer arma simples']],[['Pacote de diplomata'],['Pacote de artista']],[['Alaúde'],['Outro instrumento musical']],[['Armadura de couro e adaga']]],
  f:[[1,'Conjuração','conjura'],[1,'Inspiração de bardo (d6)','inspiracao bardica'],[2,'Versatilidade','jack'],[2,'Canção de descanso (d6)','descanso'],[3,'Colégio de Bardo','college|colegio|faculdade'],[3,'Aptidão','expertise'],[5,'Inspiração de bardo (d8)','inspiracao bardica'],[5,'Fonte de inspiração','fonte de insp'],[6,'Contraencanto','countercharm|contraen'],[9,'Canção de descanso (d8)','descanso'],[10,'Inspiração de bardo (d10)','inspiracao bardica'],[10,'Aptidão','expertise'],[10,'Segredos mágicos','segredos'],[13,'Canção de descanso (d10)','descanso'],[14,'Segredos mágicos','segredos'],[15,'Inspiração de bardo (d12)','inspiracao bardica'],[17,'Canção de descanso (d12)','descanso'],[18,'Segredos mágicos','segredos'],[20,'Inspiração superior','inspiracao super']],
  ch:[{lv:3,t:'expert',n:2},{lv:10,t:'expert',n:2},{lv:10,t:'secrets',n:2},{lv:14,t:'secrets',n:2},{lv:18,t:'secrets',n:2}]},
 cleric:{n:['Clérigo','Clériga','Clérigue'],hd:8,sv:['SAB','CAR'],arm:'LMS',wpn:['simples'],tools:'',sk:[2,['hist','intu','medi','pers','reli']],sub:1,subN:'Domínio Divino',prim:['SAB'],
  mc:{req:[['SAB',13]],arm:'LMS',wpn:[]},
  cast:{ab:'SAB',type:'full',prep:'full',list:'Cleric',cant:step([[1,3],[4,4],[10,5]]),start:1},
  gold:[5,4,10],eq:[[['Maça'],['Martelo de guerra (se tiver proficiência)']],[['Brunea'],['Armadura de couro'],['Cota de malha (se tiver proficiência)']],[['Besta leve e 20 virotes'],['Qualquer arma simples']],[['Pacote de sacerdote'],['Pacote de aventureiro']],[['Escudo e símbolo sagrado']]],
  f:[[1,'Conjuração','conjura'],[1,'Domínio Divino','dominio divino'],[2,'Canalizar Divindade (1/descanso)','divindade do canal'],[5,'Destruir mortos-vivos (ND 1/2)','destrua'],[6,'Canalizar Divindade (2/descanso)','divindade do canal'],[8,'Destruir mortos-vivos (ND 1)','destrua'],[10,'Intervenção divina','intervencao'],[11,'Destruir mortos-vivos (ND 2)','destrua'],[14,'Destruir mortos-vivos (ND 3)','destrua'],[17,'Destruir mortos-vivos (ND 4)','destrua'],[18,'Canalizar Divindade (3/descanso)','divindade do canal'],[20,'Intervenção divina aprimorada','intervencao']]},
 druid:{n:['Druida','Druida','Druida'],hd:8,sv:['INT','SAB'],arm:'LMS',wpn:['club','dagger','dart','javelin','mace','quarterstaff','scimitar','sickle','sling','spear'],tools:'Kit de herbalismo',sk:[2,['arca','ades','intu','medi','natu','perc','reli','sobr']],sub:2,subN:'Círculo Druídico',prim:['SAB'],
  mc:{req:[['SAB',13]],arm:'LMS',wpn:[]},
  cast:{ab:'SAB',type:'full',prep:'full',list:'Druid',cant:step([[1,2],[4,3],[10,4]]),start:1},
  gold:[2,4,10],eq:[[['Escudo de madeira'],['Qualquer arma simples']],[['Cimitarra'],['Qualquer arma simples corpo a corpo']],[['Armadura de couro, pacote de aventureiro e foco druídico']]],
  f:[[1,'Druídico','druidic'],[1,'Conjuração','conjura'],[2,'Forma selvagem','forma selvagem'],[2,'Círculo Druídico','circulo'],[18,'Corpo atemporal','corpo atemp'],[18,'Magias bestiais','feiticos de besta|magias bestia'],[20,'Arquidruida','archdruid|arquidru']]},
 fighter:{n:['Guerreiro','Guerreira','Guerreire'],hd:10,sv:['FOR','CON'],arm:'LMHS',wpn:['simples','marciais'],tools:'',sk:[2,['acro','ades','atle','hist','intu','inti','perc','sobr']],sub:3,subN:'Arquétipo Marcial',prim:['FOR','DES'],
  mc:{req:[['FOR',13]],alt:[['DES',13]],arm:'LMS',wpn:['simples','marciais']},
  gold:[5,4,10],eq:[[['Cota de malha'],['Armadura de couro, arco longo e 20 flechas']],[['Uma arma marcial e um escudo'],['Duas armas marciais']],[['Besta leve e 20 virotes'],['Dois machados de mão']],[['Pacote de explorador de masmorras'],['Pacote de aventureiro']]],
  f:[[1,'Estilo de luta','estilo de luta'],[1,'Retomar o fôlego','second wind|segundo vento'],[2,'Surto de ação (1 uso)','surto'],[3,'Arquétipo Marcial','arquetipo marcial'],[5,'Ataque extra','ataque extra'],[9,'Indomável (1 uso)','indomav'],[11,'Dois ataques extras','ataque extra'],[13,'Indomável (2 usos)','indomav'],[17,'Surto de ação (2 usos)','surto'],[17,'Indomável (3 usos)','indomav'],[20,'Três ataques extras','ataque extra']],
  ch:[{lv:1,t:'style',set:'fighter'},{lv:6,t:'asi'},{lv:14,t:'asi'}]},
 monk:{n:['Monge','Monja','Monje'],hd:8,sv:['FOR','DES'],arm:'',wpn:['simples','shortsword'],tools:'Uma ferramenta de artesão ou um instrumento musical',toolPick:[1,'art|mus'],sk:[2,['acro','atle','hist','intu','reli','furt']],sub:3,subN:'Tradição Monástica',prim:['DES','SAB'],
  mc:{req:[['DES',13],['SAB',13]],arm:'',wpn:['simples','shortsword']},gold:[5,4,1],unarmored:['SAB'],
  eq:[[['Espada curta'],['Qualquer arma simples']],[['Pacote de explorador de masmorras'],['Pacote de aventureiro']],[['10 dardos']]],
  f:[[1,'Defesa sem armadura','defesa sem'],[1,'Artes marciais','artes marciais'],[2,'Ki','ki '],[2,'Movimento sem armadura','movimento sem'],[3,'Tradição Monástica','tradicao monas'],[3,'Defletir projéteis','desvia|deflet'],[4,'Queda lenta','queda lenta'],[5,'Ataque extra','ataque extra'],[5,'Golpe atordoante','impressionante|atordo'],[6,'Golpes de ki','ataques com poder de ki|golpes de ki'],[7,'Evasão','evasao'],[7,'Mente tranquila','quietude'],[10,'Pureza corporal','pureza'],[13,'Idioma do sol e da lua','lingua do sol'],[14,'Alma de diamante','alma de diamante'],[15,'Corpo atemporal','corpo atemp'],[18,'Corpo vazio','corpo vazio'],[20,'Autoperfeição','eu perfeito']]},
 paladin:{n:['Paladino','Paladina','Paladine'],hd:10,sv:['SAB','CAR'],arm:'LMHS',wpn:['simples','marciais'],tools:'',sk:[2,['atle','intu','inti','medi','pers','reli']],sub:3,subN:'Juramento Sagrado',prim:['FOR','CAR'],
  mc:{req:[['FOR',13],['CAR',13]],arm:'LMS',wpn:['simples','marciais']},
  cast:{ab:'CAR',type:'half',prep:'half',list:'Paladin',start:2},
  gold:[5,4,10],eq:[[['Uma arma marcial e um escudo'],['Duas armas marciais']],[['Cinco azagaias'],['Qualquer arma simples corpo a corpo']],[['Pacote de sacerdote'],['Pacote de aventureiro']],[['Cota de malha e símbolo sagrado']]],
  f:[[1,'Sentido divino','divino sint|sentido divino'],[1,'Cura pelas mãos','maos'],[2,'Estilo de luta','estilo de luta'],[2,'Conjuração','conjura'],[2,'Destruição divina','smite'],[3,'Saúde divina','saude'],[3,'Juramento Sagrado','juramento'],[5,'Ataque extra','ataque extra'],[6,'Aura de proteção','aura de prote'],[10,'Aura de coragem','aura de cora'],[11,'Destruição divina aprimorada','melhorad|aprimorad'],[14,'Toque purificador','toque de limp']],
  ch:[{lv:2,t:'style',set:'paladin'}]},
 ranger:{n:['Patrulheiro','Patrulheira','Patrulheire'],hd:10,sv:['FOR','DES'],arm:'LMS',wpn:['simples','marciais'],tools:'',sk:[3,['ades','atle','intu','inve','natu','perc','furt','sobr']],sub:3,subN:'Arquétipo de Patrulheiro',prim:['DES','SAB'],
  mc:{req:[['DES',13],['SAB',13]],arm:'LMS',wpn:['simples','marciais'],skill:[1,['ades','atle','intu','inve','natu','perc','furt','sobr']]},
  cast:{ab:'SAB',type:'half',list:'Ranger',known:L20([0,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11]),start:2},
  gold:[5,4,10],eq:[[['Brunea'],['Armadura de couro']],[['Duas espadas curtas'],['Duas armas simples corpo a corpo']],[['Pacote de explorador de masmorras'],['Pacote de aventureiro']],[['Arco longo e aljava com 20 flechas']]],
  f:[[1,'Inimigo favorito','inimigo favorecido'],[1,'Explorador natural','explorador natural|explorer natural'],[2,'Estilo de luta','estilo de luta'],[2,'Conjuração','conjura'],[3,'Arquétipo de Patrulheiro','conclave'],[3,'Consciência primitiva','conscientizacao primitiva|consciencia'],[5,'Ataque extra','ataque extra'],[8,'Pés ligeiros','land|terra'],[10,'Mimetismo','esconda'],[14,'Desaparecer','desaparece'],[18,'Sentidos selvagens','sentidos fera'],[20,'Matador de inimigos','matador']],
  ch:[{lv:1,t:'enemy'},{lv:1,t:'terrain'},{lv:2,t:'style',set:'ranger'},{lv:6,t:'enemy'},{lv:6,t:'terrain'},{lv:10,t:'terrain'},{lv:14,t:'enemy'}]},
 rogue:{n:['Ladino','Ladina','Ladine'],hd:8,sv:['DES','INT'],arm:'L',wpn:['simples','crossbow-hand','longsword','rapier','shortsword'],tools:'Ferramentas de ladrão',sk:[4,['acro','atle','enga','intu','inti','inve','perc','atua','pers','pres','furt']],sub:3,subN:'Arquétipo Ladino',prim:['DES'],
  mc:{req:[['DES',13]],arm:'L',wpn:[],skill:[1,['acro','atle','enga','intu','inti','inve','perc','atua','pers','pres','furt']],tools:'Ferramentas de ladrão'},
  gold:[4,4,10],eq:[[['Rapieira'],['Espada curta']],[['Arco curto e aljava com 20 flechas'],['Espada curta']],[['Pacote de assaltante'],['Pacote de explorador de masmorras'],['Pacote de aventureiro']],[['Armadura de couro, duas adagas e ferramentas de ladrão']]],
  f:[[1,'Aptidão','expertise'],[1,'Ataque furtivo (1d6)','ataque furtivo'],[1,'Gíria de ladrão','ladroes|cantagem'],[2,'Ação ardilosa','acao astuta'],[3,'Arquétipo Ladino','arquetipo roguish|arquetipo ladino'],[5,'Esquiva sobrenatural','esquiva incr'],[6,'Aptidão','expertise'],[7,'Evasão','evasao'],[11,'Talento confiável','talento confi'],[14,'Sentido cego','blindsense|sentido cego'],[15,'Mente escorregadia','mente escorreg'],[18,'Elusivo','ilusorio|elusiv'],[20,'Golpe de sorte','golpe de sorte']],
  ch:[{lv:1,t:'expert',n:2,thieves:1},{lv:6,t:'expert',n:2,thieves:1},{lv:10,t:'asi'}]},
 sorcerer:{n:['Feiticeiro','Feiticeira','Feiticeire'],hd:6,sv:['CON','CAR'],arm:'',wpn:['dagger','dart','sling','quarterstaff','crossbow-light'],tools:'',sk:[2,['arca','enga','intu','inti','pers','reli']],sub:1,subN:'Origem de Feitiçaria',prim:['CAR'],
  mc:{req:[['CAR',13]],arm:'',wpn:[]},
  cast:{ab:'CAR',type:'full',list:'Sorcerer',cant:step([[1,4],[4,5],[10,6]]),known:L20([2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15]),start:1},
  gold:[3,4,10],eq:[[['Besta leve e 20 virotes'],['Qualquer arma simples']],[['Bolsa de componentes'],['Foco arcano']],[['Pacote de explorador de masmorras'],['Pacote de aventureiro']],[['Duas adagas']]],
  f:[[1,'Conjuração','conjura'],[1,'Origem de Feitiçaria','origem feit'],[2,'Fonte de magia','fonte de magia'],[3,'Metamagia','metamag'],[20,'Restauração de feitiçaria','restaura']],
  ch:[{lv:3,t:'meta',n:2},{lv:10,t:'meta',n:1},{lv:17,t:'meta',n:1}]},
 warlock:{n:['Bruxo','Bruxa','Bruxe'],hd:8,sv:['SAB','CAR'],arm:'L',wpn:['simples'],tools:'',sk:[2,['arca','enga','hist','inti','inve','natu','reli']],sub:1,subN:'Patrono Transcendental',prim:['CAR'],
  mc:{req:[['CAR',13]],arm:'L',wpn:['simples']},
  cast:{ab:'CAR',type:'pact',list:'Warlock',cant:step([[1,2],[4,3],[10,4]]),known:L20([2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15]),start:1},
  gold:[4,4,10],eq:[[['Besta leve e 20 virotes'],['Qualquer arma simples']],[['Bolsa de componentes'],['Foco arcano']],[['Pacote de estudioso'],['Pacote de explorador de masmorras']],[['Armadura de couro, qualquer arma simples e duas adagas']]],
  f:[[1,'Patrono Transcendental','patrono'],[1,'Magia de pacto','magia do pacto|pacto magic'],[2,'Invocações místicas','invoca'],[3,'Dádiva do pacto','pacto boon|dadiva'],[11,'Arcana mística (6º círculo)','arcano mistico|arcana mistica'],[13,'Arcana mística (7º círculo)','arcano mistico|arcana mistica'],[15,'Arcana mística (8º círculo)','arcano mistico|arcana mistica'],[17,'Arcana mística (9º círculo)','arcano mistico|arcana mistica'],[20,'Mestre místico','eldritch master|mestre mist']],
  ch:[{lv:2,t:'invoc',n:2},{lv:3,t:'pact'},{lv:5,t:'invoc',n:1},{lv:7,t:'invoc',n:1},{lv:9,t:'invoc',n:1},{lv:11,t:'arcanum',c:6},{lv:12,t:'invoc',n:1},{lv:13,t:'arcanum',c:7},{lv:15,t:'invoc',n:1},{lv:15,t:'arcanum',c:8},{lv:17,t:'arcanum',c:9},{lv:18,t:'invoc',n:1}]},
 wizard:{n:['Mago','Maga','Mague'],hd:6,sv:['INT','SAB'],arm:'',wpn:['dagger','dart','sling','quarterstaff','crossbow-light'],tools:'',sk:[2,['arca','hist','intu','inve','medi','reli']],sub:2,subN:'Tradição Arcana',prim:['INT'],
  mc:{req:[['INT',13]],arm:'',wpn:[]},
  cast:{ab:'INT',type:'full',prep:'full',book:true,list:'Wizard',cant:step([[1,3],[4,4],[10,5]]),start:1},
  gold:[4,4,10],eq:[[['Bordão'],['Adaga']],[['Bolsa de componentes'],['Foco arcano']],[['Pacote de estudioso'],['Pacote de aventureiro']],[['Grimório']]],
  f:[[1,'Conjuração','conjura'],[1,'Recuperação arcana','recovery|recupera'],[2,'Tradição Arcana','tradicao arcana'],[18,'Domínio de magia','dominio do feit'],[20,'Assinatura mágica','assinatura']]}
};
/* subclasses que mudam a criação (as demais só mostram o texto do módulo) */
const SUBX={
 'eldritch-knight':{cast:{ab:'INT',type:'third',list:'Wizard',cant:step([[3,2],[10,3]]),known:L20([0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13]),start:3,school:['Abjuração','Evocação'],free:[3,8,14,20]}},
 'arcane-trickster':{cast:{ab:'INT',type:'third',list:'Wizard',cant:step([[3,3],[10,4]]),known:L20([0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13]),start:3,school:['Encantamento','Ilusão'],free:[3,8,14,20],fixed:['mage-hand']}},
 'battle-master':{ch:[{lv:3,t:'maneuver',n:3},{lv:7,t:'maneuver',n:2},{lv:10,t:'maneuver',n:2},{lv:15,t:'maneuver',n:2}]},
 'four-elements':{ch:[{lv:3,t:'discipline',n:1},{lv:6,t:'discipline',n:1},{lv:11,t:'discipline',n:1},{lv:17,t:'discipline',n:1}]},
 'draconic-bloodline':{hpPer:1,natAC:13},
 'hexblade':{wpn:['marciais'],arm:'M S'},
 'lore':{ch:[{lv:6,t:'secrets',n:2}],bonusSkills:3},
 'valor':{arm:'M S',wpn:['marciais']},'swords':{arm:'M',wpn:['scimitar']},
 'life':{arm:'H'},'tempest':{arm:'H',wpn:['marciais']},'war':{arm:'H',wpn:['marciais']},'forge':{arm:'H'},'order':{arm:'H'},'twilight':{arm:'H',wpn:['marciais']},'nature':{arm:'H'},
 'knowledge':{ch:[{lv:1,t:'skillpick',n:2,from:['arca','hist','natu','reli'],expert:1}]}
};
const STYLES=[['Arquearia','Archery',['fighter','ranger']],['Defesa','Defense',['fighter','paladin','ranger']],['Duelismo','Dueling',['fighter','paladin','ranger']],['Combate com armas grandes','Great Weapon Fighting',['fighter','paladin']],['Proteção','Protection',['fighter','paladin']],['Combate com duas armas','Two-Weapon Fighting',['fighter','ranger']],['Combate às cegas','Blind Fighting',['fighter','paladin','ranger']],['Interceptação','Interception',['fighter','paladin']],['Combate com arremesso','Thrown Weapon Fighting',['fighter','ranger']],['Luta desarmada','Unarmed Fighting',['fighter']],['Técnica superior','Superior Technique',['fighter']],['Guerreiro abençoado','Blessed Warrior',['paladin']],['Guerreiro druídico','Druidic Warrior',['ranger']]];
const META=['Magia cuidadosa','Magia distante','Magia potencializada','Magia estendida','Magia elevada','Magia acelerada','Magia sutil','Magia duplicada','Magia buscadora','Magia transmutada'];
const PACTS=['Pacto da corrente','Pacto da lâmina','Pacto do tomo','Pacto do talismã'];
const ENEMIES=['Aberrações','Bestas','Celestiais','Constructos','Dragões','Elementais','Fadas','Corruptores','Gigantes','Monstruosidades','Limos','Plantas','Mortos-vivos','Dois tipos de humanoides'];
const TERRAINS=['Ártico','Litoral','Deserto','Floresta','Pradaria','Montanha','Pântano','Subterrâneo'];
const DRAGONS=[['Azul','elétrico'],['Branco','frio'],['Bronze','elétrico'],['Cobre','ácido'],['Latão','fogo'],['Negro','ácido'],['Ouro','fogo'],['Prata','frio'],['Verde','veneno'],['Vermelho','fogo']];

/* raças: chave = índice do registro original (proveniencia.indice_array_json_base_zero), que não muda quando o texto é corrigido.
   asi: bônus fixos; flex: +2/+1 ou +1/+1/+1 à escolha (Monstros do Multiverso); spells: [nível do personagem, id da magia no módulo Magias, observação] */
const R={
 78:{n:['Draconato','Draconata','Draconate'],asi:{FOR:2,CAR:1},sz:'Médio',sp:9,lang:['Comum','Dracônico'],dragon:1},
 83:{n:['Anão','Anã','Anãe'],asi:{CON:2},sz:'Médio',sp:7.5,dv:18,lang:['Comum','Anão'],wpn:['battleaxe','handaxe','light-hammer','warhammer'],toolPick:[1,['Ferramentas de ferreiro','Suprimentos de cervejeiro','Ferramentas de pedreiro']],
  sub:[{k:'hill',n:['Anão da colina','Anã da colina','Anãe da colina'],asi:{SAB:1},hpPer:1},{k:'mountain',n:['Anão da montanha','Anã da montanha','Anãe da montanha'],asi:{FOR:2},arm:'LM'}]},
 84:{n:['Elfo','Elfa','Elfe'],asi:{DES:2},sz:'Médio',sp:9,dv:18,lang:['Comum','Élfico'],sk:['perc'],
  sub:[{k:'drow',n:['Drow','Drow','Drow'],asi:{CAR:1},dv:36,wpn:['rapier','shortsword','crossbow-hand'],spells:[[1,'dancing-lights'],[3,'faerie-fire','1 vez por descanso longo'],[5,'darkness','1 vez por descanso longo']],spAb:'CAR'},
   {k:'high',n:['Alto elfo','Alta elfa','Alte elfe'],asi:{INT:1},wpn:['longsword','shortsword','shortbow','longbow'],cantrip:['Wizard',1],langPick:1,spAb:'INT'},
   {k:'wood',n:['Elfo da floresta','Elfa da floresta','Elfe da floresta'],asi:{SAB:1},sp:10.5,wpn:['longsword','shortsword','shortbow','longbow']}]},
 87:{n:['Gnomo','Gnoma','Gnome'],asi:{INT:2},sz:'Pequeno',sp:7.5,dv:18,lang:['Comum','Gnômico'],
  sub:[{k:'forest',n:['Gnomo da floresta','Gnoma da floresta','Gnome da floresta'],asi:{DES:1},spells:[[1,'minor-illusion']],spAb:'INT'},{k:'rock',n:['Gnomo das rochas','Gnoma das rochas','Gnome das rochas'],asi:{CON:1},tools:'Ferramentas de funileiro'}]},
 91:{n:['Meio-elfo','Meia-elfa','Meie-elfe'],asi:{CAR:2},pick:{n:2,v:1,not:['CAR']},sz:'Médio',sp:9,dv:18,lang:['Comum','Élfico'],langPick:1,skPick:[2,ALLSK]},
 93:{n:['Meio-orc','Meia-orc','Meie-orc'],asi:{FOR:2,CON:1},sz:'Médio',sp:9,dv:18,lang:['Comum','Orc'],sk:['inti']},
 98:{n:['Halfling','Halfling','Halfling'],asi:{DES:2},sz:'Pequeno',sp:7.5,lang:['Comum','Halfling'],
  sub:[{k:'lightfoot',n:['Pés-leves','Pés-leves','Pés-leves'],asi:{CAR:1}},{k:'stout',n:['Robusto','Robusta','Robuste'],asi:{CON:1}}]},
 100:{n:['Humano','Humana','Humane'],asi:{FOR:1,DES:1,CON:1,INT:1,SAB:1,CAR:1},sz:'Médio',sp:9,lang:['Comum'],langPick:1,
  sub:[{k:'std',n:['Humano','Humana','Humane'],std:1},{k:'variant',n:['Humano variante','Humana variante','Humane variante'],reset:1,pick:{n:2,v:1},skPick:[1,ALLSK],feat:1}]},
 101:{n:['Tiefling','Tiefling','Tiefling'],asi:{CAR:2,INT:1},sz:'Médio',sp:9,dv:18,lang:['Comum','Infernal'],spells:[[1,'thaumaturgy'],[3,'hellish-rebuke','como magia de 2º círculo, 1 vez por descanso longo'],[5,'darkness','1 vez por descanso longo']],spAb:'CAR'},
 104:{n:['Aarakocra','Aarakocra','Aarakocra'],flex:1,sz:'Médio ou Pequeno',sp:9,fly:9,lang:['Comum'],langPick:1,spells:[[3,'gust-of-wind','1 vez por descanso longo']],spAbPick:1},
 105:{n:['Aasimar','Aasimar','Aasimar'],flex:1,sz:'Médio ou Pequeno',sp:9,dv:18,lang:['Comum'],langPick:1,spells:[[1,'light']],spAb:'CAR'},
 106:{n:['Changeling','Changeling','Changeling'],flex:1,sz:'Médio ou Pequeno',sp:9,lang:['Comum'],langPick:1,skPick:[2,['enga','intu','inti','atua','pers']]},
 107:{n:['Gnomo das profundezas','Gnoma das profundezas','Gnome das profundezas'],flex:1,sz:'Pequeno',sp:9,dv:36,lang:['Comum'],langPick:1,spells:[[3,'disguise-self','1 vez por descanso longo'],[5,'nondetection','1 vez por descanso longo']],spAbPick:1},
 108:{n:['Duergar','Duergar','Duergar'],flex:1,sz:'Médio',sp:9,dv:36,lang:['Comum'],langPick:1,spells:[[3,'enlarge-reduce','só aumentar, 1 vez por descanso longo'],[5,'invisibility','1 vez por descanso longo']],spAbPick:1},
 109:{n:['Eladrin','Eladrin','Eladrin'],flex:1,sz:'Médio',sp:9,dv:18,lang:['Comum'],langPick:1,sk:['perc']},
 110:{n:['Fada','Fada','Fada'],flex:1,sz:'Pequeno',sp:9,fly:9,lang:['Comum'],langPick:1,spells:[[1,'druidcraft'],[3,'faerie-fire','1 vez por descanso longo'],[5,'enlarge-reduce','1 vez por descanso longo']],spAbPick:1},
 111:{n:['Firbolg','Firbolg','Firbolg'],flex:1,sz:'Médio',sp:9,lang:['Comum'],langPick:1,spells:[[1,'detect-magic','1 vez por descanso longo'],[1,'disguise-self','1 vez por descanso longo']],spAbPick:1},
 112:{n:['Genasi do ar','Genasi do ar','Genasi do ar'],flex:1,sz:'Médio ou Pequeno',sp:10.5,dv:18,lang:['Comum'],langPick:1,spells:[[1,'shocking-grasp'],[3,'feather-fall','1 vez por descanso longo'],[5,'levitate','1 vez por descanso longo']],spAbPick:1},
 114:{n:['Genasi da terra','Genasi da terra','Genasi da terra'],flex:1,sz:'Médio ou Pequeno',sp:9,dv:18,lang:['Comum'],langPick:1,spells:[[1,'blade-ward'],[5,'pass-without-trace','1 vez por descanso longo']],spAbPick:1},
 113:{n:['Genasi do fogo','Genasi do fogo','Genasi do fogo'],flex:1,sz:'Médio ou Pequeno',sp:9,dv:18,lang:['Comum'],langPick:1,spells:[[1,'produce-flame'],[3,'burning-hands','1 vez por descanso longo'],[5,'flame-blade','1 vez por descanso longo']],spAbPick:1},
 115:{n:['Genasi da água','Genasi da água','Genasi da água'],flex:1,sz:'Médio ou Pequeno',sp:9,swim:9,dv:18,lang:['Comum'],langPick:1,spells:[[1,'acid-splash'],[3,'create-or-destroy-water','1 vez por descanso longo'],[5,'water-walk','1 vez por descanso longo']],spAbPick:1},
 117:{n:['Githyanki','Githyanki','Githyanki'],flex:1,sz:'Médio',sp:9,lang:['Comum'],langPick:1,skPick:[1,ALLSK],spells:[[1,'mage-hand'],[3,'jump','1 vez por descanso longo'],[5,'misty-step','1 vez por descanso longo']],spAbPick:1},
 116:{n:['Githzerai','Githzerai','Githzerai'],flex:1,sz:'Médio',sp:9,lang:['Comum'],langPick:1,spells:[[1,'mage-hand'],[3,'shield','1 vez por descanso longo'],[5,'detect-thoughts','1 vez por descanso longo']],spAbPick:1},
 118:{n:['Golias','Golias','Golias'],flex:1,sz:'Médio',sp:9,lang:['Comum'],langPick:1,sk:['atle']},
 119:{n:['Harengon','Harengon','Harengon'],flex:1,sz:'Médio ou Pequeno',sp:9,lang:['Comum'],langPick:1,sk:['perc']},
 120:{n:['Kenku','Kenku','Kenku'],flex:1,sz:'Médio ou Pequeno',sp:9,lang:['Comum'],langPick:1,skPick:[2,['acro','enga','furt','pres']]},
 121:{n:['Locathah','Locathah','Locathah'],asi:{FOR:2,DES:1},sz:'Médio',sp:9,swim:9,lang:['Aquan','Comum'],sk:['atle','perc'],natAC:12},
 123:{n:['Owlin','Owlin','Owlin'],flex:1,sz:'Médio ou Pequeno',sp:9,fly:9,dv:36,lang:['Comum'],langPick:1,sk:['furt']},
 122:{n:['Sátiro','Sátira','Sátire'],flex:1,sz:'Médio',sp:10.5,lang:['Comum','Silvestre'],sk:['atua','pers'],toolPick:[1,TOOLS.mus]},
 125:{n:['Elfo do mar','Elfa do mar','Elfe do mar'],flex:1,sz:'Médio',sp:9,swim:9,dv:18,lang:['Comum'],langPick:1,sk:['perc']},
 124:{n:['Shadar-kai','Shadar-kai','Shadar-kai'],flex:1,sz:'Médio',sp:9,dv:18,lang:['Comum'],langPick:1,sk:['perc']},
 8:{n:['Tabaxi','Tabaxi','Tabaxi'],flex:1,sz:'Médio ou Pequeno',sp:9,climb:9,dv:18,lang:['Comum'],langPick:1,sk:['perc','furt']},
 11:{n:['Tortle','Tortle','Tortle'],flex:1,sz:'Médio ou Pequeno',sp:9,lang:['Comum'],langPick:1,skPick:[1,['ades','medi','natu','perc','furt','sobr']],natAC:17,noDex:1},
 14:{n:['Tritão','Tritã','Tritãe'],flex:1,sz:'Médio',sp:9,swim:9,dv:18,lang:['Comum'],langPick:1,spells:[[1,'fog-cloud','1 vez por descanso longo'],[3,'gust-of-wind','1 vez por descanso longo'],[5,'wall-of-water','1 vez por descanso longo']],spAbPick:1},
 16:{n:['Verdan','Verdan','Verdan'],asi:{CAR:2,CON:1},sz:'Pequeno',sp:9,lang:['Comum','Goblin'],langPick:1,sk:['pers']}
};

/* antecedentes: chave = endereço de origem (url) + ordem quando há variante.
   sk: perícias; skPick: [n, lista]; tools: texto; toolPick: [n, grupo]; lang: nº de idiomas; gold: PO do pacote; eq: pacote;
   band: faixa econômica (Regras da Casa 07); at: três atributos associados (só usados pelo Conjunto 08) */
const B={
 'acolyte':{n:['Acólito','Acólita','Acólite'],sk:['intu','reli'],lang:2,gold:15,eq:'Símbolo sagrado, livro de orações ou roda de orações, 5 varetas de incenso, vestimentas, roupas comuns',band:'Modesta',at:['INT','SAB','CAR']},
 'anthropologist':{n:['Antropólogo','Antropóloga','Antropólogue'],sk:['intu','reli'],lang:2,gold:10,eq:'Diário de couro, frasco de tinta, pena, roupas de viajante, uma bugiganga',at:['INT','SAB','CAR']},
 'archaeologist':{n:['Arqueólogo','Arqueóloga','Arqueólogue'],sk:['hist','sobr'],toolPick:[1,['Ferramentas de cartógrafo','Ferramentas de navegador']],lang:1,gold:25,eq:'Estojo para mapas ou pergaminhos, lanterna, picareta de mineiro, roupas de viajante, pá, barraca para dois, uma bugiganga',at:['FOR','INT','SAB']},
 'athlete':{n:['Atleta','Atleta','Atleta'],sk:['acro','atle'],tools:'Veículos terrestres',lang:1,gold:10,eq:'Disco de bronze ou bola de couro, amuleto da sorte, roupas de viajante',at:['FOR','DES','CON']},
 'charlatan':{n:['Charlatão','Charlatã','Charlatãe'],sk:['enga','pres'],tools:'Kit de disfarce, kit de falsificação',gold:15,eq:'Roupas finas, kit de disfarce, ferramentas de trapaça',band:'Regular',at:['DES','CON','CAR']},
 'city-watch':{n:['Guarda da cidade','Guarda da cidade','Guarda da cidade'],sk:['atle','intu'],lang:2,gold:10,eq:'Uniforme, trompa, algemas',band:'Regular',at:['FOR','INT','SAB']},
 'clan-crafter':{n:['Artesão do clã','Artesã do clã','Artesãe do clã'],sk:['hist','intu'],toolPick:[1,'art'],lang:1,gold:5,eq:'Ferramentas de artesão, cinzel, roupas de viajante, gema de 10 PO',band:'Estável',at:['FOR','DES','INT']},
 'cloistered-scholar':{n:['Erudito enclausurado','Erudita enclausurada','Erudite enclausurade'],sk:['hist'],skPick:[1,['arca','natu','reli']],lang:2,gold:10,eq:'Vestes de erudito, tinta, pena, faca pequena, livro emprestado',band:'Modesta',at:['INT','SAB','CAR']},
 'courtier':{n:['Cortesão','Cortesã','Cortesãe'],sk:['intu','pers'],lang:2,gold:5,eq:'Roupas finas',at:['INT','SAB','CAR']},
 'criminal':{n:['Criminoso','Criminosa','Criminose'],sk:['enga','furt'],toolPick:[1,'jog'],tools:'Ferramentas de ladrão',gold:15,eq:'Pé de cabra, roupas comuns escuras com capuz',band:'Modesta',at:['DES','CON','INT']},
 'entertainer':{n:['Artista','Artista','Artista'],sk:['acro','atua'],tools:'Kit de disfarce',toolPick:[1,'mus'],gold:15,eq:'Instrumento musical, lembrança de um admirador, fantasia',band:'Regular',at:['FOR','DES','CAR']},
 'faceless':{n:['Sem rosto','Sem rosto','Sem rosto'],sk:['enga','inti'],tools:'Kit de disfarce',lang:1,gold:10,eq:'Kit de disfarce, fantasia, roupas comuns',at:['DES','INT','CAR']},
 'faction-agent':{n:['Agente de facção','Agente de facção','Agente de facção'],sk:['intu'],skPick:[1,['arca','atua','enga','hist','inti','intu','inve','medi','natu','perc','pers','reli','sobr','ades']],lang:2,gold:15,eq:'Insígnia da facção, cópia de um texto da facção, roupas comuns',at:['INT','SAB','CAR']},
 'far-traveler':{n:['Viajante distante','Viajante distante','Viajante distante'],sk:['intu','perc'],toolPick:[1,'mus|jog'],lang:1,gold:5,eq:'Roupas de viajante, instrumento ou jogo, mapas da terra natal, joia de 10 PO',band:'Precária',at:['DES','SAB','CAR']},
 'feylost':{n:['Perdido nas fadas','Perdida nas fadas','Perdide nas fadas'],sk:['enga','sobr'],toolPick:[1,'mus'],lang:1,gold:8,eq:'Instrumento musical, roupas de viajante, três bugigangas',at:['DES','SAB','CAR']},
 'fisher':{n:['Pescador','Pescadora','Pescadore'],sk:['hist','sobr'],lang:1,gold:10,eq:'Rede de pesca, equipamento de pesca, roupas de viajante',at:['FOR','DES','SAB']},
 'folk-hero':{n:['Herói do povo','Heroína do povo','Heroíne do povo'],sk:['ades','sobr'],toolPick:[1,'art'],tools:'Veículos terrestres',gold:10,eq:'Ferramentas de artesão, pá, panela de ferro, roupas comuns',band:'Modesta',at:['FOR','CON','SAB']},
 'giant-foundling':{n:['Criado por gigantes','Criada por gigantes','Criade por gigantes'],sk:['inti','sobr'],langFix:['Gigante'],lang:1,gold:10,eq:'Lasca de pedra, roupas de viajante',at:['FOR','CON','SAB']},
 'guild-artisan':{n:['Artesão da guilda','Artesã da guilda','Artesãe da guilda'],sk:['intu','pers'],toolPick:[1,'art'],lang:1,gold:15,eq:'Ferramentas de artesão, carta de apresentação da guilda, roupas de viajante',band:'Estável',at:['FOR','DES','INT']},
 'haunted-one':{n:['Assombrado','Assombrada','Assombrade'],skPick:[2,['arca','inve','reli','sobr']],lang:2,gold:0.1,eq:'Kit de caçador de monstros, roupas comuns, uma bugiganga especial',at:['CON','SAB','CAR']},
 'hermit':{n:['Eremita','Eremita','Eremita'],sk:['medi','reli'],tools:'Kit de herbalismo',lang:1,gold:5,eq:'Estojo de pergaminhos com anotações, cobertor de inverno, roupas comuns, kit de herbalismo',band:'Precária',at:['CON','SAB','CAR']},
 'house-agent':{n:['Agente de casa','Agente de casa','Agente de casa'],sk:['inve','pers'],toolPick:[2,'art|jog|out'],gold:20,eq:'Roupas finas, anel de sinete, carta de identificação',at:['INT','SAB','CAR']},
 'inheritor':{n:['Herdeiro','Herdeira','Herdeire'],sk:['sobr'],skPick:[1,['arca','hist','reli']],toolPick:[1,'mus|jog'],lang:1,gold:15,eq:'Herança, roupas de viajante, ferramenta escolhida',at:['CON','INT','SAB']},
 'investigator':{n:['Investigador','Investigadora','Investigadore'],skPick:[2,['intu','inve','perc']],tools:'Kit de disfarce, ferramentas de ladrão',gold:10,eq:'Lupa, evidência de um caso antigo, roupas comuns',at:['DES','INT','SAB']},
 'knight-of-the-order':{n:['Cavaleiro da ordem','Cavaleira da ordem','Cavaleire da ordem'],sk:['pers'],skPick:[1,['arca','hist','natu','reli']],toolPick:[1,'mus|jog'],lang:1,gold:10,eq:'Roupas de viajante, selo ou estandarte da ordem',at:['FOR','SAB','CAR']},
 'marine':{n:['Fuzileiro naval','Fuzileira naval','Fuzileire naval'],sk:['atle','sobr'],tools:'Veículos aquáticos, veículos terrestres',gold:10,eq:'Adaga de um oficial, ferramenta de boa sorte, roupas de viajante',at:['FOR','DES','CON']},
 'mercenary-veteran':{n:['Veterano mercenário','Veterana mercenária','Veterane mercenárie'],sk:['atle','pers'],toolPick:[1,'jog'],tools:'Veículos terrestres',gold:10,eq:'Uniforme da companhia, insígnia de patente, jogo, roupas comuns',band:'Regular',at:['FOR','CON','CAR']},
 'noble':{n:['Nobre','Nobre','Nobre'],sk:['hist','pers'],toolPick:[1,'jog'],lang:1,gold:25,eq:'Roupas finas, anel de sinete, pergaminho de linhagem',band:'Privilegiada',at:['FOR','INT','CAR']},
 'guide':{n:['Guia','Guia','Guia'],sk:['furt','sobr'],tools:'Ferramentas de cartógrafo',gold:3,eq:'Arco curto, 20 flechas, aljava, ferramentas de cartógrafo, saco de dormir, barraca, roupas de viajante',band:'Modesta',at:['DES','CON','SAB']},
 'outlander':{n:['Forasteiro','Forasteira','Forasteire'],sk:['atle','sobr'],toolPick:[1,'mus'],lang:1,gold:10,eq:'Bordão, armadilha de caça, troféu de um animal, roupas de viajante',band:'Modesta',at:['FOR','CON','SAB']},
 'rewarded':{n:['Recompensado','Recompensada','Recompensade'],sk:['intu','pers'],toolPick:[1,'jog|art'],lang:1,gold:15,eq:'Garrafa de tinta, pena, roupas finas, carta de recomendação',at:['SAB','CAR','INT']},
 'ruined':{n:['Arruinado','Arruinada','Arruinade'],sk:['furt','sobr'],toolPick:[1,'jog'],lang:1,gold:5,eq:'Faca, conjunto de jogo, roupas comuns, uma bugiganga de valor sentimental',at:['FOR','CON','SAB']},
 'rune-carver':{n:['Entalhador de runas','Entalhadora de runas','Entalhadore de runas'],sk:['hist','perc'],toolPick:[1,'art'],langFix:['Gigante'],gold:10,eq:'Ferramentas de artesão, pequena faca, roupas comuns',at:['FOR','INT','SAB']},
 'sage':{n:['Sábio','Sábia','Sábie'],sk:['arca','hist'],lang:2,gold:10,eq:'Frasco de tinta, pena, faca pequena, carta de um colega morto, roupas comuns',band:'Modesta',at:['CON','INT','SAB']},
 'sailor':{n:['Marinheiro','Marinheira','Marinheire'],sk:['atle','perc'],tools:'Ferramentas de navegador, veículos aquáticos',gold:10,eq:'Malagueta, 15 m de corda de seda, amuleto da sorte, roupas comuns',band:'Regular',at:['FOR','DES','SAB']},
 'shipwright':{n:['Carpinteiro naval','Carpinteira naval','Carpinteire naval'],sk:['hist','perc'],tools:'Ferramentas de carpinteiro, veículos aquáticos',gold:10,eq:'Ferramentas de carpinteiro, livro de projetos, roupas de viajante',band:'Estável',at:['FOR','DES','INT']},
 'smuggler':{n:['Contrabandista','Contrabandista','Contrabandista'],sk:['atle','enga'],tools:'Veículos aquáticos',gold:15,eq:'Casaco de couro, roupas comuns',at:['DES','CON','CAR']},
 'soldier':{n:['Soldado','Soldada','Soldade'],sk:['atle','inti'],toolPick:[1,'jog'],tools:'Veículos terrestres',gold:10,eq:'Insígnia de patente, troféu de um inimigo, jogo de dados ou baralho, roupas comuns',band:'Regular',at:['FOR','DES','CON']},
 'urban-bounty-hunter':{n:['Caçador de recompensas urbano','Caçadora de recompensas urbana','Caçadore de recompensas urbane'],skPick:[2,['enga','intu','pers','furt']],toolPick:[2,'jog|mus|out'],gold:20,eq:'Roupas adequadas aos seus deveres',at:['DES','SAB','CAR']},
 'urchin':{n:['Órfão','Órfã','Órfãe'],sk:['pres','furt'],tools:'Kit de disfarce, ferramentas de ladrão',gold:10,eq:'Faca pequena, mapa da cidade natal, rato de estimação, lembrança dos pais, roupas comuns',band:'Precária',at:['DES','CON','SAB']},
 'uthgardt-tribe-member':{n:['Membro de tribo Uthgardt','Membro de tribo Uthgardt','Membro de tribo Uthgardt'],sk:['atle','sobr'],toolPick:[1,'mus|art'],lang:1,gold:10,eq:'Armadilha de caça, amuleto totêmico, roupas de viajante',at:['FOR','CON','SAB']},
 'waterdhavian-noble':{n:['Nobre de Águas Profundas','Nobre de Águas Profundas','Nobre de Águas Profundas'],sk:['hist','pers'],toolPick:[1,'jog|mus'],lang:1,gold:20,eq:'Roupas finas, anel de sinete, garrafa de vinho fino',band:'Privilegiada',at:['FOR','INT','CAR']},
 'witchlight-hand':{n:['Ajudante do Witchlight','Ajudante do Witchlight','Ajudante do Witchlight'],sk:['atua'],skPick:[1,['enga','pres']],tools:'Kit de disfarce',toolPick:[1,'mus|jog'],lang:1,gold:8,eq:'Fantasia, instrumento ou jogo, roupas comuns',at:['DES','SAB','CAR']},
 /* variantes (mesmo endereço do antecedente principal) */
 'entertainer#toc1':{n:['Gladiador','Gladiadora','Gladiadore'],base:'entertainer'},
 'guild-artisan#toc1':{n:['Mercador da guilda','Mercadora da guilda','Mercadore da guilda'],base:'guild-artisan',band:'Próspera',toolPick:[1,['Ferramentas de navegador']]},
 'city-watch#toc1':{n:['Investigador urbano','Investigadora urbana','Investigadore urbane'],base:'city-watch',sk:['intu','inve']},
 'noble#toc1':{n:['Cavaleiro','Cavaleira','Cavaleire'],base:'noble'},
 'sailor#toc1':{n:['Pirata','Pirata','Pirata'],base:'sailor'},
 'criminal#toc1':{n:['Espião','Espiã','Espiãe'],base:'criminal'}
};
/* talentos: chave = endereço do módulo (feat:...). asi: atributos possíveis para +1; pre: pré-requisitos estruturados */
const F={
 'aberrant-dragonmark':{asi:['CON']},'actor':{asi:['CAR']},'alert':{origin:1},'artificer-initiate':{spells:{list:'Artificer',cant:1,lv1:1}},'athlete':{asi:['FOR','DES']},
 'cartomancer':{pre:{cast:1}},'charger':{},'chef':{asi:['CON','SAB']},'crossbow-expert':{},'crusher':{asi:['FOR','CON']},'defensive-duelist':{pre:{ab:[['DES',13]]}},
 'dual-wielder':{},'dungeon-delver':{},'durable':{asi:['CON']},'eldritch-adept':{pre:{cast:1}},'elemental-adept':{pre:{cast:1}},
 'ember-of-the-fire-giant':{asi:['FOR','CON','SAB'],pre:{lv:4,feat:'strike-of-the-giants'}},'fey-touched':{asi:['INT','SAB','CAR'],spells:{fixed:['misty-step'],lv1:1,schools:['Adivinhação','Encantamento']}},
 'fighting-initiate':{pre:{martial:1}},'fury-of-the-frost-giant':{asi:['FOR','CON','SAB'],pre:{lv:4,feat:'strike-of-the-giants'}},'gift-of-the-chromatic-dragon':{},'gift-of-the-gem-dragon':{asi:['INT','SAB','CAR']},'gift-of-the-metallic-dragon':{},
 'grappler':{pre:{ab:[['FOR',13]]}},'great-weapon-master':{},'guile-of-the-cloud-giant':{asi:['FOR','CON','CAR'],pre:{lv:4,feat:'strike-of-the-giants'}},'gunner':{asi:['DES']},'healer':{origin:1},
 'heavily-armored':{asi:['FOR'],pre:{arm:'M'},grant:{arm:'H'}},'heavy-armor-master':{asi:['FOR'],pre:{arm:'H'}},'inspiring-leader':{pre:{ab:[['CAR',13]]}},'keen-mind':{asi:['INT']},
 'keenness-of-the-stone-giant':{asi:['FOR','CON','SAB'],pre:{lv:4,feat:'strike-of-the-giants'}},'lightly-armored':{asi:['FOR','DES'],grant:{arm:'L'}},'linguist':{asi:['INT'],langPick:3},'lucky':{origin:1},
 'mage-slayer':{},'magic-initiate':{origin:1,spells:{lists:['Bard','Cleric','Druid','Sorcerer','Warlock','Wizard'],cant:2,lv1:1}},'martial-adept':{},'medium-armor-master':{pre:{arm:'M'}},
 'metamagic-adept':{pre:{cast:1}},'mobile':{},'moderately-armored':{asi:['FOR','DES'],pre:{arm:'L'},grant:{arm:'MS'}},'mounted-combatant':{},'observant':{asi:['INT','SAB']},
 'piercer':{asi:['FOR','DES']},'poisoner':{},'polearm-master':{},'resilient':{asi:AB,save:1},'ritual-caster':{pre:{ab:[['INT',13]],alt:[['SAB',13]]}},'rune-shaper':{},
 'savage-attacker':{origin:1},'sentinel':{},'shadow-touched':{asi:['INT','SAB','CAR'],spells:{fixed:['invisibility'],lv1:1,schools:['Ilusão','Necromancia']}},'sharpshooter':{},'shield-master':{},
 'skill-expert':{asi:AB,skPick:1,expert:1},'skilled':{origin:1,skPick:3},'skulker':{pre:{ab:[['DES',13]]}},'slasher':{asi:['FOR','DES']},'soul-of-the-storm-giant':{asi:['FOR','CON','SAB'],pre:{lv:4,feat:'strike-of-the-giants'}},
 'spell-sniper':{pre:{cast:1}},'strike-of-the-giants':{pre:{martial:1}},'tavern-brawler':{origin:1,asi:['FOR','CON']},'telekinetic':{asi:['INT','SAB','CAR']},'telepathic':{asi:['INT','SAB','CAR']},
 'tough':{origin:1,hpPer:2},'vigor-of-the-hill-giant':{asi:['FOR','CON','SAB'],pre:{lv:4,feat:'strike-of-the-giants'}},'war-caster':{pre:{cast:1}},'weapon-master':{asi:['FOR','DES']}
};
/* talentos raciais (módulo Talentos raciais, publicados): raça exigida (chaves de R e sub-raças) */
const FR={
 'bountiful-luck':{race:[98]},'dragon-fear':{race:[78],asi:['FOR','CON','CAR']},'dragon-hide':{race:[78],asi:['FOR','CON','CAR']},'dwarven-resilience':{race:[83],asi:['CON']},
 'drow-high-magic':{sub:['84:drow']},'elven-accuracy':{race:[84,91,109,125,124],asi:['DES','INT','SAB','CAR']},'fade-away':{race:[87,107],asi:['DES','INT']},
 'fey-teleportation':{sub:['84:high'],asi:['INT','CAR']},'flames-of-phlegethos':{race:[101],asi:['INT','CAR']},'infernal-constitution':{race:[101],asi:['CON']},
 'orcish-fury':{race:[93],asi:['FOR','CON']},'prodigy':{race:[91,93,100]},'revenant-blade':{race:[84,109,125,124],asi:['FOR','DES']},'second-chance':{race:[98],asi:['DES','CON','CAR']},
 'squat-nimbleness':{race:[83,87,98,107,108],asi:['FOR','DES']},'svirfneblin-magic':{race:[107]},'wood-elf-magic':{sub:['84:wood']}
};
/* Regras da Casa (soberanas): tudo o que a criação aplica primeiro.
   prog: Conjunto 05 (progressão universal por nível total); base: Conjunto 06; riqueza: Conjunto 07 */
const HOUSE={
 featLv:[1,3,6,9,12,15,18],plusLv:[4,8,12,16,20],
 base:{min:10,max:18,cases:[[0,0,72],[1,0,73],[2,0,74],[0,1,74]]},
 bands:{'Precária':.9,'Modesta':.95,'Regular':1,'Estável':1.05,'Próspera':1.1,'Privilegiada':1.15},
 wealth:[0,0,25,75,150,650,1250,2000,3000,4000,5000,6500,8500,11000,13500,16000,18750,21500,24000,27000,30000],
 bgGold:50,commonOnlyIfNative:true,origins:['alert','healer','lucky','magic-initiate','savage-attacker','skilled','tavern-brawler','tough']
};
/* nomes em português para itens cujo nome no módulo ficou em inglês ou mal traduzido (talentos, armas, armaduras) */
const NM={"f": {"aberrant-dragonmark": "Marca de dragão aberrante", "actor": "Ator", "artificer-initiate": "Iniciado artífice", "cartomancer": "Cartomante", "charger": "Investida", "crusher": "Esmagador", "dual-wielder": "Combatente com duas armas", "dungeon-delver": "Explorador de masmorras", "eldritch-adept": "Adepto sobrenatural", "ember-of-the-fire-giant": "Brasa do gigante do fogo", "fey-touched": "Tocado pelas fadas", "fighting-initiate": "Iniciado em combate", "fury-of-the-frost-giant": "Fúria do gigante do gelo", "gift-of-the-chromatic-dragon": "Dádiva do dragão cromático", "gift-of-the-gem-dragon": "Dádiva do dragão de gema", "gift-of-the-metallic-dragon": "Dádiva do dragão metálico", "grappler": "Agarrador", "great-weapon-master": "Mestre em armas grandes", "guile-of-the-cloud-giant": "Astúcia do gigante das nuvens", "gunner": "Atirador com armas de fogo", "healer": "Curandeiro", "heavily-armored": "Treinado em armadura pesada", "heavy-armor-master": "Mestre em armadura pesada", "keenness-of-the-stone-giant": "Perspicácia do gigante de pedra", "lightly-armored": "Treinado em armadura leve", "lucky": "Sortudo", "mage-slayer": "Assassino de magos", "magic-initiate": "Iniciado em magia", "medium-armor-master": "Mestre em armadura média", "moderately-armored": "Treinado em armadura média", "observant": "Observador", "piercer": "Perfurador", "polearm-master": "Mestre em armas de haste", "ritual-caster": "Conjurador ritualista", "rune-shaper": "Moldador de runas", "shadow-touched": "Tocado pelas sombras", "sharpshooter": "Atirador de elite", "shield-master": "Mestre em escudos", "skill-expert": "Especialista em perícias", "skilled": "Habilidoso", "skulker": "Furtivo", "slasher": "Retalhador", "soul-of-the-storm-giant": "Alma do gigante da tempestade", "spell-sniper": "Atirador de magias", "strike-of-the-giants": "Golpe dos gigantes", "tavern-brawler": "Brigão de taverna", "telekinetic": "Telecinético", "telepathic": "Telepático", "tough": "Robusto", "vigor-of-the-hill-giant": "Vigor do gigante da colina", "war-caster": "Conjurador de guerra", "weapon-master": "Mestre em armas", "r:dragon-fear": "Medo dracônico", "r:dragon-hide": "Couro de dragão", "r:dwarven-resilience": "Fortitude anã", "r:drow-high-magic": "Alta magia Drow", "r:elven-accuracy": "Precisão élfica", "r:fade-away": "Desvanecer", "r:fey-teleportation": "Teleporte feérico", "r:flames-of-phlegethos": "Chamas de Flegetonte", "r:infernal-constitution": "Constituição infernal", "r:orcish-fury": "Fúria órquica", "r:revenant-blade": "Lâmina revenante", "r:squat-nimbleness": "Agilidade atarracada", "r:svirfneblin-magic": "Magia Svirfneblin", "r:wood-elf-magic": "Magia dos elfos da floresta"}, "w": {"club": "Clava", "dagger": "Adaga", "greatclub": "Clava grande", "handaxe": "Machadinha", "javelin": "Azagaia", "mace": "Maça", "quarterstaff": "Bordão", "sickle": "Foice curta", "crossbow-light": "Besta leve", "glaive": "Glaive", "greataxe": "Machado grande", "lance": "Lança de montaria", "maul": "Malho", "morningstar": "Maça estrela", "rapier": "Rapieira", "war-pick": "Picareta de guerra", "crossbow-hand": "Besta de mão", "crossbow-heavy": "Besta pesada", "net": "Rede"}, "a": {"L0": "Acolchoada", "L2": "Couro batido", "M3": "Gibão de peles", "M4": "Camisão de malha", "M5": "Brunea", "M6": "Armadura com espinhos", "M8": "Meia-armadura", "H9": "Cota de anéis", "H10": "Cota de malha", "H11": "Cota de talas", "H12": "Armadura de placas"}};
/* Em inglês os nomes vêm dos módulos de regras/en; os nomes corrigidos acima são só do português. */
if(window.I18N&&I18N.en)for(const k in NM)NM[k]={};
window.CRD={AB,ABN,SK,ALLSK,TOOLS,LANGS,FULL,C,SUBX,STYLES,META,PACTS,ENEMIES,TERRAINS,DRAGONS,R,B,F,FR,HOUSE,NM};
})();
