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
