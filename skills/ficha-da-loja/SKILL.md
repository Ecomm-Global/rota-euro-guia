---
name: ficha-da-loja
description: Cria a pasta de uma loja e a Ficha dela (tipo de loja, país, idioma, frete, prazo, devolução, cupom e demais dados), ou completa e corrige uma Ficha que já existe. Use para "crie a ficha da minha loja", "loja nova", "começar uma loja do zero", "complete a ficha", "mude o frete na ficha", "qual é a ficha da loja".
allowed-tools: Bash(node *)
---

# Ficha da loja

A Ficha é a fonte dos valores da loja: tudo o que os módulos escrevem na loja, nas políticas e nos anúncios sai dela. Sem a Ficha mínima, nada é feito na loja. É a etapa 2 da trilha.

Os valores são do usuário. Você pergunta e grava; nunca preenche um campo com um valor que ele não deu, e nunca apresenta um valor como "o normal" sem ter de onde tirar. As exceções são padrão do produto, iguais em toda loja do método, e não se perguntam:

- **Frete** "Grátis", **prazo de entrega** "8 a 12 dias úteis" e **devolução** "14 dias, a loja paga o envio de volta": a Ficha já nasce com os três.
- **Cupom de boas-vindas** de 10%, com um código curto que você sugere no idioma da loja (por exemplo `WILLKOMMEN10` numa loja em alemão). Você grava assim que o país e o idioma estão na Ficha.
- **Idioma e moeda**, que saem do país de venda.
- **Tipo de loja, largura e público**, quando o usuário já disse os produtos ou o nicho: você deduz (seção "Loja nova", bloco "O que a loja vende").

Você mostra os padrões numa linha só e muda só o que o usuário pedir.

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

0. Veja o que o usuário já disse nesta conversa (os produtos que quer vender, em links ou em palavras, o nicho, o país) e, na coleta, a linha `CANDIDATOS`. Se o usuário analisou produtos antes de ter loja (etapa 0), o `candidatos.md` da pasta guarda o país e o tipo de loja que ele disse pretender e o produto que escolheu. **Parta dali**: repita os dois valores e pergunte se continuam valendo, em vez de perguntar do zero. "Ainda não sei" não é valor: pergunte. O valor só entra na Ficha depois da confirmação dele. Se há produto escolhido, cite qual é.

1. Escolha você o **nome da subpasta** e diga qual é, em uma linha: curto, em minúsculas, com letras, números e hífen (o nome da loja, se ele já tem; senão, o tipo de loja e o país, como `moda-de`). Não é pergunta. Não precisa ser o nome da loja. Se ele ainda não tem nome para a loja, use um provisório: ele serve só de título do arquivo. O campo "Nome da loja" da Ficha só recebe o nome definitivo, e até lá aparece como "(a preencher)".

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" criar --loja <subpasta> --nome "<nome ou nome provisório>"
   ```

   **Produtos ditos na conversa**, logo depois de criar a pasta, na mesma resposta. Se o usuário disse os produtos que quer vender (links ou descrição), anote cada um em `<loja>/candidatos.md`, no mesmo formato da seção 5: o nome, o link (ou `-` se ele só descreveu), o país e o tipo de loja da Ficha, a data, a folha `-` e a decisão `escolhido em AAAA-MM-DD: dito pelo usuário ao começar a loja`. É dali que o cadastro de produto parte depois. Se o arquivo já existe, acrescente as linhas na tabela; não apague nada. Sem link, diga que o cadastro vai precisar da página do produto numa loja que já o vende, e que ele traz o link na hora do cadastro.

2. Pergunte em **blocos pequenos**, na ordem abaixo, e grave cada bloco ao receber a resposta. Não mostre um formulário com tudo de uma vez. **Dentro da montagem da loja** (o usuário pediu para montar, começar ou iniciar), o pouco que faltar (em geral só o país de venda) vai na mensagem da montagem que pede o endereço da loja, para o usuário responder tudo de uma vez. Essa mensagem leva, além do que falta na Ficha: o endereço `.myshopify.com` e a conta Shopify (ou o caminho para criar a loja); a pergunta "Se já sabe quais produtos quer vender, me mande os links ou diga quais são. Se tem uma loja de referência ou de concorrente, mande também." (só a parte da referência, se ele já disse os produtos), dizendo que nada disso é obrigatório; e, numa frase, como vai ser: com o endereço, ele fica uns minutos para aprovar o acesso, o plano e as ligações; depois pode sair, e volta para escolher a identidade.

   | Bloco | Campos | Observação |
   |---|---|---|
   | O que a loja vende | Tipo de loja, Largura, Público | Tipo é uma das sete famílias: Moda, Casa, Beleza e bem-estar, Pets, Crianças, Presentes e datas, Variada. Largura: nichada (uma categoria só) ou big nicho (a família inteira); na Variada, "não se aplica". **Se ele já disse os produtos ou o nicho, não pergunte**: deduza o tipo pela família dos produtos, a largura como big nicho (nichada só se ele disse que quer uma categoria só) e o público pelo que os produtos indicam; grave e diga numa linha ("Pelos produtos, a loja fica Moda, a família inteira, para o público feminino; se quiser diferente, é só dizer"). Pergunte só o que os produtos não deixam claro. Se ele ainda não sabe o que vender, é a etapa 0 da trilha: ofereça o modo guiado e deixe os campos como estão |
   | Onde vende | País de venda, Idioma, Moeda | Um país por loja. Pergunte só o país: Idioma e Moeda são os do país de venda (o que o comprador lê e paga); preencha os dois e diga em uma linha quais ficaram. O nome da loja e o idioma do painel da Shopify são escolha do usuário ao criar a loja, e não precisam bater com isso |
   | Condições | Frete, Prazo de entrega, Devolução, Cupom de boas-vindas | **Não se perguntam.** Valem para a loja inteira e para as políticas. Frete, prazo e devolução já nascem na Ficha. O cupom você grava assim que o país e o idioma estiverem gravados: `<CÓDIGO>, 10%`, com o código no idioma da loja. Diga os quatro numa linha ao mostrar a Ficha; só mude se o usuário pedir outro valor |
   | A loja na Shopify | Endereço .myshopify.com | Se a loja ainda não foi criada, o campo fica "(a preencher)" e isso vira o próximo passo |
   | Depois | Nome da loja, E-mail de atendimento, Domínio, Conta Google da loja, Dados da empresa, Tom dos textos | Ficam para depois e não se perguntam agora: diga em uma linha que cada um entra na Ficha quando existir. Se ele já disse algum na conversa, grave |

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" ficha --loja <subpasta> --campo "País de venda" --valor "<valor>" --campo "Idioma" --valor "<valor>" --campo "Moeda" --valor "<valor>" --campo "Cupom de boas-vindas" --valor "<CÓDIGO>, 10%"
   ```

   O script recusa nome de campo errado e diz quais existem. "Cupom soma com desconto por quantidade" já nasce "não" e não se pergunta. Frete, Prazo de entrega, Devolução e "Custo das imagens geradas" também já nascem preenchidos.

3. Empresa: pergunte só se a abertura da empresa já está resolvida. Se não está, acrescente a pendência (ela não trava nada aqui):

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" pendencia --loja <subpasta> --item "Resolver a abertura da empresa" --etapa 1 --espera usuário
   ```

   Se havia produto escolhido antes da loja e o módulo Minerador está instalado, chame a skill `minerador:analisar-produto` para levar o escolhido para a pasta da loja nova. Sem o módulo, copie a linha do escolhido para `<loja>/candidatos.md`, no formato da seção 5 de `_sistema/base/estrutura.md`.

4. Mostre a Ficha de volta, em tabela, com uma linha antes dizendo os padrões, por exemplo: "Frete grátis, entrega em 8 a 12 dias úteis, devolução em 14 dias com o envio de volta pago pela loja e cupom de boas-vindas WILLKOMMEN10 de 10%: é o padrão do método; se quiser outro valor, é só dizer." Depois, o que ficou "(a preencher)" separado em duas listas: o que falta para destravar a loja (Ficha mínima) e o que pode vir depois. É para ele ver, não para confirmar: siga para o passo 5 sem esperar resposta; se algo estiver errado, ele diz e você corrige.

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

- Não inventa nem completa valor por conta própria, nem com "exemplo". Os únicos valores que nascem sem o usuário dizer são os padrões do produto do começo desta skill.
- Não cria a loja na Shopify, não compra domínio e não cria conta.
- Não escreve texto da loja nem política.
- Não guarda senha, token ou dado de cliente da loja.

## Próximo passo

**Ficha feita dentro de outro pedido.** Se o usuário pediu para montar a loja, começar ou iniciar, e a Ficha nasceu no caminho, não encerre aqui nem diga a frase do próximo passo: grave o histórico e o registro (seção "Ao terminar") e volte, na mesma resposta, para o pedido dele (a montagem segue do passo em que parou: a loja na Shopify). Sem o módulo Loja instalado (a skill `loja:montar-loja` não está na lista desta conversa), diga que a montagem é do módulo Loja, que é gratuito para quem tem o curso, e passe o comando para rodar no Terminal: `claude plugin install curso@rota-euro` (instala de uma vez a Loja e os Produtos); depois, uma conversa nova nesta pasta e a frase "Monte a minha loja.". O caminho manual pelo modo guiado fica só se ele preferir.

Com a Ficha mínima completa: a etapa 3, loja montada (módulo Loja, ou o caminho manual pelo modo guiado). Com a Ficha incompleta: o que falta, começando pelo endereço .myshopify.com. Para ver onde a loja está: "onde estou" (skill `situacao`).

## Erros já corrigidos

Nenhum registrado nesta versão.
