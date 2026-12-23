// Carimba os scripts do index.html com uma versão (?v=), para o navegador nunca misturar arquivos antigos e novos.
// Rode antes de publicar: node tests/versao.mjs   (o teste em importar.test.mjs confere)
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';import {createHash} from 'node:crypto';
const R=new URL('../',import.meta.url),rd=f=>readFileSync(new URL(f,R));
export const RX=/<script src="([\w-]+\.js)(?:\?v=\w*)?"><\/script>/g;
export function versao(){const s=String(rd('index.html')),h=createHash('sha256');for(const m of s.matchAll(RX))h.update(rd(m[1]));for(const l of['pt','en'])for(const f of readdirSync(new URL('regras/'+l+'/',R)).sort())h.update(rd(`regras/${l}/${f}`));return h.digest('hex').slice(0,10)}
if(process.argv[1]&&import.meta.url.endsWith('/'+process.argv[1].split(/[\\/]/).pop())){const v=versao();writeFileSync(new URL('index.html',R),String(rd('index.html')).replace(RX,`<script src="$1?v=${v}"></script>`));console.log(v)}
