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

## Limites do plano gratuito

50 mil leituras e 20 mil gravações por dia no Firestore, e 100 GB de banda por mês no GitHub Pages. O Firestore gratuito guarda 1 GB: com imagens comprimidas (em geral de 100 a 600 KB cada), cabem milhares. Para um grupo de mesa isso sobra com folga.
