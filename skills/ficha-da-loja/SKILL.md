---
name: ficha-da-loja
description: Cria a pasta de uma loja e a Ficha dela (tipo de loja, país, idioma, frete, prazo, devolução, cupom e demais dados), ou completa e corrige uma Ficha que já existe. Use para "crie a ficha da minha loja", "loja nova", "começar uma loja do zero", "complete a ficha", "mude o frete na ficha", "qual é a ficha da loja".
allowed-tools: Bash(node *)
---

# Ficha da loja

A Ficha é a fonte dos valores da loja: tudo o que os módulos escrevem na loja, nas políticas e nos anúncios sai dela. Sem a Ficha mínima, nada é feito na loja. É a etapa 2 da trilha.

Os valores são do usuário. Você pergunta e grava; nunca preenche um campo com um valor que ele não deu, e nunca apresenta um valor como "o normal" sem ter de onde tirar. Três exceções, que são padrão do produto e não se perguntam: frete, prazo de entrega, e o idioma e a moeda, que saem do país de venda.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/coleta.mjs"
```

A coleta diz se a pasta está preparada, quais lojas existem e o que falta em cada Ficha. Se a pasta não está preparada, pare e diga que antes é preciso preparar a pasta das lojas, com o pedido "prepare a minha pasta de lojas" (skill `instalar`).

Se existir `_sistema/base/paises/<país>/`, leia dali o que o país costuma pedir (moeda, idioma, tratamento) para fazer perguntas melhores. Se não existir, siga sem: é o normal para quem não tem módulo.

## O que grava

- A subpasta da loja, com `loja.md` e `historico.md`.
- Os campos da Ficha, a situação da etapa 2 e as pendências, sempre pelo script (ele mantém o formato que os outros scripts leem).
- `painel.html` da loja: o script atualiza o painel a cada gravação.

## O que fica com o usuário

Todos os valores. E a decisão de quando a Ficha está boa.

## Como trabalha

### Loja nova

0. Veja na coleta a linha `CANDIDATOS`. Se o usuário analisou produtos antes de ter loja (etapa 0), o `candidatos.md` da pasta guarda o país e o tipo de loja que ele disse pretender e o produto que escolheu. **Parta dali**: repita os dois valores e pergunte se continuam valendo, em vez de perguntar do zero. "Ainda não sei" não é valor: pergunte. O valor só entra na Ficha depois da confirmação dele. Se há produto escolhido, cite qual é.

1. Escolha você o **nome da subpasta** e diga qual é, em uma linha: curto, em minúsculas, com letras, números e hífen (o nome da loja, se ele já tem; senão, o tipo de loja e o país, como `moda-de`). Não é pergunta. Não precisa ser o nome da loja. Se ele ainda não tem nome para a loja, use um provisório: ele serve só de título do arquivo. O campo "Nome da loja" da Ficha só recebe o nome definitivo, e até lá aparece como "(a preencher)".

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" criar --loja <subpasta> --nome "<nome ou nome provisório>"
   ```

2. Pergunte em **blocos pequenos**, na ordem abaixo, e grave cada bloco ao receber a resposta. Não mostre um formulário com tudo de uma vez.

   | Bloco | Campos | Observação |
   |---|---|---|
   | O que a loja vende | Tipo de loja, Largura, Público | Tipo é uma das sete famílias: Moda, Casa, Beleza e bem-estar, Pets, Crianças, Presentes e datas, Variada. Largura: nichada (uma categoria só) ou big nicho (a família inteira); na Variada, "não se aplica". Se ele ainda não decidiu, é a etapa 0 da trilha: ofereça o modo guiado e deixe os campos como estão |
   | Onde vende | País de venda, Idioma, Moeda | Um país por loja. Pergunte só o país: Idioma e Moeda são os do país de venda (o que o comprador lê e paga); preencha os dois e diga em uma linha quais ficaram. O nome da loja e o idioma do painel da Shopify são escolha do usuário ao criar a loja, e não precisam bater com isso |
   | Condições | Devolução, Cupom de boas-vindas | Valem para a loja inteira e para as políticas. **Frete e Prazo de entrega não se perguntam**: a Ficha já nasce com "Grátis" e "8 a 12 dias úteis", o padrão do produto para toda loja. Diga isso em uma linha ao mostrar a Ficha; só mude se o usuário pedir outro valor. Na devolução e no cupom, se ele pedir uma sugestão, só sugira se houver a folha do país em `_sistema/base/paises/`, e diga que é sugestão; sem a folha, diga que não tem de onde tirar e que o valor pode vir depois |
   | A loja na Shopify | Endereço .myshopify.com | Se a loja ainda não foi criada, o campo fica "(a preencher)" e isso vira o próximo passo |
   | Depois | Nome da loja, E-mail de atendimento, Domínio, Conta Google da loja, Dados da empresa, Tom dos textos | Ficam para depois e não se perguntam agora: diga em uma linha que cada um entra na Ficha quando existir. Se ele já disse algum na conversa, grave |

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" ficha --loja <subpasta> --campo "País de venda" --valor "<valor>" --campo "Idioma" --valor "<valor>"
   ```

   O script recusa nome de campo errado e diz quais existem. "Cupom soma com desconto por quantidade" já nasce "não" e não se pergunta. Frete e Prazo de entrega também já nascem preenchidos.

3. Empresa: pergunte só se a abertura da empresa já está resolvida. Se não está, acrescente a pendência (ela não trava nada aqui):

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" pendencia --loja <subpasta> --item "Resolver a abertura da empresa" --etapa 1 --espera usuário
   ```

   Se havia produto escolhido antes da loja e o módulo Minerador está instalado, chame a skill `minerador:analisar-produto` para levar o escolhido para a pasta da loja nova. Sem o módulo, copie a linha do escolhido para `<loja>/candidatos.md`, no formato da seção 5 de `_sistema/base/estrutura.md`.

4. Mostre a Ficha de volta, em tabela, com o que ficou "(a preencher)" separado em duas listas: o que falta para destravar a loja (Ficha mínima) e o que pode vir depois. É para ele ver, não para confirmar: siga para o passo 5 sem esperar resposta; se algo estiver errado, ele diz e você corrige.

5. Grave o próximo passo e abra o painel (ele já está atualizado; o comando só abre no navegador):

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" proximo --loja <subpasta> --texto "<o próximo passo, em uma frase>"
   node "${CLAUDE_PLUGIN_ROOT}/scripts/painel.mjs" --loja <subpasta> --abrir
   ```

### Completar ou corrigir

Rode a coleta com `--loja <subpasta>`, mostre o que falta e pergunte só isso. Para corrigir um valor, grave e diga em uma linha o valor antigo e o novo, sem pedir confirmação. Se o valor corrigido é frete, prazo, devolução ou cupom e a loja já está montada, avise que a loja e as políticas precisam acompanhar e deixe isso como pendência do agente.

### Ao terminar

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" historico --loja <subpasta> --skill ficha-da-loja --texto "<o que foi preenchido ou corrigido>. Próximo: <próximo passo>."
node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill ficha-da-loja --loja <subpasta> --pedido "<o que ele pediu>" --fez "<campos gravados; o que ficou a preencher>" --sim "-" --erro "<mensagem exata, ou ->" --proximo "<próximo passo>"
node "${CLAUDE_PLUGIN_ROOT}/scripts/github.mjs" guardar --mensagem "Ficha da loja <subpasta>"
```

No registro de uso vão os nomes dos campos, não os valores.

## Modos

| O usuário diz | Modo |
|---|---|
| "crie a ficha", "loja nova" | Loja nova |
| "complete a ficha", "o que falta na ficha" | Completar |
| "mude o frete", "o cupom agora é outro" | Corrigir |
| "mostre a ficha" | Só ler e mostrar |

## O que não faz

- Não inventa nem completa valor por conta própria, nem com "exemplo".
- Não cria a loja na Shopify, não compra domínio e não cria conta.
- Não escreve texto da loja nem política.
- Não guarda senha, token ou dado de cliente da loja.

## Próximo passo

**Ficha feita dentro de outro pedido.** Se o usuário pediu para montar a loja, começar ou iniciar, e a Ficha nasceu no caminho, não encerre aqui nem diga a frase do próximo passo: grave o histórico e o registro (seção "Ao terminar") e volte, na mesma resposta, para o pedido dele (a montagem segue do passo em que parou: a loja na Shopify). Sem o módulo Loja, siga para a etapa 3 pelo caminho manual do modo guiado.

Com a Ficha mínima completa: a etapa 3, loja montada (módulo Loja, ou o caminho manual pelo modo guiado). Com a Ficha incompleta: o que falta, começando pelo endereço .myshopify.com. Para ver onde a loja está: "onde estou" (skill `situacao`).

## Erros já corrigidos

Nenhum registrado nesta versão.
