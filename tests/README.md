# Testes

- `regras.test.mjs`: 51 verificações das regras do Firestore no emulador (mestre, jogador aprovado, jogador pendente, visitante).
- `e2e.test.mjs`: fluxo completo em dois navegadores (mestre assume a mesa, jogador pede para entrar, aprovação, NPC oculto, NPC liberado só para um jogador, combate ao vivo, ficha, retrato e rolagem, imagens ocultas bloqueadas).

Rodar as regras (precisa de Node e Java):

```
npm i firebase-tools @firebase/rules-unit-testing
cp ../firestore.rules test.rules
npx firebase emulators:exec --only firestore --project demo-hub "node regras.test.mjs"
```
- `fluxos.test.mjs`: roda depois do e2e e passa por biblioteca, sessões, combate, dados secretos, visão de jogador, troca e exclusão de campanha, e tela de celular.
- `criacao.test.mjs`: criação passo a passo (Maga nível 3 com Regras da Casa 03, 05, 06, 07 e 08), ordem dos níveis e das magias, termos no feminino e neutros, ficha, PDF, NPC pelo mesmo assistente e registro do que o jogador mudou (só o mestre lê).
- `idioma.test.mjs`: o site fica sempre em português; só a Biblioteca e a criação de personagens e NPCs mudam de idioma (inglês padrão, regras/en convertidas para metros), com o seletor nessas páginas e em Configurações. Os outros testes rodam com `rpg.lang = 'pt'`.
- `regras2024.test.mjs`: em inglês, os módulos que existem no dnd2024.wikidot.com vêm do Firestore (`hub_rules`, só a mesa lê, só o mestre grava); sem eles, continua regras/en; Regras da Casa, Monstros e o português não mudam. Usa uma amostra local (`SAMPLE=...json`), nunca o texto real.
