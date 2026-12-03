// Guia: cópia privada da pasta das lojas no GitHub. O login é sempre do cliente (gh auth login).
// Uso:
//   node github.mjs situacao [--pasta <pasta-das-lojas>]
//   node github.mjs criar --nome <nome-do-repositorio> [--pasta ...]     cria o repositório PRIVADO e envia (só depois do sim do cliente)
//   node github.mjs guardar --mensagem "..." [--pasta ...]               commit do que mudou e envio, se houver cópia no GitHub
import { existsSync } from "node:fs";
import { join, resolve, basename, sep } from "node:path";
import { argumentos, registrarInstalacao, rodar, sair, situarPasta, programa } from "./lib/comum.mjs";
import { gitDisponivel } from "./instalar.mjs";
import { varrer } from "./lib/varrer.mjs";

const a = argumentos();
const modo = a._[0];
const onde = situarPasta(resolve(a.pasta && a.pasta !== true ? a.pasta : process.cwd()));
if (!onde.pastaLojas) sair("Esta pasta não é uma pasta das lojas preparada (falta _sistema/). Rode a instalação do Guia primeiro.");
const pasta = onde.pastaLojas;
const git = (...x) => rodar("git", ["-C", pasta, ...x], { timeout: 120000 });

const achaGh = () => programa("gh");

function conta(gh) {
  const r = rodar(gh, ["api", "user", "--jq", ".login + \" \" + (.id|tostring)"]);
  if (!r.ok) return null;
  const [login, id] = r.saida.split(" ");
  return login ? { login, id } : null;
}

function situacao() {
  const gh = achaGh();
  const s = { git: gitDisponivel(), repositorio: false, gh: Boolean(gh), login: "", remoto: "", semCommit: 0 };
  if (s.git) {
    const topo = git("rev-parse", "--show-toplevel");
    s.repositorio = topo.ok && resolve(topo.saida) === pasta;
    if (s.repositorio) {
      s.remoto = git("remote", "get-url", "origin").saida;
      s.semCommit = git("status", "--porcelain").saida.split("\n").filter(Boolean).length;
    }
  }
  if (gh) s.login = (conta(gh) || {}).login || "";
  return s;
}

function varrerRastreados() {
  const lista = git("ls-files", "--cached", "--others", "--exclude-standard").saida.split("\n").filter(Boolean);
  return varrer(lista.map((f) => join(pasta, f))).map((x) => `${x.arquivo.replace(pasta + sep, "")} (${x.tipo})`);
}

if (modo === "situacao") {
  const s = situacao();
  process.stdout.write([
    `Git: ${s.git ? "instalado" : "NÃO instalado"}`,
    `Pasta das lojas é repositório: ${s.repositorio ? "sim" : "não"}`,
    `gh (GitHub): ${s.gh ? "instalado" : "NÃO instalado"}`,
    `Conta do GitHub conectada: ${s.login || "nenhuma (o cliente precisa entrar: gh auth login)"}`,
    `Cópia no GitHub: ${s.remoto || "não há"}`,
    `Arquivos sem commit: ${s.semCommit}`,
  ].join("\n") + "\n");
} else if (modo === "criar") {
  const s = situacao();
  if (!s.git || !s.repositorio) sair("A pasta das lojas ainda não é um repositório git. Rode a instalação do Guia (ela inicia o git) e tente de novo.");
  if (!s.gh) sair("O gh (GitHub) não está instalado neste computador.");
  const gh = achaGh();
  const c = conta(gh);
  if (!c) sair("Nenhuma conta do GitHub conectada. O cliente entra com: gh auth login (escolhendo GitHub.com, HTTPS e o navegador).");
  if (s.remoto) sair(`Esta pasta já tem cópia no GitHub: ${s.remoto}. Nada foi criado.`, 0);
  const nome = String(a.nome && a.nome !== true ? a.nome : basename(pasta)).toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!nome) sair("Falta --nome.");

  const achados = varrerRastreados();
  if (achados.length) {
    registrarInstalacao(pasta, "Cópia no GitHub", "falhou", "possível segredo em: " + achados.join("; "));
    sair("Parei antes de enviar: há arquivo com cara de segredo.\n" + achados.map((x) => "- " + x).join("\n") + "\nTire o segredo do arquivo (ou ponha o arquivo no .gitignore) e tente de novo.");
  }
  rodar(gh, ["auth", "setup-git"]);
  git("config", "user.email", `${c.id}+${c.login}@users.noreply.github.com`);
  if (git("status", "--porcelain").saida) {
    git("add", "-A");
    git("commit", "-m", "Pasta das lojas: estado antes da cópia no GitHub");
  }
  const r = rodar(gh, ["repo", "create", `${c.login}/${nome}`, "--private", `--source=${pasta}`, "--remote=origin", "--push", "--description", "Pasta das lojas (cópia privada)"], { timeout: 180000 });
  if (!r.ok) {
    const erro = (r.erro || r.saida).split("\n").slice(-3).join(" ");
    registrarInstalacao(pasta, "Cópia no GitHub", "falhou", erro);
    sair(`O GitHub não criou o repositório: ${erro}`);
  }
  const v = rodar(gh, ["repo", "view", `${c.login}/${nome}`, "--json", "visibility,url", "--jq", ".url + \" \" + .visibility"]);
  registrarInstalacao(pasta, "Cópia no GitHub", /PRIVATE/.test(v.saida) ? "ok" : "falhou", v.saida || "criado; não consegui conferir se é privado");
  process.stdout.write(`Repositório criado e pasta enviada: ${v.saida || `${c.login}/${nome}`}\n`);
  if (!/PRIVATE/.test(v.saida)) process.stdout.write("ATENÇÃO: não confirmei que o repositório é privado. Confira no site do GitHub.\n");
} else if (modo === "guardar") {
  const s = situacao();
  if (!s.git || !s.repositorio) sair("A pasta das lojas não é um repositório git; nada a guardar.", 0);
  if (!git("status", "--porcelain").saida) {
    process.stdout.write("Nada mudou desde o último commit.\n");
  } else {
    const achados = varrerRastreados();
    if (achados.length) sair("Parei antes do commit: há arquivo com cara de segredo.\n" + achados.map((x) => "- " + x).join("\n"));
    git("add", "-A");
    const msg = String(a.mensagem && a.mensagem !== true ? a.mensagem : "Atualização da pasta das lojas").replace(/\r?\n+/g, " ").slice(0, 200);
    const c = git("commit", "-m", msg);
    if (!c.ok) sair(`O commit falhou: ${c.erro || c.saida}`);
    process.stdout.write("Commit feito.\n");
  }
  if (s.remoto) {
    const p = git("push");
    process.stdout.write(p.ok ? "Enviado ao GitHub.\n" : `Não consegui enviar ao GitHub: ${(p.erro || p.saida).split("\n").slice(-2).join(" ")}\n`);
  } else {
    process.stdout.write("Esta pasta ainda não tem cópia no GitHub; o commit ficou só neste computador.\n");
  }
} else {
  sair("Uso: node github.mjs situacao|criar|guardar ...");
}
