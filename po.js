/* Só Peça de Ouro no hub (Regra da Casa, pedido do Rafael, 2026-12-29): não há cobre, prata, electro nem platina.
   O que valeria menos de 1 PO é vendido em lote por um número inteiro de PO, sem mudar o preço de cada unidade.
   Os textos guardados não são regravados: a conversão acontece quando eles são lidos. */
(function(){
const PT={pc:.01,pp:.1,pe:.5,pl:10},ENG={cp:.01,sp:.1,ep:.5,pp:10};
const METAL={cobre:.01,prata:.1,electro:.5,eletro:.5,platina:10,copper:.01,silver:.1,electrum:.5,platinum:10};
const PLURAL={dia:'dias',noite:'noites',semana:'semanas','mês':'meses',milha:'milhas',refeição:'refeições',day:'days',night:'nights',week:'weeks',month:'months',mile:'miles',meal:'meals'};
const r4=v=>Math.round(v*1e4)/1e4;
/* {n: quantas unidades vêm no lote, p: quantas PO custa o lote} */
function lote(v){v=+v||0;if(v<=0||Math.abs(v-Math.round(v))<1e-6)return{n:1,p:Math.round(v)};
 if(v<1){const n=Math.max(1,Math.round(1/v));return{n,p:1}}
 for(let n=2;n<=10;n++)if(Math.abs(v*n-Math.round(v*n))<1e-6)return{n,p:Math.round(v*n)};return{n:1,p:Math.ceil(v)}}
const num=(s,en)=>+String(s).replace(en?/,/g:/\./g,'').replace(',','.');
const fmt=(v,en)=>Math.round(v).toLocaleString(en?'en-US':'pt-BR');
function frase(v,en,porque){const{n,p}=lote(r4(v)),u=en?'GP':'PO';
 if(n===1)return fmt(p,en)+' '+u+(porque?porque[0]:'');
 const nome=porque&&PLURAL[porque[2].toLowerCase()];
 return`${fmt(p,en)} ${u} ${en?'per':'por'} ${fmt(n,en)}${nome?' '+nome:porque?porque[0]:''}`}
const DICA=/PC|PP|PE|PL|CP|SP|EP|cp|sp|ep|pp|cobre|prata|platin|elec?tro|copper|silver|platinum/;
const POR='((?:\\s+(?:por|per)\\s+|\\s*\\/\\s*)([Dd]ia|noite|semana|mês|milha|refeição|[Dd]ay|night|week|month|mile|meal)(?![a-zà-ú]))?';
const RE={};
for(const[l,en]of[['pt',false],['en',true]]){const N=en?'\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?':'\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d+(?:,\\d+)?';
 const U=en?'CP|SP|EP|PP|cp|sp|ep|pp':'PC|PP|PE|PL';
 RE[l]={sigla:new RegExp(`(?<![\\d.,])(${N})(\\s*(?:[–-]|a|to)\\s*(${N}))?\\s?(${U})(?![A-Za-zÀ-ú])${POR}`,'g'),
  metal:new RegExp(en?`(?<![\\d.,])(${N})\\s+(copper|silver|electrum|platinum)\\s+(?:pieces?|coins?)${POR}`:`(?<![\\d.,])(${N})\\s+(?:peças?|moedas?)\\s+de\\s+(cobre|prata|electro|eletro|platina)${POR}`,'gi')}}
function txt(s,en){if(typeof s!=='string'||!DICA.test(s))return s;if(en===undefined)en=/\d\s?(GP|gp|SP|CP|EP)\b|\b(copper|silver|platinum) (piece|coin)/.test(s);
 const R=RE[en?'en':'pt'],T=en?ENG:PT;
 return s
  /* preço por distância: o lote cobre o percurso inteiro */
  .replace(/(\d+)\s?(PC|CP|cp)\s+(a cada|per)\s+1[.,]6 km/g,(m,a,u,k)=>{const l=lote(a*.01);return l.p+(en?' GP':' PO')+' '+k+' '+fmt(Math.round(l.n*16)/10,en)+' km'})
  /* quadros de abreviaturas e de câmbio: as moedas que não existem mais saem */
  .replace(/\b(PC|PE|PL|PP|CP|EP|SP)\s*\|\s*(Peças?\(s\) de (Cobre|Electro|Platina|Prata)|(Copper|Electrum|Platinum|Silver) Piece\(s\))/g,' | ')
  .replace(R.sigla,(m,a,faixa,b,u,pq,pqn)=>{const f=T[u.toLowerCase()],porque=pq?[pq,null,pqn]:null;
   if(faixa){const x=Math.max(1,Math.ceil(r4(num(a,en)*f))),y=Math.max(1,Math.ceil(r4(num(b,en)*f)));return(x===y?fmt(x,en):fmt(x,en)+'–'+fmt(y,en))+(en?' GP':' PO')+(pq||'')}
   return frase(num(a,en)*f,en,porque)})
  .replace(R.metal,(m,a,metal,pq,pqn)=>frase(num(a,en)*METAL[metal.toLowerCase()],en,pq?[pq,null,pqn]:null))}
/* aplica em tudo o que veio do banco ou dos arquivos de regras; o que está sob "en" é texto em inglês */
function deep(o,en){if(typeof o==='string')return txt(o,en);if(Array.isArray(o))return o.map(x=>deep(x,en));
 if(o&&typeof o==='object'&&(Object.getPrototypeOf(o)===null||o.constructor&&o.constructor.name==='Object')){const r={};for(const k in o)r[k]=deep(o[k],k==='en'?true:en);return r}return o}
/* "1 PO por 20" vale 0,05 por unidade */
function valor(s){const m=String(s||'').match(/(\d[\d.,]*)\s*(PO|GP)(?:\s+(?:por|per)\s+(\d[\d.,]*))?/i);if(!m)return 0;
 const n=x=>+x.replace(/[.,](?=\d{3}\b)/g,'').replace(',','.');return n(m[1])/(m[3]?n(m[3]):1)}
/* Regra da Casa 12: aluguel é metade do preço de compra, arredondado para cima. Arreios, selas, bardas, ração e estábulo não se alugam. */
function aluguel(nome,tipo,custo,en){if(!/animais|animals|a[eé]reos|aqu[aá]ticos|airborne|waterborne|puxados|drawn/i.test(tipo)||/por dia|per day/i.test(nome))return'';
 const v=valor(custo);return v>0?fmt(Math.ceil(r4(v/2)),en)+(en?' GP':' PO'):''}
const api={lote,txt,deep,valor,aluguel};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.PO=api;
})();
