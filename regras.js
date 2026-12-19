/* Regras da Biblioteca: lê os arquivos de regras/pt (GitHub Pages) e mostra cada módulo de forma organizada.
   Em inglês, os módulos que existem no dnd2024.wikidot.com vêm do Firestore (hub_rules, só a mesa lê); veja W24. */
(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pl=(n,a,b)=>`${n.toLocaleString(I18N.en?'en-GB':'pt-BR')} ${n===1?a:b}`;

/* ---------- Markdown (muitos textos vieram em uma linha só) ---------- */
function htmlTables(s,keep){
 return s.replace(/<table[\s\S]*?<\/table>/gi,t=>{const rows=[];t.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi,(m,r)=>{const c=[];let th=false;r.replace(/<t([hd])[^>]*>([\s\S]*?)<\/t[hd]>/gi,(mm,k,v)=>{if(k.toLowerCase()==='h')th=true;c.push(v.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&emsp;|&nbsp;/g,' ').trim())});rows.push({c,th})});
  if(!rows.length)return' ';let head=null;if(rows[0].th&&rows[0].c.some(Boolean)){head=rows.shift().c}else if(rows[0].th)rows.shift();
  keep.push({head,rows:rows.map(r=>r.c)});return`\u0001${keep.length-1}\u0001`})}
function pipeCells(s,from,n){const c=[];let i=from,cur='';while(i<s.length&&c.length<n){const ch=s[i];if(ch==='\\'&&s[i+1]==='|'){cur+='|';i+=2;continue}if(ch==='|'){c.push(cur.trim());cur='';i++;continue}if(ch==='\u0001'||(ch==='\n'&&s[i+1]==='\n'&&!c.length&&cur.trim()===''))return null;cur+=ch;i++}return c.length===n?{c,end:i}:null}
function pipeTables(s,keep){
 const re=/\|(?:\s*:?-{3,}:?\s*\|)+/g;let m,seps=[];
 while((m=re.exec(s))){const n=(m[0].match(/-{3,}/g)||[]).length;let j=m.index-1;while(j>=0&&/\s/.test(s[j]))j--;if(s[j]!=='|')continue;let k=j,cnt=0;while(k>0&&cnt<n){k--;if(s[k]==='|'&&s[k-1]!=='\\')cnt++}if(cnt<n||s[k]!=='|')continue;seps.push({hs:k,ss:m.index,se:m.index+m[0].length,n})}
 if(!seps.length)return s;let out='',pos=0;
 seps.forEach((t,i)=>{if(t.hs<pos)return;const lim=i+1<seps.length?seps[i+1].hs:s.length;const hd=pipeCells(s,t.hs+1,t.n);if(!hd)return;const rows=[];let p=t.se;
  for(;;){let q=p;while(q<s.length&&/[ \t\n]/.test(s[q]))q++;if(s[q]!=='|'||q>=lim)break;const r=pipeCells(s,q+1,t.n);if(!r||r.end>lim)break;if(r.c.every(x=>/^:?-{3,}:?$/.test(x)))break;rows.push(r.c);p=r.end}
  out+=s.slice(pos,t.hs);keep.push({head:hd.c.some(Boolean)?hd.c:null,rows});out+=` \u0001${keep.length-1}\u0001 `;pos=p});
 return out+s.slice(pos)}
function inl(s){
 let t=esc(s).replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g,'$1');
 t=t.replace(/\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g,'$1').replace(/https?:\/\/\S+/g,'');
 t=t.replace(/\*\*\*([^*]+?)\*\*\*/g,'<b><i>$1</i></b>').replace(/\*\*([^*]+?)\*\*/g,'<b>$1</b>').replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g,'$1<i>$2</i>');
 t=t.replace(/(^|[^\wÀ-ÿ])_([^_]+?)_(?![\wÀ-ÿ])/g,'$1<i>$2</i>');
 return t.replace(/\*\*/g,'')}
/* Rafael (2026-12-19): nada de World of Warcraft, Unearthed Arcana nem Arcana Unleashed na Biblioteca */
const NOPE=/unearthed arcana|arcanos? desenterrad|\(UA\)|warcraft|arcana unleashed/i;
function tblHtml(t){if(t)t={head:t.head,rows:t.rows.filter(r=>!r.some(c=>NOPE.test(c)))};if(!t||(!t.rows.length&&!t.head))return'';const w=Math.max(t.head?t.head.length:0,...t.rows.map(r=>r.length));const fill=r=>{const a=r.slice();while(a.length<w)a.push('');return a};
 return`<div class="rgtw"><table class="rgt">${t.head?`<thead><tr>${fill(t.head).map(c=>`<th>${inl(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${t.rows.map(r=>`<tr>${fill(r).map(c=>`<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function headSplit(s){const tk=s.split(/ +/);const isUp=w=>/^[A-ZÀ-Ý0-9]/.test(w),isLo=w=>/^[a-zà-ÿ]/.test(w);let i=1;
 if(/^[_*|\[(\u0001]/.test(tk[0]||''))return[ '',s];
 for(;i<tk.length&&i<11;i++){const w=tk[i],pv=tk[i-1];if(/^[_*|\[(\u0001]/.test(w)||/[.,;:!?]$/.test(pv))break;if(isUp(w)&&tk[i+1]!==undefined&&isLo(tk[i+1]))break}
 if(i>=11)i=6;return[tk.slice(0,i).join(' '),tk.slice(i).join(' ')]}
function md(src,opt){
 if(!src)return'';const keep=[];let s=String(src).replace(/\r/g,'');
 s=htmlTables(s,keep);
 s=s.replace(/<br\s*\/?>/gi,'\n').replace(/<hr\s*\/?>/gi,'\n\n').replace(/&emsp;|&nbsp;/g,' ').replace(/<\/?[a-z][^>]*>/gi,'');
 s=pipeTables(s,keep);
 /* quebras: títulos, listas e parágrafos com nome em negrito */
 s=s.replace(/(^|\s)(#{1,6})\s*(?=[^\s#])/g,(m,a,b)=>`\n\n${b} `);
 s=s.replace(/(^|\s)[-•]\s+(?=\*\*|_|\[|[A-ZÀ-Ý0-9(])/g,'\n- ');
 s=s.replace(/\s(?=\*\*\*?_?[^*\n]{1,70}?[.:!]_?\*\*\*?)/g,'\n\n');
 s=s.replace(/\s*(\u0001\d+\u0001)\s*/g,'\n\n$1\n\n');
 let skipLv=0;const out=[];let list=[];const HD=(opt&&opt.heads||[]).map(x=>String(x).replace(/^#+\s*/,'').trim()).filter(Boolean);let hi=0;const flush=()=>{if(list.length){out.push(`<ul>${list.map(x=>`<li>${inl(x)}</li>`).join('')}</ul>`);list=[]}};
 for(let blk of s.split(/\n{2,}/)){blk=blk.trim();if(!blk)continue;
  const tm=blk.match(/^\u0001(\d+)\u0001$/);if(tm){flush();out.push(tblHtml(keep[+tm[1]]));continue}
  const hm=blk.match(/^(#{1,6}) +([\s\S]*)$/);
  if(skipLv){if(hm&&hm[1].length<=skipLv)skipLv=0;else continue}
  if(hm&&NOPE.test(hm[2].split('\n')[0].slice(0,60))){flush();skipLv=hm[1].length;continue}
  if(hm){flush();const lv=hm[1].length;let ttl,rest;const nl=hm[2].indexOf('\n');if(nl>0&&nl<90){ttl=hm[2].slice(0,nl);rest=hm[2].slice(nl+1)}else{const nb=norm(hm[2]);let k=-1;for(let j=hi;j<Math.min(HD.length,hi+4);j++){const hn=norm(HD[j]);if(nb.startsWith(hn)&&/^(\s|$|[.:])/.test(nb.slice(hn.length))){k=j;break}}
   if(k>=0){const n=HD[k].split(/\s+/).length;const tk=hm[2].split(/ +/);ttl=tk.slice(0,n).join(' ');rest=tk.slice(n).join(' ');hi=k+1}else{[ttl,rest]=headSplit(hm[2]);if(HD[hi]&&norm(ttl).split(' ')[0]===norm(HD[hi]).split(' ')[0]){const n=HD[hi].split(/\s+/).length;const tk=hm[2].split(/ +/);ttl=tk.slice(0,n).join(' ');rest=tk.slice(n).join(' ')}if(HD.length)hi++}}
   if(ttl&&!(opt&&opt.skipTitle&&!out.length&&norm(ttl)===norm(opt.skipTitle)))out.push(`<h${Math.min(6,Math.max(3,lv+2))} class="rgh">${inl(cap(ttl))}</h${Math.min(6,Math.max(3,lv+2))}>`);blk=rest.trim();if(!blk)continue}
  for(const ln of blk.split('\n')){const l=ln.trim().replace(/^>\s?/,'').trim();if(!l){flush();continue}if(NOPE.test(l))continue;if(/^[-*] /.test(l)){list.push(l.slice(2));continue}
   if(list.length&&!/^[-*] /.test(l)&&out.length&&false){}flush();out.push(`<p>${inl(l)}</p>`)}flush()}
 return out.join('').replace(/<\/p><p>/g,'</p><p>')}

/* ---------- utilitários ---------- */
const T=(head,rows,cls)=>(rows=rows&&rows.filter(r=>!r.some(c=>typeof c==='string'&&NOPE.test(c))))&&rows.length?`<div class="rgtw"><table class="rgt${cls?' '+cls:''}"><thead><tr>${head.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0&&r._href?`<a href="${esc(r._href)}">${inl(c)}</a>`:c&&c.__html!==undefined?c.__html:inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
const fromBook=s=>{s=String(s||'').replace(/^fonte:?\s*/i,'').trim();return/^n[aã]o |^none$|n[aã]o declarad|n[aã]o informad|n[aã]o indicad|n[aã]o explícit/i.test(s)?'':s};
const prereq=t=>{const m=String(t||'').match(/_?\s*pr[ée][- ]?requisit[eo]s?\s*:\s*([^_]{1,120})_/i);return m?cap(m[1].trim().replace(/[.;]$/,'')):''};
const stripSrc=t=>String(t||'').replace(/^[\s\S]{0,120}?Fonte:?\s*[^_]{0,90}?(?=_)/,m=>/Fonte/.test(m)?'':m);
const CLS={Artificer:'Artífice',Barbarian:'Bárbaro',Bard:'Bardo',Cleric:'Clérigo',Druid:'Druida',Fighter:'Guerreiro',Monk:'Monge',Paladin:'Paladino',Ranger:'Patrulheiro',Rogue:'Ladino',Sorcerer:'Feiticeiro',Warlock:'Bruxo',Wizard:'Mago'};
const RAR=[['muito raro','Muito raro'],['very rare','Muito raro'],['lend','Lendário'],['legend','Lendário'],['artef','Artefato'],['artifact','Artefato'],['incomum','Incomum'],['uncommon','Incomum'],['raro','Raro'],['rare','Raro'],['comum','Comum'],['common','Comum'],['varia','Varia'],['varies','Varia']];
const SIZES={Miúdo:1,Minúsculo:1,Pequeno:2,Médio:3,Grande:4,Enorme:5,Imenso:6,Colossal:6};
const crNum=v=>{const m=String(v||'').match(/^\s*(\d+)(?:\/(\d+))?/);return m?(m[2]?+m[1]/+m[2]:+m[1]):99};
const crTxt=v=>String(v||'').split('(')[0].trim();

/* ---------- módulos: cada arquivo vira {title, intro, secs[], entries[]} ---------- */
/* sec: {t, html} ; entry: {id, name, sub, tags[], cols{}, body(html), stat} ; list: {cols:[[key,label]], group, filters:[[key,label]]} */
const A={};
A.antecedentes=d=>{const e=d.antecedentes.map((x,i)=>({id:'a'+i,name:cap(x.nome_original),book:fromBook(x.origem&&x.origem.livro_declarado_na_pagina),var:x.variante?cap(typeof x.variante==='string'?x.variante:(x.variante.de||x.variante.base||x.variante.nome||'')):'',md:x.conteudo_original_integral,heads:((x.estrutura_original||{}).cabecalhos_markdown||[]).map(h=>h.titulo)}));
 return{entries:e,list:{cols:[['book','Livro'],['var','Variante de']],group:x=>x.var?'Variantes':'Antecedentes'}}};
A['armaduras-e-escudos']=d=>{const secs=d.secoes_integralmente_preservadas.map(s=>{const t=s.tabela,ent=s.entradas_da_tabela||[];let html='';
  if(ent.length){const hd=(t&&t.cabecalhos_originais)||Object.keys(ent[0].campos_originais);html=T(hd,ent.map(r=>Object.values(r.campos_originais).map(v=>String(v).replace(/^\\-$/,'—'))))}
  const txt=(s.regras_textuais||[]).map(r=>typeof r==='string'?r:(r.texto_original_integral||r.texto||'')).join('\n\n');
  if(!ent.length)html+=md(s.texto_original_integral,{skipTitle:s.titulo_original});else if(txt)html+=md(txt);
  return{t:cap(s.titulo_original),html}});
 return{intro:'',secs}};
A.armas=d=>{const secs=[];
 secs.push({t:'Sobre as armas',html:md(d.introducao_integral)});
 for(const t of d.tabelas_de_armas)secs.push({t:cap(t.categoria_tabela)+(t.cenario?' · '+t.cenario:''),html:T(['Nome','Custo','Dano','Peso','Propriedades'],t.armas.map(a=>[cap(a.nome_original),a.custo_original,a.dano_original,a.peso_original,a.propriedades_originais||'—']))});
 if(d.municoes&&d.municoes.itens)secs.push({t:'Munição',html:T(['Munição','Custo','Peso'],d.municoes.itens.map(a=>[cap(a.nome_original),a.custo_original,a.peso_original]))});
 if(d.propriedades_de_armas)secs.push({t:'Propriedades das armas',html:T(['Propriedade','Descrição'],d.propriedades_de_armas.propriedades.map(p=>[cap(p.nome_original),p.descricao_integral_original]),'rgwide')});
 for(const v of Object.values(d.regras_adicionais_integrais||{}))secs.push({t:'',html:md(v.texto_markdown_integral)});
 return{secs}};
A.bugigangas=d=>({secs:d.colecoes.map(c=>({t:cap(c.nome_original)+(c.estado_publicacao&&!/publicad/i.test(c.estado_publicacao)?' ('+c.estado_publicacao+')':''),sub:[fromBook(c.livro_origem),c.dado].filter(Boolean).join(' · '),html:(c.texto_introdutorio_original?md(c.texto_introdutorio_original):'')+T([c.dado||'Resultado','Bugiganga'],(c.entradas||[]).map(e=>[String(e.resultado??''),cap(e.descricao_original||'')]),'rgdice')}))});
A.classes=d=>{const e=d.classes.map((c,i)=>({id:'c'+i,name:cap(c.nome_original),group:'Classes',md:c.markdown.content,heads:c.sumario_cabecalhos,sub:'Classe'}));
 (d.apendices_de_caracteristicas_de_classe||[]).forEach((c,i)=>e.push({id:'x'+i,name:cap(c.nome_original),group:'Anexos das classes',sub:'Anexo de '+c.classe_relacionada,md:c.markdown.content}));
 return{entries:e,list:{cards:true,group:x=>x.group}}};
A.ajudantes=d=>{const e=d.classes_sidekick.map((c,i)=>({id:'s'+i,name:cap(c.nome_original),group:'Ajudantes',sub:'Classe de ajudante',md:c.conteudo_original_integral}));
 return{title:'Ajudantes (sidekicks)',intro:md(d.introducao_e_regras_gerais.conteudo_original_integral,{skipTitle:'Chutes laterais'}),entries:e,list:{cards:true}}};
A['comercio-e-despesas']=d=>{const secs=[];
 const s0=d.secoes_integralmente_preservadas;
 secs.push({t:'Moedas',html:md((s0[0].markdown_integral_original||'').split('|')[0],{skipTitle:'Moedas'})+T(['Moeda','PC','PP','PE','PO','PL'],d.moedas.map(m=>[cap(m.nome_original),...['Cp','Sp','Ep','Gp','Pp'].map(k=>m.valores_equivalentes_originais[k]||'')]))});
 secs.push({t:'Mercadorias',html:md(((s0[1]||{}).markdown_integral_original||'').split('|')[0],{skipTitle:(s0[1]||{}).titulo_original})+T(['Custo','Mercadoria'],d.mercadorias_comerciais.map(m=>[m.custo_original,cap(m.mercadoria_original)]))});
 const g={};for(const x of d.gemas)(g[x.categoria_original]=g[x.categoria_original]||[]).push(x);
 secs.push({t:'Gemas',html:md(((s0[2]||{}).markdown_integral_original||'').split('|')[0],{skipTitle:(s0[2]||{}).titulo_original})+Object.entries(g).map(([k,l])=>`<h4 class="rgh">${esc(cap(k.toLowerCase().replace('gematos','gemas')))}</h4>`+T(['Gema','Descrição'],l.map(x=>[cap(x.gema_original),cap(x.descricao_original||'')]))).join('')});
 return{secs}};
A.encantos=d=>{const secs=[];const e=[];d.secoes.forEach((s,si)=>{s.itens.forEach((x,i)=>e.push({id:si+'-'+i,name:cap(x.nome_original),group:cap(s.titulo_original),sub:fromBook(x.fonte_livro),md:x.descricao_integral||x.markdown_integral}))});
 return{intro:md(d.introducao_integral),entries:e,list:{cols:[['sub','Livro']],group:x=>x.group,inline:true}}};
A.bencaos=d=>({intro:md(d.introducao_regras_gerais.markdown_trecho_integral),entries:d.blessings.map((x,i)=>({id:'b'+i,name:cap(x.nome_original),sub:fromBook(x.livro_origem_como_declarado),md:x.descricao_original_integral})),list:{inline:true}});
A['equipamentos-e-aventura']=d=>({secs:d.secoes_integralmente_preservadas.map(s=>{const it=s.itens||[];const pre=String(s.texto_integral||'').split(/\s\|/)[0];
  const hd=(s.cabecalhos_tabela_originais&&s.cabecalhos_tabela_originais.length?s.cabecalhos_tabela_originais:it[0]?Object.keys(it[0].campos_originais):[]);
  return{t:cap(s.titulo_original),sub:s.livro_declarado_no_bloco||'',html:md(it.length?pre:s.texto_integral,{skipTitle:s.titulo_original})+(it.length?T(hd,it.map(r=>Object.values(r.campos_originais).map(v=>String(v).replace(/<br>/g,' ').replace(/^\\-$/,'—')))):'')}}).filter(s=>s.html.replace(/<[^>]+>/g,'').trim())});
A.venenos=d=>{const g=d.secoes_gerais_literais;const order=['Poisons','Contact','Ingested','Inhaled','Injury','Purchasing Poison','Crafting and Harvesting Poison'];
 const intro=md(String(d.pagina_geral_integral.markdown.content).split(/###/)[0]);
 const secs=order.filter(k=>g[k]&&k!=='Poisons').map(k=>({t:'',html:md(g[k])}));
 return{title:'Venenos',intro,secs,entries:d.venenos_individuais.map((v,i)=>({id:'v'+i,name:cap(v.nome_na_tabela),tipo:cap(v.tipo),preco:v.preco_por_dose,sub:fromBook(v.fonte_declarada),md:stripSrc(v.registro_individual_integral.markdown.content)})),list:{cols:[['tipo','Tipo'],['preco','Preço por dose']],title:'Venenos'}}};
A.ferramentas=d=>{const secs=[{t:'Sobre as ferramentas',html:d.partes_editoriais_literais.map(p=>md(p.conteudo_integral)).join('')}];
 for(const g of d.ferramentas_agrupadas)secs.push({t:cap(g.categoria_original),html:T(['Ferramenta','Custo','Peso'],g.itens.map(x=>[cap(x.nome_original),x.custo_original||'—',x.peso_original||'—']))});
 const a=d.tabela_de_atividades_de_alquimia;if(a&&a.linhas_originais){const rows=a.linhas_originais.map(l=>typeof l==='string'?l.split('|').map(c=>c.trim()).filter(Boolean):Object.values(l).map(String));const hd=rows.length&&rows[0].length?rows.shift():[];secs.push({t:cap(a.titulo),html:T(hd,rows.filter(r=>!r.every(c=>/^-+$/.test(c))))})}
 return{secs}};
A.idiomas=d=>{const secs=[];const S=d.secoes_integralmente_preservadas;if(S[0])secs.push({t:'Escolher idiomas',html:md(S[0].texto_original_integral)});
 const row=x=>[cap(x.nome_portugues||x.nome_original),cap(x.origem_declarada_2024||(x.versao_2014&&x.versao_2014.falantes_tipicos)||x.evidencia_publica_curta||'—'),cap((x.versao_2014&&x.versao_2014.escrita)||'—'),x.rolagem_1d12&&x.rolagem_1d12!=='—'?x.rolagem_1d12:'—'];
 secs.push({t:'Idiomas padrão',html:T(['Idioma','Origem','Escrita','1d12'],d.idiomas_padrao.map(row))});
 secs.push({t:'Idiomas raros',html:T(['Idioma','Origem','Escrita'],d.idiomas_raros.map(x=>row(x).slice(0,3)))});
 if(d.idiomas_de_criaturas)secs.push({t:'Idiomas de criaturas',html:T(['Idioma','Quem fala'],d.idiomas_de_criaturas.map(x=>[cap(x.nome_portugues||x.nome_original),x.conteudo_documental_confirmado||x.evidencia_publica_curta||'—']))});
 S.slice(1).forEach(s=>secs.push({t:cap(s.titulo)+(s.edicao?' ('+s.edicao+')':''),html:md(s.texto_original_integral,{skipTitle:s.titulo})}));
 return{secs}};
A['itens-magicos']=d=>{const e=d.itens_magicos.map((x,i)=>{const c=x.markdown.content||'';const ty=String(x.tipo_item_linha_original||'').replace(/_/g,'').trim();
  let name=x.nome_presente_no_texto;if(!name){const m=c.match(/^(.{2,80}?)\s+Fonte/);name=m&&!/^Fonte/.test(c)?m[1]:''}
  const lo=ty.toLowerCase();const rar=(RAR.find(r=>lo.includes(r[0]))||[0,''])[1];const kind=cap(ty.split(/,/)[0].replace(/\(.*$/,'').trim());
  return{id:'i'+i,name:cap(name)||'Item sem título ('+(kind||'item')+')',kind:kind||'—',rar:rar||'—',att:/sintoni|attune/i.test(ty)?'Sim':'Não',sub:fromBook(x.fonte_declarada),grp:x.grupo==='catalogo_principal'?'Publicados':'Homebrew e afins',md:stripSrc(c)}});
 const kinds=[...new Set(e.map(x=>x.kind))].sort((a,b)=>a.localeCompare(b,'pt'));
 return{entries:e,list:{cols:[['kind','Tipo'],['rar','Raridade'],['att','Sintonia'],['sub','Livro']],filters:[['rar','Raridade',['Comum','Incomum','Raro','Muito raro','Lendário','Artefato','Varia']],['kind','Tipo',kinds],['grp','Origem',['Publicados','Homebrew e afins']]],paged:true}}};
A['maestrias-de-armas']=d=>{const secs=[{t:'Maestria de arma',html:md(d.introducao_integral)}];
 secs.push({t:'Propriedades de maestria',html:`<div class="rgcards">${d.maestrias.map(m=>{const mc=m.mecanica_estruturada_em_portugues||{};return`<div class="rgcard"><h4>${esc(cap(m.nome_original))}</h4><p>${inl(m.descricao_integral_original)}</p>${mc.gatilho?`<dl class="rgdl"><dt>Gatilho</dt><dd>${inl(mc.gatilho)}</dd>${mc.limite?`<dt>Limite</dt><dd>${inl(mc.limite)}</dd>`:''}</dl>`:''}${(m.armas_associadas_nomes_originais||[]).length?`<div class="rgtags">${m.armas_associadas_nomes_originais.map(a=>`<span class="pill">${esc(cap(a))}</span>`).join('')}</div>`:''}</div>`}).join('')}</div>`});
 const by={};for(const a of d.armas)(by[a.categoria_original]=by[a.categoria_original]||[]).push(a);
 for(const[k,l]of Object.entries(by))secs.push({t:cap(k),html:T(['Arma','Dano','Propriedades','Maestria','Peso','Custo'],l.map(a=>[cap(a.nome_original),a.dano_original,a.propriedades_originais||'—',{__html:`<span class="pill">${esc(cap(a.maestria_original))}</span>`},a.peso_original,a.custo_original]))});
 const H=d.habilidades_de_classe_que_concedem_weapon_mastery||{};const ks=Object.keys(H).filter(k=>H[k].escolhas_por_nivel);
 if(ks.length){const lv=[...Array(20)].map((_,i)=>i+1);secs.push({t:'Maestrias por nível de classe',html:T(['Nível',...ks.map(k=>CLS[k]||k)],lv.map(n=>[String(n),...ks.map(k=>{const v=H[k].escolhas_por_nivel[n];return v==null?'—':String(v)})]),'num')+ks.map(k=>`<p><b>${esc(CLS[k]||k)}.</b> ${inl(H[k].texto_integral||'')}</p>`).join('')})}
 for(const[k,v]of Object.entries(d.regras_complementares||{}))secs.push({t:'',html:`<p><b>${esc(k==='Light'?'Leve':k==='Weapon Proficiency'?'Proficiência com armas':k)}.</b> ${inl(v.texto_integral_original)}</p>`});
 return{secs}};
A.magias=d=>{const cat=d.catalogo_de_magias;const e=Object.entries(cat).map(([k,x])=>{const r=x.resumo_da_tabela_original||{},f=x.campos_do_registro_individual||{};const g=(a)=>(f[a]||r[a]||'').replace(/_/g,'');
  const cl=Object.keys(x.classes_identificadas_na_fonte||{}).map(c=>CLS[c]||c).sort((a,b)=>a.localeCompare(b,'pt'));
  return{id:k,name:cap(x.nome_original),lvl:x.circulo,lvlT:x.circulo===0?'Truque':x.circulo+'º círculo',school:cap(x.escola_no_registro_individual||x.escola_no_catalogo_geral||String(r.School||'').replace(/_/g,'')),time:cap(g('Casting Time')),range:cap(g('Range')),dur:cap(g('Duration')),comp:String(g('Components')).toUpperCase(),cls:cl,clsT:cl.join(', '),sub:fromBook(x.livro_ou_fonte_do_registro),md:stripSpell(x.texto_integral&&x.texto_integral.content)}}).sort((a,b)=>a.lvl-b.lvl||a.name.localeCompare(b.name,'pt'));
 const schools=[...new Set(e.map(x=>x.school).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));
 return{entries:e,list:{cols:[['lvlT','Círculo'],['school','Escola'],['time',I18N.en?'Casting time':'Conjuração'],['range','Alcance'],['dur','Duração'],['comp','Comp.']],filters:[['lvlT','Círculo',['Truque',...[1,2,3,4,5,6,7,8,9].map(n=>n+'º círculo')]],['school','Escola',schools],['cls','Classe',Object.values(CLS).sort((a,b)=>a.localeCompare(b,'pt'))]],group:x=>x.lvlT,paged:true},
  facts:x=>[['Círculo',x.lvlT],['Escola',x.school],['Tempo de conjuração',x.time],['Alcance',x.range],['Componentes',x.comp],['Duração',x.dur],['Classes',x.clsT||'—']]}};
function stripSpell(t){
 t=String(t||'');
 const i=t.search(/\*\*Dura[cç][aã]o:?\*\*/i);
 if(i<0)return stripSrc(t);
 const r=t.slice(i).replace(/^\*\*Dura[cç][aã]o:?\*\*\s*/i,'');
 const separated=r.match(/^[^\n]{1,150}\n\n/);
 if(separated)return r.slice(separated[0].length).trimStart();
 const m=r.match(/^(Instant[âa]ne[ao]|Instantaneamente|Concentra[çc][ãa]o,? at[ée] [^.]*?(?:minutos?|horas?|rodadas?|dias?|redonda)|At[ée] [^.]*?(?:dissipad[ao]|acionad[ao])(?: ou acionad[ao])?|\d+ (?:minutos?|horas?|rodadas?|dias?|redonda)|Especial)\s*/i);
 return m?r.slice(m[0].length):r;
}
A.monstros=d=>{const e=d.monstros.map(x=>{const c=x.conteudo_mecanico_estruturado||{};const o=c.outros_dados_originais||{};
  return{id:x.id,name:cap(x.nome_original),size:cap(c.tamanho_original),type:cap(c.tipo_de_criatura_original),al:cap(c.tendencia_original),cr:crTxt(o.CR),crN:crNum(o.CR),ac:c.classe_de_armadura_original,hp:String(c.pontos_de_vida_original||'').split('(')[0].trim(),grp:x.colecao_original==='Animals'||/anima/i.test(x.colecao_original)?'Animais':'Monstros A–Z',c,o,md:''}}).sort((a,b)=>a.name.localeCompare(b.name,'pt'));
 const types=[...new Set(e.map(x=>x.type).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));const crs=[...new Set(e.map(x=>x.cr))].sort((a,b)=>crNum(a)-crNum(b));
 const g=d.regras_gerais_dos_monstros;
 return{introTitle:'Como ler uma ficha de monstro',intro:g?md(g.texto_original_integral_markdown,{skipTitle:'Monsters'}):'',introFold:true,entries:e,list:{cols:[['size','Tamanho'],['type','Tipo'],['cr','ND'],['ac','CA'],['hp','PV']],filters:[['type','Tipo',types],['cr','ND',crs],['grp','Coleção',['Monstros A–Z','Animais']]],paged:true},stat:true}};
A['montarias-de-veiculos']=d=>({intro:md(d.introducao_e_regras_gerais_integral),secs:d.secoes_integralmente_preservadas.map(s=>{const t=s.tabela||{};const en=t.entradas||[];return{t:cap(s.titulo_original),html:T(t.colunas_originais||(en[0]?Object.keys(en[0].campos_originais):[]),en.map(r=>Object.values(r.campos_originais).map(String)))}})});
A.racas=d=>{const e=[];d.racas.padrao.forEach((x,i)=>e.push({id:'p'+i,name:cap(x.nome_original),group:'Raças padrão',sub:fromBook(x.livro_incluido),md:x.conteudo_original_integral_markdown}));d.racas.exotic.forEach((x,i)=>e.push({id:'e'+i,name:cap(x.nome_original),group:'Raças exóticas',sub:fromBook(x.livro_incluido),md:x.conteudo_original_integral_markdown}));
 return{entries:e,list:{cards:true,group:x=>x.group}}};
const enish=t=>{const w=String(t).split(/\s+/).length+1;return(String(t).match(/\b(the|and|of|you|is|with|that)\b/g)||[]).length/w>.04};
A.regras=d=>{const e=d.capitulos_de_regras.filter(c=>c.id!=='rules-glossary').map((c,i)=>({id:c.id,name:cap(c.nome_original),sub:c.categoria_editorial_ptbr||'',group:'Capítulos',secs:c.secoes.map(s=>{let t=s.texto_original_integral_markdown;const subs=s.subtitulos||[];
   if(enish(t)&&subs.length){const mn=Math.min(...subs.map(x=>x.nivel_titulo||3));t=subs.filter(x=>(x.nivel_titulo||3)===mn).map(x=>x.texto_original_integral).join('\n\n')}
   return{t:cap(s.nome_original),html:md(t,{skipTitle:s.nome_original})}})}));
 e.push({id:'glossario',name:'Glossário de regras',sub:pl(d.glossario_de_regras.length,'termo','termos'),group:'Glossário',gloss:d.glossario_de_regras.map(g=>({t:cap(g.nome_original),html:md(g.conteudo_original_integral,{skipTitle:g.nome_original})})).sort((a,b)=>a.t.localeCompare(b.t,'pt'))});
 return{entries:e,list:{cards:true,group:x=>x.group},note:d.fonte_oficial&&d.fonte_oficial.atribuicao_obrigatoria}};
A['regras-da-casa']=d=>{const tb=t=>T(t.colunas,t.linhas.map(r=>t.colunas.map(c=>String(r[c]??''))));
 const ent=(c,i,g)=>({id:g[0]+i,name:cap(c.nome_original).replace(/^anexo/i,'Anexo'),num:c.numero||c.id||'',group:g,sub:(c.modulos_hub_relacionados||[]).join(', '),secs:(c.subtopicos&&c.subtopicos.length?c.subtopicos.map(s=>({t:cap(s.titulo).replace(/^Um(\d)/,'A$1'),html:md(s.conteudo_original_integral.replace(new RegExp('^'+String(s.titulo).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*'),''))})):[{t:'',html:md(c.texto_original_integral)}]).concat((c.tabelas_estruturadas||[]).map(t=>({t:cap(t.titulo_na_fonte),html:tb(t)})))});
 const e=d.conjuntos_de_regras.map((c,i)=>ent(c,i,'Conjuntos'));(d.anexos||[]).forEach((c,i)=>e.push(ent(c,i,'Anexos')));
 const f=d.fonte_unica||{};
 return{intro:`<p>${esc([f.titulo_na_capa,f.sistema_declarado,f.revisao?'Revisão de '+f.revisao:''].filter(Boolean).join(' · '))}</p>`,entries:e,list:{cols:[['num','Nº'],['sub','Aplicação']],group:x=>x.group}}};
A.maldicoes=d=>{const r=d.regras_gerais||{};
 return{intro:md((d.introducao_integral&&d.introducao_integral.texto_reconstituido_por_inspecao_visual)||'')+(r.processo_remocao_na_fonte?`<p><b>Remoção.</b> ${inl(r.processo_remocao_na_fonte)}</p>`:''),
  secs:[{t:`Tabela de maldições (${r.rolagem_para_escolha||'1d20'})`,html:T(['d20','Maldição','Descrição','Efeito','Ritual de quebra'],d.maldicoes.map(m=>[String(m.numero_d20),cap(m.nome_original),m.descricao_narrativa_integral||'',m.efeito_mecanico_integral||'',m.ritual_de_quebra_integral||'']),'rgdice rgwide')}]}};
A.subclasses=d=>{const e=[];d.classes.forEach((c,ci)=>c.subclasses.forEach((s,i)=>e.push({id:ci+'-'+i,name:cap(s.nome_original),group:cap(c.classe_base),cls:cap(c.classe_base),sub:fromBook(s.livro_origem_conforme_fonte),md:s.conteudo_integral.texto})));
 (d.anexos_de_regras||[]).forEach((a,i)=>e.push({id:'x'+i,name:cap(a.nome),group:'Anexos',cls:cap(a.classe_base),sub:'Anexo de '+cap(a.subclasse_relacionada||a.classe_base),md:a.conteudo_integral.texto}));
 return{entries:e,list:{cards:true,group:x=>x.group,filters:[['cls','Classe',[...new Set(e.map(x=>x.cls))]]]}}};
A.talentos=d=>({title:'Talentos',entries:d.talentos.map((x,i)=>({id:'t'+i,name:cap(x.nome_original),pre:prereq(x.markdown.content)||'—',sub:fromBook(x.origem&&x.origem.livro_declarado_no_registro),md:stripSrc(x.markdown.content)})),list:{cols:[['pre','Pré-requisito'],['sub','Livro']]}});
A['talentos-raciais']=d=>{const e=[];const add=(l,g)=>l.forEach((x,i)=>e.push({id:g[0]+i,name:cap(x.nome_catalogo||x.nome_original_registro),group:g,pre:prereq(x.markdown.content)||'—',sub:fromBook(x.origem&&x.origem.livro_ou_documento_declarado_no_registro),md:stripSrc(x.markdown.content)}));
 add(d.talentos_raciais.publicados,'Publicados');add(d.talentos_raciais.unearthed_arcana,'Unearthed Arcana (teste)');
 return{title:'Talentos raciais',entries:e,list:{cols:[['pre','Pré-requisito'],['sub','Livro']],group:x=>x.group}}};

/* categoria da Biblioteca → arquivos; contagem para os cartões */
const CATS={'Antecedentes':[['antecedentes',49,'antecedente','antecedentes']],'Armaduras':[['armaduras-e-escudos',14,'armadura ou escudo','armaduras e escudos']],'Armas':[['armas',40,'arma','armas']],'Bugigangas':[['bugigangas',16,'tabela','tabelas']],
 'Classes':[['classes',15,'classe ou anexo','classes e anexos'],['ajudantes',3,'ajudante','ajudantes']],'Comércio e Despesas':[['comercio-e-despesas',3,'tabela','tabelas']],'Equipamentos de Aventura':[['equipamentos-e-aventura',100,'item','itens'],['venenos',14,'veneno','venenos']],
 'Ferramentas':[['ferramentas',4,'grupo','grupos']],'Idiomas':[['idiomas',29,'idioma','idiomas']],'Itens Mágicos':[['itens-magicos',904,'item mágico','itens mágicos']],'Maestrias de Arma':[['maestrias-de-armas',8,'maestria','maestrias']],
 'Magias':[['magias',524,'magia','magias']],'Monstros':[['monstros',330,'monstro','monstros']],'Montarias e Veículos':[['montarias-de-veiculos',29,'item','itens']],'Raças':[['racas',35,'raça','raças']],'Regras':[['regras',6,'capítulo','capítulos']],
 'Subclasses':[['subclasses',120,'subclasse ou anexo','subclasses e anexos']],'Talentos':[['talentos',70,'talento','talentos'],['talentos-raciais',17,'talento racial','talentos raciais']],
 'Bênçãos':[['bencaos',7,'bênção','bênçãos']],'Encantos':[['encantos',74,'encanto','encantos']],'Maldições':[['maldicoes',20,'maldição','maldições']],'Regras da Casa':[['regras-da-casa',11,'conjunto ou anexo','conjuntos e anexos']]};
const NEWCATS=[['Bênçãos','star'],['Encantos','diamond'],['Maldições','skull'],['Regras da Casa','scroll']];

const SRD24_COUNTS={antecedentes:5,'armaduras-e-escudos':13,armas:38,bugigangas:100,classes:12,'comercio-e-despesas':5,'equipamentos-e-aventura':76,ferramentas:2,idiomas:1,'itens-magicos':260,'maestrias-de-armas':8,magias:339,'montarias-de-veiculos':26,racas:9,subclasses:12,talentos:17};
const srdEdition=()=>{try{return localStorage.getItem('rpg.ruleset')==='2014'?'2014':'2024'}catch(e){return'2024'}};
const srdOn=file=>srdEdition()==='2024'&&Object.prototype.hasOwnProperty.call(SRD24_COUNTS,file);
const srdFiles=cat=>(CATS[cat]||[]).filter(x=>srdEdition()==='2014'||!['ajudantes','venenos','talentos-raciais'].includes(x[0]));
const legacyCat=cat=>['Bênçãos','Encantos','Maldições'].includes(cat);
/* ---------- regras de 2024 (dnd2024.wikidot.com), só em inglês ----------
   O texto completo fica no Firestore (coleção hub_rules), que só a mesa lê (mestre e jogadores aprovados).
   Cada módulo é um JSON em pedaços: hub_rules/<mod>__0, __1… ({mod, n, of, data}). Enquanto um módulo não
   existir lá, a Biblioteca continua mostrando o arquivo antigo de regras/en. Em português nada muda. */
const W24={'classes':['classes',16,'classe ou opção','classes e opções'],'subclasses':['subclasses',70,'subclasse','subclasses'],'racas':['species',26,'espécie','espécies'],
 'antecedentes':['backgrounds',67,'antecedente','antecedentes'],'talentos':['feats',182,'talento','talentos'],'magias':['spells',426,'magia','magias'],'itens-magicos':['magic-items',398,'item mágico','itens mágicos'],
 'equipamentos-e-aventura':['adventuring-gear',3,'seção','seções'],'armaduras-e-escudos':['armor',2,'seção','seções'],'armas':['weapons',6,'seção','seções'],'maestrias-de-armas':['weapon-masteries',1,'seção','seções'],
 'montarias-de-veiculos':['mounts-and-vehicles',15,'seção','seções'],'bugigangas':['trinkets',1,'tabela','tabelas'],'comercio-e-despesas':['currency',1,'seção','seções'],'venenos':['poisons',3,'seção','seções'],'ferramentas':['tools',2,'seção','seções']};
const w24on=file=>!!(window.I18N&&I18N.en&&W24[file]);
function w24load(file){const mod=W24[file][0];const db=firebase.firestore();const col=db.collection('hub_rules');
 return col.doc(mod+'__0').get().then(d=>{if(!d.exists)return null;const a=d.data();const rest=[];for(let i=1;i<(a.of||1);i++)rest.push(col.doc(mod+'__'+i).get());
  return Promise.all(rest).then(ds=>{const txt=[a.data,...ds.map(x=>x.exists?x.data().data:'')].join('');return JSON.parse(I18N.metric(txt))})})}
const FL={src:'Source',cls:'Class',grp:'Group',cat:'Category',lvl:'Level',school:'School',rar:'Rarity',type:'Type'};
A.w24=j=>{const ent=(j.entries||[]).map(e=>Object.assign({},e,{type:e.type&&e.type.replace(/\bitem\b/,'Item'),kind:e.src}));
 const opts=k=>{const s=new Set();ent.forEach(e=>{const v=e[k];(Array.isArray(v)?v:[v]).forEach(x=>{if(x)s.add(x)})});const a=[...s];return k==='lvl'?a:a.sort()};
 return{title:j.title,intro:j.intro?md(j.intro):'',secs:(j.secs||[]).map(x=>({t:x.t,html:md(x.md)})),entries:ent,w24:1,
  list:ent.length?{cols:j.cols||[],filters:(j.filters||[]).map(k=>[k,FL[k]||k,opts(k)]),group:j.group?(x=>x.grp||''):null,paged:!!j.paged}:null,
  note:'Rules text from dnd2024.wikidot.com (D&D 2024). Only members of this table can read it.'}};

/* tira da lista os itens de Unearthed Arcana e de World of Warcraft (nome, livro, grupo ou a linha de fonte) */
function noUA(m){if(!m)return m;if(!m.entries)m.entries=[];const bad=x=>NOPE.test([x.name,x.sub,x.kind,x.src,x.group,x.grp,x.type].filter(v=>typeof v==='string').join(' '))||NOPE.test(String(x.md||'').slice(0,300).split(/\n\n/).filter(l=>/fonte|source|livro/i.test(l)).join(' '));
 m.entries=m.entries.filter(x=>!bad(x));if(m.secs)m.secs=m.secs.filter(x=>!NOPE.test(x.t||''));if(m.list&&m.list.filters)m.list.filters=m.list.filters.map(([k,l,o])=>[k,l,(o||[]).filter(v=>!NOPE.test(String(v)))]);return m}

/* ---------- carregamento ---------- */
const DATA={},ST={};
function need(file){if(DATA[file]||ST[file]==='load')return;ST[file]='load';
 const done=()=>{if(window.RGrender)window.RGrender()};const fail=e=>{console.error('regras',file,e);ST[file]='err'};
 const old=()=>I18N.json(file).then(j=>{try{DATA[file]=noUA(A[file](j));ST[file]='ok'}catch(e){fail(e)}});
 (srdOn(file)?fetch('regras/2024/'+encodeURIComponent(file)+'.json').then(r=>{if(!r.ok)throw Error('SRD 2024 HTTP '+r.status);return r.json()}).then(j=>{if(j.edition!=='2024'||!Array.isArray(j.entries))throw Error('Arquivo SRD 2024 inválido: '+file);DATA[file]={...j,intro:j.introMarkdown?md(j.introMarkdown):'',entries:j.entries.map(x=>({...x,md:x.md||''})),list:{title:j.title,paged:j.entries.length>35,filters:[]}};ST[file]='ok'}):w24on(file)&&srdEdition()==='2014'?old():old()).catch(fail).then(done)}
const ready=fs=>fs.every(f=>DATA[f]);

/* ---------- telas ---------- */
const HOUSE='Regras da Casa';
function sovereign(cat){
 const edition=srdEdition();
 const top=`<div class="rgsov"><b>Regras ativas: ${edition==='2024'?'2024 · SRD 5.2.1':'2014 · legado e suplementos'}</b> <button class="sm" data-rgedition="${edition==='2024'?'2014':'2024'}">${edition==='2024'?'Consultar legado de 2014':'Voltar às regras de 2024'}</button> ${edition==='2024'?(legacyCat(cat)?'Conteúdo complementar legado (não pertence ao SRD 5.2.1); não é regra de 2024.':'Fonte CC BY 4.0 (texto original em inglês); material além do SRD requer fonte específica.'):'Este acervo não deve ser interpretado como edição de 2024.'}</div>`;
 return top+(cat===HOUSE?`<div class="rgsov"><b>Regras soberanas.</b> Regras da Casa têm precedência quando ativadas.</div>`:`<div class="rgsov">As <a href="#biblioteca/${encodeURIComponent(HOUSE)}">Regras da Casa</a> valem acima destas regras quando adotadas pela mesa.</div>`);
}
const href=(cat,file,id)=>`#biblioteca/${encodeURIComponent(cat)}/${encodeURIComponent(file+'~'+id)}`;
const PG=60;
function listHtml(cat,file,m,f){
 const L=m.list||{};let l=m.entries||[];if(!l.length)return'';
 const q=norm(f.q);if(q)l=l.filter(x=>norm(x.name+' '+(x.sub||'')+' '+(x.kind||'')+' '+(x.type||'')+' '+(x.school||'')).includes(q));
 for(const[k]of L.filters||[]){const v=f['rg_'+k];if(v)l=l.filter(x=>Array.isArray(x[k])?x[k].includes(v):x[k]===v)}
 const total=l.length;let more='';
 if(L.paged){const pg=f.rgpg&&f.rgpg[file]||1;if(l.length>PG*pg){more=`<div class="rgmore"><button data-rgmore="${esc(file)}">Mostrar mais ${Math.min(PG,l.length-PG*pg)} de ${pl(l.length-PG*pg,'restante','restantes')}</button></div>`;l=l.slice(0,PG*pg)}}
 if(!total)return`<div class="empty">Nada encontrado com esses filtros.</div>`;
 const one=x=>{if(L.inline)return`<div class="rgcard"><h4><a href="${href(cat,file,x.id)}">${esc(x.name)}</a></h4>${x.sub?`<div class="rgsub">${esc(x.sub)}</div>`:''}<div class="rgclamp">${md(x.md,{skipTitle:x.name})}</div></div>`;
  return`<a class="rgcard rgl" href="${href(cat,file,x.id)}"><h4>${esc(x.name)}</h4>${x.sub?`<div class="rgsub">${esc(x.sub)}</div>`:''}</a>`};
 const block=a=>{const C=(L.cols||[]).filter(c=>a.some(x=>{const v=x[c[0]];return v&&v!=='—'&&!(Array.isArray(v)&&!v.length)}));return L.cols&&C.length?T(['Nome',...C.map(c=>c[1])],a.map(x=>{const r=[x.name,...C.map(c=>String(x[c[0]]??'')||'—')];r._href=href(cat,file,x.id);return r}),'sheet'):`<div class="rgcards">${a.map(one).join('')}</div>`};
 let body;
 if(L.group&&!(f.rg_lvlT||q)&&!L.paged||L.group&&L.cards){const g=new Map();for(const x of l){const k=L.group(x);if(!g.has(k))g.set(k,[]);g.get(k).push(x)}
  body=[...g].map(([k,a])=>g.size>1?`<h3 class="rgg">${esc(k)} <small>${a.length}</small></h3>${block(a)}`:block(a)).join('')}
 else body=block(l);
 return body+more}
function filtersHtml(file,m,f){const L=m.list||{};if(!L.filters)return'';return L.filters.map(([k,lab,opts])=>`<label class="nsel"><select data-rgf="${k}" aria-label="${esc(lab)}"><option value="">${esc(lab)}: todos</option>${opts.map(o=>`<option value="${esc(o)}"${f['rg_'+k]===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}
function secsHtml(secs){return(secs||[]).filter(s=>s.html).map(s=>`<section class="rgsec">${s.t?`<h3 class="rgst">${esc(s.t)}${s.sub?` <small>${esc(s.sub)}</small>`:''}</h3>`:''}<div class="rgmd">${s.html}</div></section>`).join('')}
function toc(secs){const t=(secs||[]).filter(s=>s.t&&s.html);return t.length>2?`<div class="rgtoc">${t.map((s,i)=>`<button data-rgjump="${i}">${esc(s.t)}</button>`).join('')}</div>`:''}
function catView(cat,f){
 const fs=srdFiles(cat).map(x=>x[0]);if(!fs.length)return'';fs.forEach(need);
 if(fs.some(x=>ST[x]==='deny'))return`<div class="empty">Só quem entrou na mesa pode ler estas regras.</div>`;
 if(fs.some(x=>ST[x]==='err'))return`<div class="empty">Não consegui abrir as regras desta categoria. Recarregue a página para tentar de novo.</div>`;
 if(!ready(fs))return`<div class="rgload"><span class="rgspin"></span>Carregando regras…</div>`;
 const searchable=fs.some(x=>(DATA[x].entries||[]).length);
 let html='';
 if(searchable)html+=`<div class="ntool"><label class="srch"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input data-q="1" placeholder="Buscar em ${esc(cat)}…" value="${esc(f.q)}" autocomplete="off" aria-label="Buscar em ${esc(cat)}"></label>${fs.map(x=>filtersHtml(x,DATA[x],f)).join('')}</div>`;
 for(const file of fs){const m=DATA[file];const many=fs.length>1;
  let part='';
  if(m.intro&&!f.q)part+=m.introFold?`<section class="rgsec"><h3 class="rgst">${esc(m.introTitle||'Introdução')}</h3><a class="rgcard rgl" href="${href(cat,file,'_intro')}"><h4>${esc(m.introTitle||'Introdução')}</h4><div class="rgsub">Abrir texto completo</div></a></section>`:`<section class="rgsec"><div class="rgmd rgintro">${m.intro}</div></section>`;
  if(!f.q){part+=toc(m.secs)+secsHtml(m.secs)}
  if(m.entries&&m.entries.length)part+=`<section class="rgsec">${many||m.secs?`<h3 class="rgst">${esc((m.list&&m.list.title)||m.title||cat)}</h3>`:''}${listHtml(cat,file,m,f)}</section>`;
  html+=many&&m.title&&!(m.entries&&m.entries.length)?`<h2 class="rgmod">${esc(m.title)}</h2>${part}`:part}
 if(DATA[fs[0]].note)html+=`<p class="rgnote">${esc(DATA[fs[0]].note)}</p>`;if(DATA[fs[0]].attribution)html+=`<p class="rgnote">${esc(DATA[fs[0]].attribution)}</p>`;
 return`<div class="rg">${sovereign(cat)}${html}</div>`}
function getEntry(cat,key){const i=key.indexOf('~');if(i<0)return null;const file=key.slice(0,i),id=key.slice(i+1);if(!srdFiles(cat).some(x=>x[0]===file))return null;need(file);const m=DATA[file];if(!m)return{file,id,loading:ST[file]==='load'};
 if(id==='_intro')return{file,id,m,x:{name:m.introTitle||'Introdução',intro:true}};const x=(m.entries||[]).find(e=>String(e.id)===id);return x?{file,id,m,x}:{file,id,m,missing:true}}
function entryName(cat,key){const e=getEntry(cat,key);return e&&e.x?e.x.name:e&&e.loading?'…':'Não encontrado'}
function statBlock(x){const c=x.c,o=x.o;const at=c.atributos||{};const AB=[['STR','FOR'],['DEX','DES'],['CON','CON'],['INT','INT'],['WIS','SAB'],['CHA','CAR']];
 const OL={Skills:'Perícias',Senses:'Sentidos',Languages:'Idiomas',CR:'Nível de desafio',Resistances:'Resistências',Immunities:'Imunidades',Vulnerabilities:'Vulnerabilidades',Gear:'Equipamento','Saving Throws':'Salvaguardas'};
 return`<div class="rgstat"><div class="rgsth"><i>${esc(cap(c.descricao_tamanho_tipo_e_tendencia_original||[x.size,x.type,x.al].filter(Boolean).join(', ')))}</i></div>
 <div class="rgfacts">${[['CA',c.classe_de_armadura_original],['PV',c.pontos_de_vida_original],['Iniciativa',c.iniciativa_original],['Deslocamento',c.deslocamentos_originais]].filter(a=>a[1]).map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
 <div class="rgabil">${AB.map(([k,l])=>{const a=at[k]||{};return`<div><small>${l}</small><b>${esc(a.valor||'—')}</b><span>${esc(a.modificador||'')}${a.salvaguarda&&a.salvaguarda!==a.modificador?` · TR ${esc(a.salvaguarda)}`:''}</span></div>`}).join('')}</div>
 <dl class="rgdl">${Object.entries(o).map(([k,v])=>`<dt>${esc(OL[k]||k)}</dt><dd>${inl(v)}</dd>`).join('')}</dl>
 ${(c.secoes_mecanicas||[]).map(s=>`<h4 class="rgh">${esc(cap(s.titulo_original))}</h4>${(s.caracteristicas_ou_acoes||[]).length?s.caracteristicas_ou_acoes.map(a=>`<div class="rgmd">${md(a.texto_original_integral)}</div>`).join(''):`<div class="rgmd">${md(s.texto_original_integral)}</div>`}`).join('')}</div>`}
function entryView(cat,key){const e=getEntry(cat,key);
 if(!e)return`<div class="empty">Conteúdo não encontrado. <a href="#biblioteca/${encodeURIComponent(cat)}">Voltar</a></div>`;
 if(e.loading)return`<div class="rgload"><span class="rgspin"></span>Carregando regras…</div>`;
 if(!e.x)return`<div class="empty">Conteúdo não encontrado. <a href="#biblioteca/${encodeURIComponent(cat)}">Voltar</a></div>`;
 const{m,x,file}=e;let body='',facts=[];
 if(x.intro)body=`<div class="rgmd">${m.intro}</div>`;
 else if(m.stat&&x.c)body=statBlock(x);
 else if(x.gloss)body=`<div class="rgtoc">${[...new Set(x.gloss.map(g=>norm(g.t)[0].toUpperCase()))].map(L=>`<button data-rgletter="${L}">${L}</button>`).join('')}</div>${x.gloss.map(g=>`<section class="rgsec rggl" data-l="${norm(g.t)[0].toUpperCase()}"><h3 class="rgst">${esc(g.t)}</h3><div class="rgmd">${g.html}</div></section>`).join('')}`;
 else if(x.secs)body=toc(x.secs)+secsHtml(x.secs);
 else body=`<div class="rgmd">${md(x.md,{skipTitle:x.name,heads:x.heads})}</div>`;
 if(m.stat)facts=[['Tamanho',x.size],['Tipo',x.type],['Nível de desafio',x.cr]].filter(a=>a[1]);else if(m.facts)facts=m.facts(x);else if(m.list&&m.list.cols)facts=m.list.cols.map(([k,l])=>[l,Array.isArray(x[k])?x[k].join(', '):x[k]]).filter(a=>a[1]&&a[1]!=='—');
 const tags=[x.sub&&!(m.list&&m.list.cols&&m.list.cols.some(c=>c[0]==='sub'))?x.sub:''].filter(Boolean);
 const list=(m.entries||[]);const i=list.indexOf(x);const nav=i>=0&&list.length>1?`<div class="rgnav">${i>0?`<a href="${href(cat,file,list[i-1].id)}">‹ ${esc(list[i-1].name)}</a>`:'<span></span>'}${i<list.length-1?`<a href="${href(cat,file,list[i+1].id)}">${esc(list[i+1].name)} ›</a>`:''}</div>`:'';
 return`<div class="rg rgent">${sovereign(cat)}${facts.length?`<div class="rgfacts">${facts.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>`:''}${tags.length?`<div class="rgtags">${tags.map(t=>`<span class="pill">${esc(t)}</span>`).join('')}</div>`:''}<div class="box rgbody">${body}</div>${nav}</div>`}
const cnt=x=>srdOn(x[0])?[x[0],SRD24_COUNTS[x[0]],'registro','registros']:w24on(x[0])&&srdEdition()==='2014'?[x[0],...W24[x[0]].slice(1)]:x;
function count(cat){return srdFiles(cat).reduce((a,x)=>a+cnt(x)[1],0)}
function countTxt(cat){const c=srdFiles(cat);if(!c.length)return'';return c.map(x=>{x=cnt(x);return pl(x[1],x[2],x[3])}).join(' · ')}

/* interações próprias (não abrem nada: só rolam a página ou filtram) */
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rgjump],[data-rgletter],[data-rgmore],[data-rgedition]');if(!b)return;
 if(b.dataset.rgedition){try{localStorage.setItem('rpg.ruleset',b.dataset.rgedition)}catch(e){}for(const k of Object.keys(DATA))delete DATA[k];for(const k of Object.keys(ST))delete ST[k];if(typeof location!=='undefined'&&location.reload){location.reload();return}if(window.RGrender)window.RGrender();return}
 if(b.dataset.rgjump!=null){const s=[...document.querySelectorAll('#main .rgsec .rgst')].filter(x=>!x.closest('.rgent')||true);const want=b.textContent.trim();const t=s.find(x=>x.firstChild&&x.firstChild.textContent.trim()===want);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
 else if(b.dataset.rgletter){const t=document.querySelector(`#main .rggl[data-l="${b.dataset.rgletter}"]`);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
 else if(b.dataset.rgmore){if(window.RGmore)window.RGmore(b.dataset.rgmore)}});
document.addEventListener('change',ev=>{const el=ev.target;if(el.dataset&&el.dataset.rgf&&window.RGfilter){window.RGfilter(el.dataset.rgf,el.value);el.blur()}});

window.RG={noUA,W24,w24on,sovereign,CATS,NEWCATS,catView,entryView,entryName,count,countTxt,md,edition:srdEdition,has:c=>!!CATS[c],_A:A,_DATA:DATA};
})();
