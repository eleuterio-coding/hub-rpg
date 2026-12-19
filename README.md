## Edição 2024 — padrão do Hub

O Hub usa o **SRD 5.2.1 de D&D 2024** como padrão na Biblioteca e no criador de personagens. Para consultar materiais históricos, abra a Biblioteca e escolha **Consultar legado de 2014**. A escolha muda a edição no navegador; os arquivos antigos foram mantidos, e as fichas novas são marcadas com `rulesEdition: '2024'`.

### Fontes e escopo

As fontes 2024 encontram-se em `regras/2024/*.json`: 16 catálogos com atribuição individual e texto original em inglês do **System Reference Document 5.2.1**. **Monstros** já possui 330 fichas do SRD 5.2.1 em `regras/pt/monstros.json`; o módulo transversal **Regras** também já usa esse SRD. A licença é **Creative Commons Attribution 4.0**. A fonte é https://www.dndbeyond.com/srd e a licença https://creativecommons.org/licenses/by/4.0/legalcode.

Este projeto usa a transcrição comunitária de Markdown do SRD para montar os lotes de 2024, preservando a atribuição do autor do SRD. **A transcrição ainda não foi auditada integralmente, palavra a palavra, contra o PDF oficial.** Textos traduzidos de módulos antigos não são apresentados como traduções oficiais de 2024.

O SRD não cobre todas as opções do `Player's Handbook` de 2024, nem todos os suplementos posteriores. Por isso o criador de 2024 só oferece as **12 classes básicas, 9 espécies, 4 antecedentes do SRD e Guia (2024, com fonte específica), 12 subclasses do SRD, 17 talentos e 339 magias do SRD**. **Artífice, outras subclasses, outras espécies e regras exclusivas de suplementos não foram convertidas por suposição.** Os registros antigos continuam disponíveis exclusivamente no modo legado e não contam como regras oficiais de 2024. As Regras da Casa continuam tendo precedência explícita, inclusive a progressão universal de talentos da mesa.

### Progressões e fichas

O arquivo `criacao-2024.js` estrutura as tabelas de classes do SRD e substitui a camada antiga no carregamento: todas as subclasses das 12 classes básicas no nível 3, magia de Patrulheiro/Paladino no nível 1, Maestria em Armas, Ordens Divina/Primordial, invocações e Metamagia nos níveis atualizados. As 9 espécies não aplicam aumentos raciais de atributo fixos: os aumentos são definidos pelo antecedente e pelas Regras da Casa em vigor. As opções de equipamento inicial das classes usam quantidades e ouro de 2024, sem os dados de ouro iniciais de 2014.

Fichas salvas anteriormente **não são regravadas automaticamente**: ao abri-las no editor 2024 aparece um aviso de revisão. Antes de salvar novamente, revise escolhas e valores. Para uma mesa existente que use o legado, altere a edição no seletor da Biblioteca. É necessário atualizar a página após o primeiro carregamento da nova versão.

### Testes

- `node --test tests/migracao2024.test.mjs`: valida as fontes 2024 e escolhas mecânicas essenciais.
- `node --test tests/forja.test.mjs`: verifica a importação dos encontros da Forja.
- Os testes de integração antigos foram elaborados para dados do crawler de 2014 e podem precisar de atualização. A migração **não equivale** a uma auditoria completa de cálculos por classe, subclasse, espécie, magia e item, nem a uma aprovação automática de fichas antigas.

# Hub de RPG

Mesa virtual em português para mestre e jogadores: campanhas, aventuras, sessões, NPCs, locais, regras, encontros com iniciativa, fichas de personagem e rolagem de dados, tudo em tempo real.

- O **mestre** vê e edita tudo. Cada item nasce oculto e pode ser liberado para todos ou só para jogadores escolhidos. As notas do mestre nunca são liberadas.
- Os **jogadores** criam conta, pedem para entrar e só veem a mesa depois que o mestre aprova. Cada um edita as próprias fichas e rolagens.
- As permissões são garantidas pelas regras do Firestore (`firestore.rules`), não só pela tela. Veja os testes em `tests/`.
- **Imagens** (retratos, mapas, ilustrações) ficam guardadas dentro da própria mesa, no Firestore: o navegador reduz e comprime cada imagem (WebP) antes de enviar e a divide em pedaços de até 700 KB. Cada imagem tem a mesma visibilidade do item a que pertence. Isso evita o Storage, que exige o plano pago.
- Sistema de regras provisório: d20 genérico (6 atributos, PV, CA, iniciativa).

Custo zero: o site fica no GitHub Pages (grátis para repositório público) e os dados no plano gratuito (Spark) do Firebase: Authentication e Firestore. Nada aqui exige o plano Blaze nem instalar nada no computador.

Site: https://eleuterio-coding.github.io/hub-rpg/

## Publicar

1. No [console do Firebase](https://console.firebase.google.com/project/teais-de-anansi), em **Authentication > Sign-in method**, deixe **E-mail/senha** ativado. Em **Authentication > Configurações > Ações do usuário**, deixe **Ativar criação (inscrição)** marcado, senão ninguém consegue criar conta.
2. Em **Firestore Database > Regras**, cole o conteúdo de `firestore.rules` e clique em **Publicar**.
3. No GitHub, em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`. Cada push no `main` atualiza o site em um ou dois minutos.
4. Abra o site, crie sua conta e clique em **Sou o mestre: assumir a mesa**. Faça isso antes de mandar o link para qualquer pessoa: a primeira conta que assumir vira o mestre.
5. Mande o link aos jogadores. Os pedidos aparecem na aba **Usuários** para você aprovar.

## Estrutura

- `index.html`: o aplicativo inteiro (HTML, CSS e JavaScript, sem etapa de build).
- `config.js`: configuração web do Firebase (pública por natureza).
- `firestore.rules`: quem pode ler e escrever o quê.
- Coleções: `hub_config` (quem é o mestre), `hub_access` (jogadores aprovados), `hub_members` (pedidos), `hub_gm` (tudo do mestre), `hub_pub` (liberado a todos), `hub_whispers/{uid}` (liberado a um jogador), `hub_live` (combate e mensagem), `hub_chars`, `hub_rolls`, `hub_names`, `hub_img` (pedaços das imagens).

## A Forja da Fúria — encontros e combates

O mestre encontra em **Encontros** e **Combates** o botão **Importar encontros da Forja**. Na primeira importação, pode escolher uma campanha existente ou criar outra. A importação cria uma aventura, 7 sessões com cenas vinculadas, 23 encontros (5 de combate), 6 NPCs e 5 locais. Todos os registros começam **ocultos** e não iniciam qualquer combate. Reimportar não duplica a aventura.

O roteiro de origem é [Forja da Fúria](https://github.com/eleuterio-coding/forja-da-furia). CDs, criaturas e efeitos presentes nas cenas são propostas do roteiro e precisam da validação do mestre. **Não são inventados PV, CA, ataques ou fichas**: combates importados que não têm referência mecânica ficam como **ficha pendente**. Ao abrir um combate, clique em **Trazer inimigos do encontro**, selecione cada criatura e use **Definir / corrigir PV, CA e iniciativa**, conforme a edição de D&D escolhida. Combates com ficha pendente não são enviados ao painel dos jogadores. Os jogadores podem ser adicionados no painel de Combates.

A importação grava apenas quando o mestre autenticado clicar no botão; o repositório não tem acesso direto aos dados privados de Firestore da sua mesa. Execute a checagem estática de regressão com `node --test tests/forja.test.mjs`.

## Limites do plano gratuito

50 mil leituras e 20 mil gravações por dia no Firestore, e 100 GB de banda por mês no GitHub Pages. O Firestore gratuito guarda 1 GB: com imagens comprimidas (em geral de 100 a 600 KB cada), cabem milhares. Para um grupo de mesa isso sobra com folga.
