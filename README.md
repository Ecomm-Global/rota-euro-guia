# Guia

O Guia faz parte do Ecomm Global - Rota Euro. Ele prepara a pasta das suas lojas, cria a Ficha de cada loja, mostra em que etapa cada uma está e conduz o próximo passo.

## Como instalar

Siga o manual de instalação do Ecomm Global - Rota Euro. Em resumo, com o Claude Code, o Git e o Node instalados:

```
claude plugin marketplace add https://github.com/Ecomm-Global/rota-euro-catalogo.git
claude plugin install guia@rota-euro
```

Depois abra o Claude na pasta das suas lojas e diga: `Instale o Guia nesta pasta.`

## O que ele traz

| Pedido | O que acontece |
|---|---|
| "Instale o Guia nesta pasta" | Confere o computador e prepara a pasta das lojas |
| "Crie a ficha da minha loja" | Cria a pasta da loja e a Ficha |
| "Onde estou?" | Mostra a etapa da loja e os próximos passos |
| "O que está atrasado?" | Mostra o que o calendário da loja pede |
| "Me guia nesta etapa" | Caminho manual da etapa, um passo por vez |
| "Abre o painel da loja" | Gera e abre a página da loja |
| "Faxina" | Arruma o arquivo de estado da loja |
| "Atualize o Rota Euro" | Busca a versão nova |

O Guia guarda um registro do que fez em `_sistema/registro/`, na sua pasta. Esse registro fica no seu computador e só sai dele se você mandar.

## Direitos

Este repositório é público para facilitar a instalação. Público não quer dizer livre: o Guia não é software livre nem de código aberto. Você pode instalar e usar nas suas próprias lojas; não pode copiar, redistribuir, vender nem usar para montar outro produto. O texto completo está no arquivo `LICENSE`.
