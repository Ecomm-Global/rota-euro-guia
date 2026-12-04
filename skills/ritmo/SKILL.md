---
name: ritmo
description: Mostra o que se repete na operação das lojas e está atrasado, vence nesta semana ou está em dia (revisão da semana, plano do mês, atendimento, envios, cópia no GitHub, arquivo de estado, atualização do produto). Só aponta; não executa. Use para "o que faço hoje", "o que está atrasado", "o que vence esta semana".
allowed-tools: Bash(node *)
---

# Ritmo

Aponta o que o calendário da loja pede. Quem faz é o módulo de cada linha, ou o usuário pelo caminho manual.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/coleta.mjs"
```

E a tabela do ritmo:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/trilha.mjs" ritmo
```

Para conferir uma linha do ritmo, olhe só a evidência que a tabela pede: se o arquivo existe e a data dele. Não abra arquivos inteiros.

## O que grava

Só a linha no registro de uso.

## O que fica com o usuário

Escolher o que fazer primeiro.

## Como trabalha

1. Para cada loja, percorra a tabela do ritmo e classifique cada linha: **atrasado**, **vence nesta semana**, **em dia** ou **não se aplica**.
2. Loja que ainda não anuncia não tem atraso de anúncio: não acuse revisão da semana nem plano do mês numa loja sem campanha. Loja com senha não tem atraso de atendimento nem de envio.
3. As linhas da pasta inteira saem da coleta: arquivos sem commit, pasta sem cópia no GitHub, base atrás do Guia instalado, pendências concluídas esperando faxina, estado defasado.
4. Sem evidência, a linha vai para "Não conferi". Não deduza.

Mostre assim, curto:

```
Ritmo de <loja> (ou de todas as lojas), em <data de hoje>

Atrasado
- <o quê> · desde <quando, se o arquivo diz> · quem faz: <módulo ou você>

Vence nesta semana
- ...

Em dia
- <uma linha só, com a lista>

Não conferi
- ...
```

Seção sem item não aparece. Se nada se aplica ainda (loja antes do lançamento), diga isso em uma frase e mostre a etapa atual.

Depois, pergunte se ele quer começar por algum item e encaminhe como a skill `situacao` faz: skill do módulo se estiver instalada; se não, o módulo que falta, com o comando para instalar (Loja e Produtos são gratuitos), ou o `modo-guiado`, se ele preferir.

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill ritmo --loja <subpasta ou -> --pedido "<o que ele pediu>" --fez "<quantos itens atrasados, vencendo e em dia>" --sim "-" --erro "<mensagem exata, ou ->" --proximo "<o item escolhido, ou ->"
```

## Modos

| O usuário diz | Alcance |
|---|---|
| "o que faço hoje", "o que está atrasado" | a loja da conversa, ou todas se ele não disser |
| "ritmo de todas as lojas" | todas |

## O que não faz

- Não executa a revisão, o plano, o atendimento nem a faxina: só aponta.
- Não repassa a trilha inteira (isso é da skill `situacao`).
- Não inventa prazo: "atrasado" só com data num arquivo.

## Próximo passo

O item que o usuário escolher, pela skill do módulo ou pelo `modo-guiado`.

## Erros já corrigidos

Nenhum registrado nesta versão.
