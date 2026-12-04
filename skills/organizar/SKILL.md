---
name: organizar
description: Faxina do arquivo de estado da loja (loja.md). Tira das pendências o que está feito ou decidido e move para o histórico, atualiza o "Estado atual" e reordena o que sobra. Mostra o plano e só grava com o sim. Use para "organiza o estado", "faxina", "limpa as pendências".
allowed-tools: Bash(node *)
---

# Organizar

Mantém o `loja.md` curto e no presente. Mexe só em dois arquivos da pasta da loja: `loja.md` e `historico.md`. Nada na loja.

Regra que não muda: **mover, nunca apagar**. O que sai do `loja.md` entra no `historico.md`.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/coleta.mjs" --loja <subpasta>
node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" faxina --loja <subpasta> --simular
```

A simulação mostra o que sairia das pendências e a ordem do que fica, sem gravar nada.

## O que grava

Depois do sim: a tabela de pendências sem os itens concluídos, uma linha no `historico.md` para cada item movido, a data do "Estado atual" e o registro de uso. O painel da loja acompanha sozinho cada gravação.

## O que fica com o usuário

Aprovar o plano da faxina. E dizer, quando houver dúvida, se um item está mesmo concluído.

## Como trabalha

1. Rode a coleta e a simulação.
2. Olhe as pendências que continuam "a fazer": se o histórico ou a conversa mostram que alguma já foi feita, **pergunte** ao usuário antes de marcar. Em dúvida, o item fica onde está.
3. Mostre o plano: o que sai (e vai para o histórico), o que fica e em que ordem, e como fica a linha "Próximo passo". Espere o sim.
4. Para marcar um item como feito ou decidido antes da faxina:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" pendencia --loja <subpasta> --item "<texto exato do item>" --situacao feito
   ```

5. Grave:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" faxina --loja <subpasta>
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" proximo --loja <subpasta> --texto "<o próximo passo, em uma frase>"
   ```

6. Se a situação de uma etapa da trilha mudou com isso, acerte-a, dizendo ao usuário qual e por quê:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" etapa --loja <subpasta> --n <número> --situacao "<não começou, em andamento, pronta ou pulada>"
   ```

7. Feche:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/github.mjs" guardar --mensagem "Faxina do estado de <subpasta>"
   node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill organizar --loja <subpasta> --pedido "<o que ele pediu>" --fez "<quantos itens movidos; etapas acertadas>" --sim "plano da faxina" --erro "<mensagem exata, ou ->" --proximo "<próximo passo>"
   ```

## Modos

| O usuário diz | O que fazer |
|---|---|
| "organiza", "faxina" | O caminho inteiro, com plano e sim |
| "só me mostra o que sairia" | Coleta e simulação, sem gravar |

## O que não faz

- Não apaga informação: move.
- Não mexe na Ficha, na seção de logins nem em ids e números de conta.
- Não mexe na loja, no tema nem em campanhas.
- Não marca item como feito por dedução.

## Próximo passo

O que o "Próximo passo" do `loja.md` disser depois da faxina. Para o quadro completo: "onde estou" (skill `situacao`).

## Erros já corrigidos

Nenhum registrado nesta versão.
