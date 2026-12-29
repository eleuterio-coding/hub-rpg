/* Ação, Ação bônus e Reação que vêm de talentos, classe, subclasse e raça (pedido do Rafael, 2026-12-28).
   Lê o texto de cada característica (português ou inglês). Testado em tests/acoes.test.mjs. */
(function(){
'use strict';
const CR=window.CR;
const USO='(?:como|com|usar?|use|usa|gast[a-z]+|realiz[a-z]+|as|take|takes|using|expend|with|by using|via|usando|utilizando|utiliz[a-z]+|por)\\s+(?:um |uma |sua |seu |a |an |your )?';
const RE={R:new RegExp('(?:^|[^\\p{L}])'+USO+'(?:rea[çc][ãa]o|reaction)(?!\\p{L})','iu'),
 B:new RegExp('(?:^|[^\\p{L}])'+USO+'(?:a[çc][ãa]o b[ôo]nus|bonus action)(?!\\p{L})','iu'),
 A:new RegExp('(?:^|[^\\p{L}])'+USO+'(?:a[çc][ãa]o m[áa]gica|ação de magia|magic action)(?!\\p{L})','iu')};
/* o texto não usa a palavra, mas a característica dá o ataque de reação */
const FIXOS={sentinel:['R']};
const tipos=t=>{const s=String(t||'').replace(/\*+|\[|\]\([^)]*\)/g,'');return['A','B','R'].filter(k=>RE[k].test(s))};
/* traços de um texto longo: cada parágrafo que começa com **Nome.** ou título */
const tracos=md=>String(md||'').split(/\n(?=\s*(?:#{2,6}\s|\*\*|_\*\*|\*\*\*))/).map(p=>{const m=p.match(/^\s*(?:#{2,6}\s+|[_*]{2,3})([^*\n_]+?)[.:]?(?:[_*]{2,3}|\n)/);return m?[m[1].trim(),p]:null}).filter(Boolean);
/* descrição: os trechos que falam daquela ação (ou o texto todo, se ele não usa a palavra) */
const limpa=t=>String(t||'').replace(/\[\[|\]\]/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_#>`]+/g,'').replace(/\|/g,' ').replace(/\s+/g,' ').trim();
function descricao(n,t,k){const par=String(t||'').split(/\n+/).filter(p=>limpa(p)&&!/^(pré-requisito|prerequisite|talento |\S+ feat|categoria|fonte)/i.test(limpa(p)));
 let d=par.filter(p=>RE[k].test(p.replace(/\*+/g,'')));if(!d.length)d=par.filter(p=>/oportunidade|opportunity/i.test(p));if(!d.length)d=par;
 let s=d.map(limpa).join(' ');if(s.startsWith(n))s=s.slice(n.length).replace(/^[.:\s]+/,'');return s}
/* texto da raça só com a linhagem escolhida: tira os parágrafos e linhas de tabela das outras
   e, quando a linhagem não tem item próprio, a seção final com as sub-raças */
function daLinhagem(b,md){const r=((CR.race&&CR.race(b))||{}).r,subs=(r&&r.sub)||[],eu=subs.find(s=>s.k===b.sub);if(!eu)return String(md||'');
 const nomes=s=>[].concat(s.n||[],s.en||[]).map(x=>x.toLowerCase());const meus=nomes(eu),outras=subs.filter(s=>s!==eu).flatMap(nomes).filter(x=>!meus.includes(x));
 let t=String(md||'');if(!eu.item)t=t.split(/\n#{2,6}\s*(?:Tipos|Sub-?ra[çc]as|Types|Subraces|Subspecies)\s*(?:\n|$)/i)[0];
 return t.split('\n').filter(l=>{if(/^\s*[-•]\s*$/.test(l))return false;const x=l.replace(/^[\s|>•*_#-]+/,'').toLowerCase();return!outras.some(n=>x.startsWith(n)&&!/^\p{L}/u.test(x.slice(n.length)))}).join('\n')}
CR.daLinhagem=daLinhagem;
function acoes(b){const out={A:[],B:[],R:[]};const add=(k,n,de,t)=>{if(!out[k].some(x=>x.n===n))out[k].push({n,de,d:descricao(n,t,k)})};
 const ver=(n,t,de,fixo)=>{for(const k of new Set([...tipos(t),...(fixo||[])]))add(k,n,de,t)};
 const F=CR.feats?CR.feats():{};
 for(const fo of CR.featsOf?CR.featsOf(b):[]){const f=F[fo.f.id];if(f)ver(f.name,f.md,'talento',FIXOS[fo.f.id])}
 const cl=CR.classes?CR.classes():{};
 for(const t of CR.timeline?CR.timeline(b):[]){if(!t.c)continue;
  for(const s of((cl[t.c]||{}).secs||[]).filter(s=>s.lv===t.k))if(!/Subclass|Subclasse|Spellcasting|Conjuração/.test(s.n))ver(CR.featureN(s.n),s.md,'classe');
  const sub=CR.subOf(b,t.c);const sx=sub&&CR.subclasses(t.c).find(y=>y.id===sub);
  if(sx)for(const f of sx.secs.filter(f=>f.lv===t.k))ver(CR.featureN(f.n),f.md,sx.name)}
 /* itens mágicos em uso */
 const mx=CR.magicFx?CR.magicFx(b):null;for(const x of(mx&&mx.ativos)||[])if(x.m&&x.m.md)ver(x.n,x.m.md,'item mágico');
 const r=CR.speciesOf&&CR.speciesOf(b);if(r)for(const[n,t]of tracos(daLinhagem(b,r.md)))ver(n,t,'raça');
 return out}
CR.acoes=acoes;CR.acoes.descricao=descricao;CR.acoes.limpa=limpa;CR.acoes.tipos=tipos;
})();
