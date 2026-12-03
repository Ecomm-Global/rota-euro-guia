// Guia: mostra só o pedaço da trilha que a conversa precisa, sem abrir o arquivo inteiro.
// Uso: node trilha.mjs etapas        a tabela das etapas (módulo, skill e "pronta quando")
//      node trilha.mjs etapa <n>     a linha da etapa na tabela e o caminho manual dela
//      node trilha.mjs ritmo         a tabela do que se repete
// Lê de _sistema/base/trilha.md da pasta das lojas; se a pasta ainda não foi preparada, lê a cópia do próprio Guia.
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { etapasDaTrilha, ler, raizPlugin, sair, secao, situarPasta } from "./lib/comum.mjs";

const [modo, n] = process.argv.slice(2);
const onde = situarPasta(resolve(process.cwd()));
const naPasta = onde.pastaLojas ? join(onde.pastaLojas, "_sistema", "base", "trilha.md") : "";
const arquivo = naPasta && existsSync(naPasta) ? naPasta : join(raizPlugin(), "base", "trilha.md");
const texto = ler(arquivo);
if (!texto) sair(`Não achei a trilha em ${arquivo}.`);

/** Pedaço que começa na linha "### Etapa N" e vai até o próximo título. */
function caminhoManual(numero) {
  const linhas = texto.split("\n");
  const i = linhas.findIndex((l) => new RegExp(`^### Etapa ${numero}\\b`).test(l));
  if (i < 0) return "";
  let j = i + 1;
  while (j < linhas.length && !/^##+ /.test(linhas[j])) j++;
  return linhas.slice(i, j).join("\n").trim();
}

if (modo === "etapas") {
  process.stdout.write("## Etapas\n\n" + secao(texto, "Etapas").trim() + "\n");
} else if (modo === "etapa") {
  const numero = parseInt(n, 10);
  const e = etapasDaTrilha().find((x) => x.n === numero);
  if (!e) sair("Diga o número da etapa, de 0 a 10: node trilha.mjs etapa 3");
  process.stdout.write(`Etapa ${e.n}: ${e.nome}\nMódulo que faz esta etapa: ${e.modulo} (skill ${e.skill})\nPronta quando: ${e.pronta}\n\n${caminhoManual(numero) || "(esta etapa não tem caminho manual escrito)"}\n`);
} else if (modo === "ritmo") {
  process.stdout.write("## Ritmo\n\n" + secao(texto, "Ritmo").trim() + "\n");
} else {
  sair("Uso: node trilha.mjs etapas | etapa <n> | ritmo");
}
