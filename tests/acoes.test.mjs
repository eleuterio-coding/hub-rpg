import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const window={CR:{featureN:n=>n,feats:()=>({sentinel:{name:'Sentinela',md:'Você pode fazer um Ataque de Oportunidade.'},interception:{name:'Interceptação',md:'Você pode usar sua Reação para reduzir o dano.'},x:{name:'X',md:'A magia e a Reação usadas são desperdiçadas.'}}),
 featsOf:()=>[{f:{id:'sentinel'}},{f:{id:'interception'}},{f:{id:'x'}}],speciesOf:()=>({md:'texto\n**Resistência da Pedra.** Quando sofrer dano, pode usar uma Reação.\n**Passo.** Como uma Ação Bônus, você se teletransporta.'})}};
vm.runInContext(readFileSync(new URL('../acoes.js',import.meta.url),'utf8'),vm.createContext({window}));
test('talentos e raça aparecem na coluna certa',()=>{const a=window.CR.acoes({});assert.deepEqual([...a.R.map(x=>x.n)],['Sentinela','Interceptação','Resistência da Pedra']);assert.deepEqual([...a.B.map(x=>x.n)],['Passo'])});
test('inglês também é reconhecido',()=>{assert.deepEqual([...window.CR.acoes.tipos('As a Bonus Action, you can; or take a Reaction.')],['B','R'])});
test('cada ação vem com a descrição',()=>{const d=window.CR.acoes({}).R;assert.match(d[0].d,/Ataque de Oportunidade/);assert.equal(d[2].d,'Quando sofrer dano, pode usar uma Reação.')});
test('item mágico em uso e \u201cwith a Bonus Action\u201d também contam',()=>{window.CR.magicFx=()=>({ativos:[{n:'Botas',m:{md:'Você pode usar uma Ação Bônus para estalar os calcanhares.'}}]});assert.ok(window.CR.acoes({}).B.some(x=>x.n==='Botas'&&x.de==='item mágico'));assert.deepEqual([...window.CR.acoes.tipos('with a Bonus Action')],['B']);delete window.CR.magicFx});
test('só a linhagem escolhida aparece nos traços',()=>{
 window.CR.race=()=>({r:{sub:[{k:'forest',n:['Gnomo da floresta'],en:'Forest Gnome'},{k:'rock',n:['Gnomo das rochas'],en:'Rock Gnome'}]}});
 const md='**Linhagem Gnômica.** Escolha:\n- \n**Gnomo da Floresta.** Ilusão.\n- **Gnomo das Rochas.** Use uma Ação Bônus.\n#### Tipos\n**Outro.** x';
 const t=window.CR.daLinhagem({sub:'forest'},md);
 assert.match(t,/Floresta/);assert.doesNotMatch(t,/Rochas|Outro/);
});
