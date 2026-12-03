// Guia: atualização do produto, conduzida pelo Guia.
// 1. atualiza o catálogo; 2. atualiza cada plugin do catálogo que está instalado;
// 3. grava de novo a base e as regras desta pasta com a versão nova do Guia.
// A versão nova só passa a valer nas conversas abertas depois da atualização.
// Uso: node atualizar.mjs [--pasta <pasta-das-lojas>] [--so-ver]
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir } from "node:os";
import { CATALOGO, argumentos, ler, registrarInstalacao, rodar, situarPasta, versaoPlugin, programa } from "./lib/comum.mjs";

const a = argumentos();
const onde = situarPasta(resolve(a.pasta && a.pasta !== true ? a.pasta : process.cwd()));
const pasta = onde.pastaLojas;
const linhas = [];
const diz = (t) => linhas.push(t);
const fim = (codigo = 0) => {
  process.stdout.write(linhas.join("\n") + "\n");
  process.exit(codigo);
};

const achaClaude = () => programa("claude");

function instalados(claude) {
  const r = rodar(claude, ["plugin", "list", "--json"], { timeout: 60000 });
  if (!r.ok) return null;
  try {
    return JSON.parse(r.saida).filter((p) => String(p.id || "").endsWith("@" + CATALOGO));
  } catch {
    return null;
  }
}

const claude = achaClaude();
if (!claude) {
  diz("FALHOU  O comando claude não foi encontrado neste computador. Sem ele o Guia não consegue atualizar o produto.");
  diz("        Instale o Claude Code (manual de instalação, passo do comando claude) e peça a atualização de novo.");
  fim(1);
}

const antes = instalados(claude);
if (!antes) {
  diz("FALHOU  Não consegui ler a lista de plugins (claude plugin list --json).");
  fim(1);
}
if (!antes.length) {
  diz(`FALHOU  Nenhum plugin do catálogo ${CATALOGO} está instalado no alcance do usuário.`);
  fim(1);
}
diz(`Instalados antes: ${antes.map((p) => `${p.id.split("@")[0]} ${p.version}`).join(", ")}`);
if (a["so-ver"]) fim(0);

const cat = rodar(claude, ["plugin", "marketplace", "update", CATALOGO], { timeout: 180000 });
diz(cat.ok ? "OK      Catálogo atualizado." : `FALHOU  Catálogo: ${(cat.erro || cat.saida).split("\n").slice(-2).join(" ")}`);
if (pasta) registrarInstalacao(pasta, "Atualização: catálogo", cat.ok ? "ok" : "falhou", cat.ok ? "" : cat.erro || cat.saida);

let falhas = cat.ok ? 0 : 1;
for (const p of antes) {
  const r = rodar(claude, ["plugin", "update", p.id, "--scope", p.scope || "user"], { timeout: 180000 });
  const texto = (r.saida || r.erro).split("\n").filter(Boolean).slice(-2).join(" ");
  diz(`${r.ok ? "OK     " : "FALHOU "} ${p.id.split("@")[0]}: ${texto}`);
  if (pasta) registrarInstalacao(pasta, `Atualização: ${p.id.split("@")[0]}`, r.ok ? "ok" : "falhou", texto);
  if (!r.ok) falhas++;
}

const depois = instalados(claude) || [];
diz(`Instalados depois: ${depois.map((p) => `${p.id.split("@")[0]} ${p.version}`).join(", ")}`);

if (pasta) {
  const guia = depois.find((p) => p.id === `guia@${CATALOGO}`);
  const script = guia && guia.installPath ? join(guia.installPath, "scripts", "instalar.mjs") : "";
  if (script && existsSync(script)) {
    const r = rodar(process.execPath, [script, pasta, "--so-base"]);
    diz(r.ok ? `OK      Base e regras desta pasta gravadas de novo (Guia ${guia.version}).` : `FALHOU  Gravar a base: ${r.erro || r.saida}`);
    if (!r.ok) falhas++;
  } else {
    diz("AVISO   Não achei a pasta da versão nova do Guia; a base desta pasta se grava sozinha no início da próxima conversa.");
  }
  const gravada = ler(join(pasta, "_sistema", "versao-guia.txt")).trim();
  diz(`Base desta pasta: ${gravada || "(sem marca)"}`);
} else {
  diz("Esta pasta não é uma pasta das lojas: só os plugins foram atualizados.");
}

const mudou = depois.some((p) => {
  const x = antes.find((q) => q.id === p.id);
  return !x || x.version !== p.version;
});
diz(mudou ? "\nHouve versão nova. Ela passa a valer nas conversas abertas a partir de agora: abra uma conversa nova." : `\nNada novo: tudo já estava na última versão (Guia ${versaoPlugin()}).`);
fim(falhas ? 1 : 0);
