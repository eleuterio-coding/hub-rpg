import {test} from 'node:test';import assert from 'node:assert';import {createRequire} from 'node:module';
const P=createRequire(import.meta.url)('../po.js');
test('preços em moedas antigas viram PO inteira, em lote',()=>{
 for(const[a,b,en]of[['5 PC','1 PO por 20'],['2 PP','1 PO por 5'],['15 PP','3 PO por 2'],['10 PL','100 PO'],['1 PP por dia','1 PO por 10 dias'],['2 CP','1 GP per 50',true],['4 jogadores PCs','4 jogadores PCs']])assert.equal(P.txt(a,!!en),b)});
test('valor por unidade não muda',()=>{assert.equal(P.valor('1 PO por 20'),.05);assert.equal(P.valor('1,500 GP'),1500);assert.equal(P.valor('1.500 PO'),1500);assert.deepEqual(P.lote(.01),{n:100,p:1})});
test('aluguel é metade do preço, para cima; arreios, ração e estábulo ficam de fora',()=>{
 assert.equal(P.aluguel('Cavalo de Montaria','Montarias e Outros Animais','75 PO'),'38 PO');
 assert.equal(P.aluguel('Carroça','Arreios, Tração e Veículos Puxados','15 PO'),'8 PO');
 assert.equal(P.aluguel('Galé','Veículos Aéreos e Aquáticos','30.000 PO'),'15.000 PO');
 assert.equal(P.aluguel('Estábulo (por dia)','Arreios, Tração e Veículos Puxados','1 PO por 2'),'');
 assert.equal(P.aluguel('Sela Militar','Selas','20 PO'),'')});
