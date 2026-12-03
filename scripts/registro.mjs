// Guia: grava uma linha no registro, que fica em _sistema/registro/ e não sai do computador.
// Uso:
//   node registro.mjs uso --skill <nome> --loja <subpasta ou -> --pedido "..." --fez "..." --sim "..." --erro "..." --proximo "..." [--pasta <pasta-das-lojas>]
//   node registro.mjs instalacao --passo "..." --resultado ok|falhou|adiado|pulado --detalhe "..." [--pasta <pasta-das-lojas>]
//   node registro.mjs ver [instalacao|uso] [--pasta <pasta-das-lojas>]     mostra as últimas linhas
import { join, resolve } from "node:path";
import { COLUNAS_USO, agora, argumentos, ler, registrar, registrarInstalacao, sair, situarPasta } from "./lib/comum.mjs";

const a = argumentos();
const modo = a._[0];
const onde = situarPasta(resolve(a.pasta && a.pasta !== true ? a.pasta : process.cwd()));
if (!onde.pastaLojas) sair("Esta pasta não é uma pasta das lojas preparada (falta _sistema/). Rode a instalação do Guia primeiro.");
const pasta = onde.pastaLojas;
const v = (nome) => (a[nome] && a[nome] !== true ? String(a[nome]) : "-");

if (modo === "uso") {
  if (v("skill") === "-") sair("Falta --skill.");
  registrar(join(pasta, "_sistema", "registro", "uso.md"), "Registro de uso", COLUNAS_USO,
    [agora(), v("skill"), v("loja"), v("pedido"), v("fez"), v("sim"), v("erro"), v("proximo")]);
  process.stdout.write("Linha gravada em _sistema/registro/uso.md\n");
} else if (modo === "instalacao") {
  if (v("passo") === "-") sair("Falta --passo.");
  const r = v("resultado");
  if (!["ok", "falhou", "adiado", "pulado"].includes(r)) sair("--resultado deve ser ok, falhou, adiado ou pulado.");
  registrarInstalacao(pasta, v("passo"), r, v("detalhe"));
  process.stdout.write("Linha gravada em _sistema/registro/instalacao.md\n");
} else if (modo === "ver") {
  const qual = a._[1] === "uso" ? "uso" : "instalacao";
  const linhas = ler(join(pasta, "_sistema", "registro", `${qual}.md`)).split("\n").filter((l) => l.startsWith("|"));
  process.stdout.write((linhas.length ? [...linhas.slice(0, 2), ...linhas.slice(2).slice(-25)].join("\n") : `(registro de ${qual} vazio)`) + "\n");
} else {
  sair("Uso: node registro.mjs uso|instalacao|ver ...");
}
