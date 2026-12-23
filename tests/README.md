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
- `recomeco.test.mjs` (sem emulador): só Regras da Casa, Maldições e Equipamentos de Aventura têm conteúdo e a criação não tem regras, só a estrutura.
- `biblioteca-regras.test.mjs`: os 21 cartões, os vazios e os três módulos com conteúdo, em português e em inglês.
- `criacao.test.mjs`: os dez passos sem regras, ficha salva, PDF, NPC que já existia e tela em inglês.
- `idioma.test.mjs`: o site fica em português; o seletor troca o texto das regras na Biblioteca e as telas da criação (inglês padrão).
- `importar.test.mjs` (sem emulador): leitura do arquivo, comparação, pacotes e o que cada jogador recebe.
