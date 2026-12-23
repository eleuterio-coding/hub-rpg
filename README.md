# Hub de RPG

Mesa virtual em português para mestre e jogadores: campanhas, aventuras, sessões, NPCs, locais, regras, encontros com iniciativa, fichas de personagem e rolagem de dados, tudo em tempo real.

- O **mestre** vê e edita tudo. Cada item nasce oculto e pode ser liberado para todos ou só para jogadores escolhidos. As notas do mestre nunca são liberadas.
- Os **jogadores** criam conta, pedem para entrar e só veem a mesa depois que o mestre aprova. Cada um edita as próprias fichas e rolagens.
- As permissões são garantidas pelas regras do Firestore (`firestore.rules`), não só pela tela. Veja os testes em `tests/`.
- **Imagens** (retratos, mapas, ilustrações) ficam guardadas dentro da própria mesa, no Firestore: o navegador reduz e comprime cada imagem (WebP) antes de enviar e a divide em pedaços de até 700 KB. Cada imagem tem a mesma visibilidade do item a que pertence. Isso evita o Storage, que exige o plano pago.
- **Regras**: em 22/12/2026 a Biblioteca recomeçou do zero. Só **Regras da Casa**, **Maldições**, **Equipamentos de Aventura** **Regras** (SRD 5.2.1), **Comércio e Despesas** e **Ferramentas** (SRD 5.2.1) e **Idiomas** (formato do 3.5) têm conteúdo fixo; os outros cartões estão vazios. Veja `regras/README.md`.

Custo zero: o site fica no GitHub Pages (grátis para repositório público) e os dados no plano gratuito (Spark) do Firebase: Authentication e Firestore. Nada aqui exige o plano Blaze nem instalar nada no computador.

Site: https://eleuterio-coding.github.io/hub-rpg/

## Publicar

1. No [console do Firebase](https://console.firebase.google.com/project/teais-de-anansi), em **Authentication > Sign-in method**, deixe **E-mail/senha** ativado. Em **Authentication > Configurações > Ações do usuário**, deixe **Ativar criação (inscrição)** marcado, senão ninguém consegue criar conta.
2. Em **Firestore Database > Regras**, cole o conteúdo de `firestore.rules` e clique em **Publicar**.
3. No GitHub, em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`. Cada push no `main` atualiza o site em um ou dois minutos.
4. Abra o site, crie sua conta e clique em **Sou o mestre: assumir a mesa**. Faça isso antes de mandar o link para qualquer pessoa: a primeira conta que assumir vira o mestre.
5. Mande o link aos jogadores. Os pedidos aparecem na aba **Usuários** para você aprovar.

Antes de cada push, rode `node tests/versao.mjs`: ele carimba os scripts com `?v=`, para o navegador não misturar arquivos antigos e novos.

## Estrutura

- `index.html`: o aplicativo inteiro (HTML, CSS e JavaScript, sem etapa de build).
- `config.js`: configuração web do Firebase (pública por natureza).
- `firestore.rules`: quem pode ler e escrever o quê.
- Coleções: `hub_config` (quem é o mestre), `hub_access` (jogadores aprovados), `hub_members` (pedidos), `hub_gm` (tudo do mestre), `hub_pub` (liberado a todos), `hub_whispers/{uid}` (liberado a um jogador), `hub_live` (combate e mensagem), `hub_chars`, `hub_rolls`, `hub_names`, `hub_img` (pedaços das imagens).

## Criação de personagens e NPCs

Os dez passos continuam, mas sem regras. As tabelas de `criacao-dados.js` (classes, espécies, antecedentes, talentos, magias, armas…) estão vazias, com o formato de cada uma descrito no alto do arquivo; ao preenchê-las, os passos e as contas voltam. Enquanto não houver classes, a ficha usa 10 PV provisórios. As Regras da Casa 05 a 08 continuam no código.

- `criacao.js`: cálculo e pendências. `criacao-ui.js`: os passos. `criacao-ficha.js`: ficha e PDF.

## A Forja da Fúria — encontros e combates

O mestre encontra em **Encontros** e **Combates** o botão **Importar encontros da Forja**. Na primeira importação, pode escolher uma campanha existente ou criar outra. A importação cria uma aventura, 7 sessões com cenas vinculadas, 23 encontros (5 de combate), 6 NPCs e 5 locais. Todos os registros começam **ocultos** e não iniciam qualquer combate. Reimportar não duplica a aventura.

O roteiro de origem é [Forja da Fúria](https://github.com/eleuterio-coding/forja-da-furia). CDs, criaturas e efeitos presentes nas cenas são propostas do roteiro e precisam da validação do mestre. **Não são inventados PV, CA, ataques ou fichas**: combates importados que não têm referência mecânica ficam como **ficha pendente**. Ao abrir um combate, clique em **Trazer inimigos do encontro**, selecione cada criatura e use **Definir / corrigir PV, CA e iniciativa**, conforme a edição de D&D escolhida. Combates com ficha pendente não são enviados ao painel dos jogadores. Os jogadores podem ser adicionados no painel de Combates.

A importação grava apenas quando o mestre autenticado clicar no botão; o repositório não tem acesso direto aos dados privados de Firestore da sua mesa. Execute a checagem estática de regressão com `node --test tests/forja.test.mjs`.

## Importar itens na Biblioteca

Ligado em todos os módulos (`ON` no `importar.js`). O mestre importa um JSON (`{modulo, itens:[{nome, texto, campos}]}`) uma tabela em Markdown ou páginas em Markdown (uma por item, várias de uma vez ou uma pasta inteira); os itens vão para o Firestore da mesa, nunca para este repositório, e nascem ocultos. Um módulo inteiro cabe em poucos documentos (`hub_gm/imp-*`, até 200 KB cada), para gastar pouca cota.

O módulo `Armaduras` aparece como **Armaduras e Escudos** (`NOMES` no `importar.js`); a chave interna continua `Armaduras`, para não perder links, imagens e itens.

## Limites do plano gratuito

50 mil leituras e 20 mil gravações por dia no Firestore, e 100 GB de banda por mês no GitHub Pages. O Firestore gratuito guarda 1 GB: com imagens comprimidas (em geral de 100 a 600 KB cada), cabem milhares. Para um grupo de mesa isso sobra com folga.
