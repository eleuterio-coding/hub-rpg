/* Idioma das regras (Biblioteca e criação de personagens e NPCs). O resto do site é sempre em português.
   Português é o padrão; inglês é a outra opção (Configurações ou o seletor no alto dessas páginas).
   Biblioteca: na versão English a página inteira fica em inglês; o resto do site é em português.
   Criação: as telas também são traduzidas, pelo dicionário de i18n-en.js (texto exato, {n} = números, e alguns padrões). */
(function(){
'use strict';
const LANGS=['en','pt'];
let lang='pt';
try{const s=localStorage.getItem('rpg.lang');if(LANGS.includes(s))lang=s}catch(e){}
const I=window.I18N={LANGS,lang};
I.en=lang==='en';
I.loc='pt-BR';
I.switchHtml=()=>`<div class="lsw rgl" data-noi18n><span>${I.en?'Rules language':'Idioma das regras'}</span>${LANGS.map(l=>`<button type="button" class="sm${l===lang?' on':''}" data-lang="${l}" aria-pressed="${l===lang}">${l==='en'?'English':'Português'}</button>`).join('')}</div>`;
I.set=function(l){if(!LANGS.includes(l))return;try{localStorage.setItem('rpg.lang',l)}catch(e){}if(l!==lang)location.reload()};

/* ---------- regras: arquivo em português -> arquivo em inglês ---------- */
const FILES={'regras-da-casa':'house-rules','equipamentos-de-aventura':'adventuring-gear','regras-srd':'srd-rules','idiomas':'languages','despesas':'expenses','ferramentas':'tools'};
I.FILES=FILES;
I.ruleUrl=f=>I.en&&FILES[f]?'regras/en/'+FILES[f]+'.json':'regras/pt/'+f+'.json';

/* ---------- sistema métrico (mesmas contas dos arquivos em português: 1,5 m a cada 5 pés) ---------- */
const WORDS={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,hundred:100};
const num=s=>{s=String(s).toLowerCase();return s in WORDS?WORDS[s]:parseFloat(s.replace(/,/g,''))};
/* métrico arredondado: uma casa, inteiro a partir de 100 (pedido do Rafael) */
const fmt=v=>{const r=v>=100?Math.round(v):v>=0.1?Math.round(v*10+1e-9)/10:Math.round(v*1000)/1000;return r.toLocaleString('en-GB',{maximumFractionDigits:3})};
const N="(\\d[\\d,]*(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|sixty|hundred)";
const RX=[
 [/\b(\d+) (\d)\/(\d)(?=[ -]?(?:lbs?|pounds?|gallons?|pints?|quarts?|ounces?|miles?|inch|feet|foot|ft))/gi,(m,n,a,b)=>String(+n+a/b)],
 [/(^|[^\d\/.])(\d)\/(\d)(?=[ -]?(?:lbs?|pounds?|gallons?|pints?|quarts?|ounces?|miles?|inch))/gi,(m,p,a,b)=>p+(+a/+b)],
 [/\b(every|each) foot of movement\b/gi,'$1 meter of movement'],[/\b1 extra foot\b/gi,'1 extra meter'],[/\b(\d+) extra feet\b/gi,'$1 extra meters'],
 [/(\d+)½(?=[ -]?(?:lbs?|pounds?|pints?|quarts?|gallons?|ounces?|feet|foot|miles?|inch))/gi,'$1.5'],
 [/\b(?:half a|one-half of a|one-half) cubic (?:foot|feet)\b/gi,()=>fmt(0.5*0.027)+' m³'],
 [/\bone-(third|fourth|quarter|fifth|tenth) of a cubic foot\b/gi,(m,a)=>fmt(0.027/{third:3,fourth:4,quarter:4,fifth:5,tenth:10}[a.toLowerCase()])+' m³'],
 // volumes pequenos; "ounce" só é volume em recipientes (frasco, garrafa); no resto é peso
 [new RegExp('\\b'+N+'\\s?pints?(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.473)+' L'],
 [new RegExp('\\b'+N+'-pint(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.473)+'-liter'],
 [new RegExp('\\b'+N+'\\s?quarts?(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.946)+' L'],
 [new RegExp('\\b'+N+'-ounce(?= (?:bottle|vial|flask|jar|potion|dose))','gi'),(m,a)=>Math.round(num(a)*29.57)+'-milliliter'],
 [new RegExp('\\bholds up to '+N+'\\s?ounces?(?![a-z])','gi'),(m,a)=>m.slice(0,12)+Math.round(num(a)*29.57)+' mL'],
 [new RegExp('\\b'+N+'\\s?(?:fluid ounces?|fl\\.? ?oz\\.?)(?![a-z])','gi'),(m,a)=>Math.round(num(a)*29.57)+' mL'],
 [new RegExp('\\b'+N+'-ounce(?![a-z])','gi'),(m,a)=>Math.round(num(a)*28.35)+'-gram'],
 [new RegExp('\\b'+N+'\\s?(?:ounces?|oz\\.?)(?![a-z])','gi'),(m,a)=>Math.round(num(a)*28.35)+' g'],
 [new RegExp('\\b'+N+' pounds?(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.4536)+' kg'],
  // textos já gravados pela metade ("4-2.1 m"): o primeiro número ainda está em pés quando é maior que o segundo
 [/(?<![\d.,])\b(\d+)([-‐-―−])(\d+(?:\.\d+)?) m\b/g,(x,a,d,b)=>+a>+b?fmt(a*0.3)+d+b+' m':x],
 [/\bin meters equal to 10 times your level\b/g,'in meters equal to 3 times your level'],
// faixas ("4-7 feet"): converte os dois números
 [new RegExp('\\b(\\d[\\d,]*)\\s*([-‐-―−])\\s*(\\d[\\d,]*)\\s?(?:feet|foot|ft\\.?)(?![a-z])','gi'),(m,a,d,b)=>fmt(num(a)*0.3)+d+fmt(num(b)*0.3)+' m'],
 // faixas por extenso ("5 to 20 feet") e o caso já gravado pela metade no Gate
 [/\b(\d[\d,]*) (to|or) (\d[\d,]*)\s?(?:feet|foot|ft\.?)(?![a-z])/gi,(m,a,w,b)=>fmt(num(a)*0.3)+' '+w+' '+fmt(num(b)*0.3)+' m'],
 [/\b5 to 6 m in diameter\b/g,'1.5 to 6 m in diameter'],
 [/\bin feet equal to (\d+) times\b/gi,(m,a)=>'in meters equal to '+fmt(num(a)*0.3)+' times'],
 // "5 by 5 feet": converte os dois lados
 [new RegExp('\\b'+N+' by '+N+' (?:feet|foot|ft\\.?)(?![a-z])','gi'),(m,a,b)=>fmt(num(a)*0.3)+' by '+fmt(num(b)*0.3)+' m'],
 // 20/60 ft. (alcances de arma e de arremesso)
 [new RegExp('\\b(\\d[\\d,]*)\\s*/\\s*(\\d[\\d,]*)\\s*(?:feet|foot|ft\\.?)(?![a-z])','gi'),(m,a,b)=>fmt(num(a)*0.3)+'/'+fmt(num(b)*0.3)+' m'],
 [new RegExp('\\b'+N+'[ -]square[ -](?:feet|foot|ft\\.?)(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.09)+' m²'],
 [new RegExp('\\b'+N+'[ -]cubic[ -](?:feet|foot|ft\\.?)(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.027)+' m³'],
 [new RegExp('\\b'+N+'-(?:foot|feet)(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.3)+'-meter'],
 [new RegExp('\\b'+N+'\\s?(?:feet|foot|ft\\.?)(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.3)+' m'],
 [new RegExp('\\b'+N+'-mile(?![a-z])','gi'),(m,a)=>fmt(num(a)*1.609)+'-kilometer'],
 [new RegExp('\\b'+N+'\\s?(?:miles?)(?![a-z])','gi'),(m,a)=>fmt(num(a)*1.609)+' km'],
 [new RegExp('\\b'+N+'-pound(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.4536)+'-kilogram'],
 [new RegExp('\\b(\\d[\\d,]*(?:\\.\\d+)?|\\d*\\.\\d+)\\s?(?:lbs?\\.?|pounds?)(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.4536)+' kg'],
 [new RegExp('\\b'+N+'-inch(?![a-z])','gi'),(m,a)=>fmt(num(a)*2.5)+'-centimeter'],
 [new RegExp('\\b'+N+'\\s?(?:inch(?:es)?)(?![a-z])','gi'),(m,a)=>fmt(num(a)*2.5)+' cm'],
 [new RegExp('\\b'+N+'-yard(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.9)+'-meter'],
 [new RegExp('\\b'+N+'\\s?yards?(?![a-z])','gi'),(m,a)=>fmt(num(a)*0.9)+' m'],
 [new RegExp('\\b'+N+'\\s?gallons?(?![a-z])','gi'),(m,a)=>fmt(num(a)*3.785)+' L'],
 [/\b(\d+)\s?mph\b/gi,(m,a)=>fmt(num(a)*1.609)+' km/h'],
 // unidades soltas em cabeçalhos de tabela e textos ("Weight (lb.)", "in feet")
 [/\((?:lbs?\.?|pounds)\)/gi,'(kg)'],[/\((?:ft\.?|feet)\)/gi,'(m)'],[/\bin feet\b/gi,'in meters'],[/\bper mile\b/gi,'per kilometer']
];
/* "\\n" do JSON vira um caractere só durante a conta, para achar medidas no começo do parágrafo */
I.metric=function(s){if(typeof s!=='string')return s;s=s.replace(/\\n/g,'\u0002');for(const[r,f]of RX)s=s.replace(r,f);return s.replace(/\u0002/g,'\\n')};
/* mesma versão (?v=) dos scripts: arquivo novo nunca fica preso no cache do navegador */
const VER=typeof document!=='undefined'&&document.currentScript&&(document.currentScript.src.match(/\?v=\w+/)||[''])[0]||'';
I.json=function(f){return fetch(I.ruleUrl(f)+VER,{cache:VER?'force-cache':'default'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(t=>JSON.parse(I.en?I.metric(t):t))};

/* ---------- tradução das telas ---------- */
const D=window.I18N_EN||{};const P=window.I18N_EN_P||[];
const map=new Map(Object.entries(D));
const NUM=/\d+(?:[.,]\d+)*/g;
function tr(s){
 const t=s.trim();if(!t||t.length>400||!/[A-Za-zÀ-ÿ]/.test(t))return null;
 let r=map.get(t);
 if(r==null&&/\d/.test(t)){const ns=t.match(NUM);const k=t.replace(NUM,'{n}');const v=map.get(k);if(v!=null){let i=0;r=v.replace(/\{n\}/g,()=>ns[i++]);if(ns.length===1)r=r.replace(/\{s\}/g,+ns[0].replace(',','.')===1?'':'s')}}
 if(r==null)for(const[re,f]of P){if(re.test(t)){r=t.replace(re,f);break}}
 // partes separadas por " · " ou " / " e rótulos "Rótulo: valor"
 if(r==null&&/ [·\/•|] /.test(t)){const ps=t.split(/( [·\/•|] )/);let any=false;const o=ps.map((x,i)=>{if(i%2)return x;const y=tr(x);if(y!=null){any=true;return y}return x});if(any)r=o.join('')}
 if(r==null){const m=t.match(/^([^:]{1,40}):\s+([\s\S]+)$/);if(m){const l=map.get(m[1])||map.get(m[1]+':')||tr(m[1]);if(l!=null){const v=tr(m[2]);r=l.replace(/:$/,'')+': '+(v==null?m[2]:v.trim())}}}
 // listas: "Intuição, Religião", "Força ou Destreza" (só quando todas as partes têm tradução)
 if(r==null&&/, | ou | e /.test(t)){const ps=t.split(/(, | ou | e )/);const o=[];let all=true;for(let i=0;i<ps.length;i++){if(i%2){o.push({', ':', ',' ou ':' or ',' e ':' and '}[ps[i]]);continue}const y=map.get(ps[i])!=null?map.get(ps[i]):tr(ps[i]);if(y==null){all=false;break}o.push(y)}if(all)r=o.join('')}
 if(r==null||r===t)return null;
 const a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0];return a+r+b}
I.t=s=>{if(!I.en||s==null)return s;const r=tr(String(s));return r==null?s:r};
I.tr=tr;
if(!I.en)return;
const SKIP=new Set(['SCRIPT','STYLE','CODE','PRE','NOSCRIPT']);
const ATTR=['placeholder','title','aria-label','alt','data-tip'];
function skip(el){for(let e=el;e&&e!==document.body;e=e.parentElement){if(SKIP.has(e.tagName)||e.tagName==='TEXTAREA'||e.isContentEditable||(e.dataset&&'noi18n' in e.dataset))return true}return false}
/* traduzidas: a criação de personagens e NPCs e a página Biblioteca inteira (dentro de #main e nos avisos) */
const ROUTE=/^#(personagens\/criar|npcs\/criar|biblioteca)(\/|$)/;
function inScope(n){if(!ROUTE.test(location.hash))return false;const e=n.nodeType===1?n:n.parentElement;return!!(e&&e.closest&&e.closest('#main,#toast'))}
I.inScope=inScope;
function textNode(n){if(!n.parentElement||skip(n.parentElement)||!inScope(n))return;const r=tr(n.nodeValue);if(r!=null)n.nodeValue=r}
function attrs(el){if(!el.getAttribute)return;for(const a of ATTR){const v=el.getAttribute(a);if(v){const r=tr(v);if(r!=null)el.setAttribute(a,r)}}
 if(el.tagName==='INPUT'&&/^(button|submit)$/i.test(el.type)&&el.value){const r=tr(el.value);if(r!=null)el.value=r}}
const rej=n=>SKIP.has(n.tagName)||n.isContentEditable||'noi18n' in n.dataset;
function walk(root){
 if(root.nodeType===3){textNode(root);return}
 if(root.nodeType!==1)return;
 if(skip(root))return;
 if(!inScope(root)){const m=root.querySelector&&ROUTE.test(location.hash)&&root.querySelector('#main');if(m)walk(m);return}
 attrs(root);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&rej(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 let n;while((n=w.nextNode())){if(n.nodeType===3){if(n.parentElement.tagName==='TEXTAREA')continue;const r=tr(n.nodeValue);if(r!=null)n.nodeValue=r}else attrs(n)}}
I.walk=walk;
const mo=new MutationObserver(ms=>{for(const m of ms){
 if(m.type==='childList')m.addedNodes.forEach(walk);
 else if(m.type==='characterData')textNode(m.target);
 else if(m.type==='attributes'){if(inScope(m.target))attrs(m.target)}}});
function start(){walk(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR.concat('value')})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
