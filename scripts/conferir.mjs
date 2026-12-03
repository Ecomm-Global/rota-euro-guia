// Guia: confere as ferramentas deste computador. Só lê; não instala nada.
// Uso: node conferir.mjs [--registrar <pasta-das-lojas>] [--json]
import { existsSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { homedir, platform, release } from "node:os";
import { argumentos, programa, registrarInstalacao, rodar } from "./lib/comum.mjs";
import { gitDisponivel } from "./instalar.mjs";

function primeiraLinha(t) {
  return String(t || "").split("\n")[0].trim();
}

const achar = (nome) => programa(nome);

export function conferir() {
  const itens = [];
  const item = (nome, situacao, detalhe, paraQue) => itens.push({ nome, situacao, detalhe, paraQue });

  const so = platform() === "darwin" ? `macOS ${primeiraLinha(rodar("sw_vers", ["-productVersion"]).saida) || release()}` : `${platform()} ${release()}`;
  item("Sistema", "ok", so, "");

  item("Node", "ok", process.version, "rodar os scripts do produto");

  if (gitDisponivel()) item("Git", "ok", primeiraLinha(rodar("git", ["--version"]).saida), "guardar o histórico da pasta das lojas e instalar módulos");
  else item("Git", "falta", "não instalado", "guardar o histórico da pasta das lojas e instalar módulos");

  const gh = achar("gh", ["/opt/homebrew/bin/gh", "/usr/local/bin/gh"]);
  if (!gh) item("GitHub (gh)", "falta", "não instalado", "cópia privada da pasta no GitHub e acesso aos módulos comprados");
  else {
    const st = rodar(gh, ["auth", "status"]);
    const texto = st.saida + "\n" + st.erro;
    const conta = (texto.match(/account (\S+)/) || [])[1];
    if (st.ok && conta) item("GitHub (gh)", "ok", `instalado; conta ${conta}`, "cópia privada da pasta no GitHub e acesso aos módulos comprados");
    else item("GitHub (gh)", "sem login", "instalado, sem conta conectada", "cópia privada da pasta no GitHub e acesso aos módulos comprados");
  }

  const claude = achar("claude", [join(homedir(), ".local", "bin", "claude")]);
  if (claude) item("Claude Code (comando claude)", "ok", primeiraLinha(rodar(claude, ["--version"]).saida) || claude, "atualizar o produto");
  else item("Claude Code (comando claude)", "falta", "comando não encontrado", "atualizar o produto");

  const shopify = achar("shopify", ["/opt/homebrew/bin/shopify", "/usr/local/bin/shopify"]);
  if (shopify) item("Shopify CLI", "ok", primeiraLinha(rodar(shopify, ["version"]).saida) || shopify, "montar a loja (a partir da etapa 3)");
  else item("Shopify CLI", "mais tarde", "não instalado; só é preciso a partir da etapa 3", "montar a loja (a partir da etapa 3)");

  if (platform() === "darwin") {
    const chrome = ["/Applications/Google Chrome.app", join(homedir(), "Applications", "Google Chrome.app")].find((c) => existsSync(c));
    if (chrome) item("Google Chrome", "ok", "instalado (a extensão do Claude se confere no próprio Chrome)", "o Claude trabalhar nas páginas da loja e das contas de anúncio");
    else item("Google Chrome", "mais tarde", "não instalado; é preciso quando uma etapa usar o navegador", "o Claude trabalhar nas páginas da loja e das contas de anúncio");
  }
  return itens;
}

function principal() {
  const a = argumentos();
  const itens = conferir();
  if (a.registrar && a.registrar !== true) {
    const pasta = resolve(a.registrar);
    for (const i of itens) {
      registrarInstalacao(pasta, `Conferência: ${i.nome}`, i.situacao === "ok" ? "ok" : i.nome === "Git" ? "falhou" : "adiado", i.detalhe);
    }
  }
  if (a.json) {
    process.stdout.write(JSON.stringify(itens, null, 2) + "\n");
    return;
  }
  const largura = Math.max(...itens.map((i) => i.nome.length));
  for (const i of itens) process.stdout.write(`${i.situacao.toUpperCase().padEnd(10)} ${i.nome.padEnd(largura)}  ${i.detalhe}\n`);
  const faltam = itens.filter((i) => i.situacao === "falta" || i.situacao === "sem login");
  process.stdout.write(faltam.length ? `\nFalta resolver: ${faltam.map((i) => i.nome).join(", ")}.\n` : "\nNada falta para a instalação.\n");
}

if (process.argv[1] && basename(process.argv[1]) === "conferir.mjs") principal();
