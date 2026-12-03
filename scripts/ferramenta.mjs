// Guia: instala o programa do GitHub (gh) na pasta pessoal do usuário, sem instalador e sem senha do computador.
// Uso: node ferramenta.mjs gh
//
// Por que existe: o instalador .pkg do gh não é assinado, e o Mac bloqueia a abertura com dois cliques.
// O programa em si é assinado pelo GitHub. Este script baixa a versão mais nova do endereço oficial,
// confere o arquivo contra a lista de conferência da própria versão, confere a assinatura do GitHub
// e só então copia para ~/.local/bin/gh. Se qualquer conferência falhar, nada é instalado.
//
// Só roda depois do sim do usuário (o aplicativo pede a permissão: este script não é liberado pelo gancho).
import { createHash } from "node:crypto";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, platform, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { ler, programa, registrarInstalacao, rodar, sair, situarPasta } from "./lib/comum.mjs";

const EQUIPE_GITHUB = "VEKTX9H2N7"; // identificador da assinatura do GitHub na Apple
const [qual] = process.argv.slice(2);
if (qual !== "gh") sair("Uso: node ferramenta.mjs gh");

const onde = situarPasta(resolve(process.cwd()));
const registrar = (resultado, detalhe) => {
  if (onde.pastaLojas) registrarInstalacao(onde.pastaLojas, "Programa do GitHub (gh)", resultado, detalhe);
};
const falhar = (msg) => {
  registrar("falhou", msg);
  sair("FALHOU  " + msg);
};

const ja = programa("gh");
if (ja) {
  const v = rodar(ja, ["--version"]).saida.split("\n")[0];
  process.stdout.write(`OK      O programa do GitHub já está instalado: ${v} (${ja}). Nada foi baixado.\n`);
  process.exit(0);
}
if (platform() !== "darwin") sair("Nesta versão, a instalação do programa do GitHub pelo Guia é só para o Mac. Em outros sistemas, siga o manual de instalação.");

async function baixar(url) {
  const r = await fetch(url, { headers: { "User-Agent": "rota-euro-guia", Accept: "application/octet-stream, application/json" }, redirect: "follow" });
  if (!r.ok) throw new Error(`o endereço respondeu ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

const tmp = mkdtempSync(join(tmpdir(), "rota-gh-"));
try {
  process.stdout.write("Procurando a versão mais nova no endereço oficial (github.com/cli/cli)...\n");
  let versao;
  try {
    versao = JSON.parse((await baixar("https://api.github.com/repos/cli/cli/releases/latest")).toString("utf8"));
  } catch (e) {
    falhar(`não consegui consultar a versão mais nova (${e.message}). Confira a internet e tente de novo.`);
  }
  const arq = process.arch === "arm64" ? "arm64" : "amd64";
  const pacote = (versao.assets || []).find((a) => new RegExp(`^gh_[\\d.]+_macOS_${arq}\\.zip$`).test(a.name));
  const lista = (versao.assets || []).find((a) => /^gh_[\d.]+_checksums\.txt$/.test(a.name));
  if (!pacote || !lista) falhar(`a versão ${versao.tag_name || "?"} não traz o arquivo esperado para este Mac (${arq}).`);

  process.stdout.write(`Baixando ${pacote.name} (${Math.round(pacote.size / 1048576)} MB)...\n`);
  const [dados, conferencia] = await Promise.all([baixar(pacote.browser_download_url), baixar(lista.browser_download_url)]);
  const soma = createHash("sha256").update(dados).digest("hex");
  const esperado = (conferencia.toString("utf8").split("\n").find((l) => l.trim().endsWith(pacote.name)) || "").split(/\s+/)[0];
  if (!esperado || esperado !== soma) falhar("o arquivo baixado não confere com a lista de conferência da versão. Nada foi instalado.");

  const zip = join(tmp, pacote.name);
  writeFileSync(zip, dados);
  const abriu = rodar("ditto", ["-x", "-k", zip, join(tmp, "aberto")]);
  if (!abriu.ok) falhar(`não consegui abrir o arquivo baixado (${abriu.erro.split("\n")[0]}).`);
  const pasta = readdirSync(join(tmp, "aberto")).find((n) => existsSync(join(tmp, "aberto", n, "bin", "gh")));
  if (!pasta) falhar("o arquivo baixado não tem o programa onde era esperado. Nada foi instalado.");
  const binario = join(tmp, "aberto", pasta, "bin", "gh");

  const assinatura = rodar("codesign", ["--verify", "--strict", binario]);
  const detalhe = rodar("codesign", ["-dvv", binario]);
  if (!assinatura.ok || !`${detalhe.saida}\n${detalhe.erro}`.includes(`TeamIdentifier=${EQUIPE_GITHUB}`)) falhar("a assinatura do programa baixado não é a do GitHub. Nada foi instalado.");

  const destinoPasta = join(homedir(), ".local", "bin");
  mkdirSync(destinoPasta, { recursive: true });
  const destino = join(destinoPasta, "gh");
  copyFileSync(binario, destino);
  chmodSync(destino, 0o755);
  const v = rodar(destino, ["--version"]);
  if (!v.ok) falhar(`o programa foi copiado para ${destino}, mas não rodou (${v.erro.split("\n")[0]}).`);

  registrar("ok", `${v.saida.split("\n")[0]} em ~/.local/bin/gh`);
  process.stdout.write(`OK      Programa do GitHub instalado: ${v.saida.split("\n")[0]}\n        Onde: ${destino}\n        Conferido: lista de conferência da versão e assinatura do GitHub.\n`);
  const noCaminho = (process.env.PATH || "").split(":").includes(destinoPasta) || /\.local\/bin/.test(ler(join(homedir(), ".zshrc")) || "");
  if (!noCaminho) process.stdout.write(`ATENÇÃO O Terminal ainda não enxerga a pasta ~/.local/bin. O passo "Claude Code no Terminal" do manual "Instalar no Mac" acerta isso.\n`);
  process.stdout.write("Falta o login, que é do usuário: no Terminal, gh auth login (GitHub.com, HTTPS, Yes, Login with a web browser).\n");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
