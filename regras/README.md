# Regras

- `pt/`: `regras-da-casa.json`, `maldicoes.json` e `equipamentos-de-aventura.json` (texto em inglês, já em metros)
- `en/`: `house-rules.json`, `curses.json` e `adventuring-gear.json`

As regras antigas e o SRD foram apagados em 22/12/2026. Equipamentos de Aventura e Regras (`srd-rules.json` / `regras-srd.json`) usam só texto do SRD 5.2.1 (CC BY 4.0), com a atribuição no fim da página. As regras vieram de github.com/downfallx/dnd-5e-srd-markdown, conferidas com outra conversão do mesmo documento.

**Regra da versão English:** os títulos das colunas ficam em português e todo o conteúdo fica em inglês, sem termos em português. Vale para `regras/en` e para os itens importados (campo `en`). O teste `importar.test.mjs` confere os arquivos.

Um módulo novo precisa do arquivo aqui, de um adaptador e de uma linha em `CATS` no `regras.js`, e do nome em inglês no `i18n.js`.
