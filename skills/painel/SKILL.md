---
name: painel
description: Gera e abre o painel da loja (painel.html), a página que mostra a trilha, a etapa atual, os próximos passos, o que espera o usuário e a Ficha. Use para "abre o painel", "atualize o painel da loja", "quero ver a minha loja".
allowed-tools: Bash(node *)
---

# Painel da loja

O painel é uma página que fica na pasta da loja e abre no navegador com dois cliques. Ele é gerado do `loja.md`: mostra o que está gravado, nada além. Os scripts do Guia atualizam o painel a cada gravação; esta skill serve para abrir, ou para gerar de novo depois de uma edição feita à mão.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

O `loja.md` da loja e a trilha, pelo script.

## O que grava

`<loja>/painel.html` e a linha no registro de uso.

## O que fica com o usuário

Nada: é só olhar. Se algo no painel estiver errado, o que se corrige é o `loja.md` (pela skill da etapa, ou pela `ficha-da-loja`), e o painel é gerado de novo.

## Como trabalha

1. Uma loja:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/painel.mjs" --loja <subpasta> --abrir
   ```

   Todas as lojas, sem abrir:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/painel.mjs" --todas
   ```

   Sem dizer a loja, o script lista as que existem: com uma só, use-a; com várias, pergunte.

2. Diga onde o arquivo ficou e que ele abriu no navegador. Se não abriu, diga para abrir o arquivo `painel.html` da pasta da loja com dois cliques.
3. Diga em duas linhas o que o painel mostra hoje: a etapa atual e quantos itens esperam por ele. O painel tem um botão para a versão clara, boa para ler e imprimir.

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill painel --loja <subpasta> --pedido "<o que ele pediu>" --fez "painel gerado" --sim "-" --erro "<mensagem exata, ou ->" --proximo "-"
```

## Modos

| O usuário diz | O que fazer |
|---|---|
| "abre o painel", "atualize o painel" | Gerar e abrir |
| "atualize os painéis" | Gerar de todas as lojas |

## O que não faz

- Não muda o `loja.md`.
- Não publica o painel em lugar nenhum: é um arquivo no computador do usuário.
- Não mostra nada que não esteja gravado na pasta da loja.

## Próximo passo

O que o próprio painel mostra em "Próximos passos". Para decidir entre eles: "o que faço agora" (skill `situacao`).

## Erros já corrigidos

Nenhum registrado nesta versão.
