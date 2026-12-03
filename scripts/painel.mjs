// Guia: gera o painel da loja (painel.html) a partir do loja.md. Página única, sem depender de outro arquivo.
// Uso: node painel.mjs --loja <subpasta> [--pasta <pasta-das-lojas>] [--abrir]
//      node painel.mjs --todas [--pasta <pasta-das-lojas>]
import { basename, join, resolve } from "node:path";
import { platform } from "node:os";
import { spawn } from "node:child_process";
import {
  acharLojas, agora, argumentos, classeModulo, escaparHtml as h, gravar, ler, raizPlugin, sair, situarPasta, versaoPlugin,
} from "./lib/comum.mjs";
import { coletarLoja } from "./coleta.mjs";

const ROTULO = { "pronta": "Pronta", "em andamento": "Em andamento", "não começou": "A seguir", "pulada": "Pulada" };

function estilos() {
  const raiz = raizPlugin();
  const tema = ler(join(raiz, "identidade", "tema.css"));
  const molde = ler(join(raiz, "identidade", "molde.css"));
  if (!tema || !molde) sair("Faltam os arquivos de identidade no Guia (identidade/tema.css e molde.css).");
  return tema + "\n" + molde;
}

export function paginaPainel(j) {
  const f = j.ficha;
  const tem = (c) => f[c] && !/^\(.*\)$/.test(f[c]);
  const atual = j.etapaAtual;
  const sub = [tem("Tipo de loja") ? f["Tipo de loja"] : "", tem("Largura") && f["Largura"] !== "não se aplica" ? f["Largura"] : "", tem("País de venda") ? f["País de venda"] : "", atual ? `etapa ${atual.n} de 10` : "trilha completa"].filter(Boolean).join(" · ");

  const barra = j.trilha.map((e) => {
    const c = e.situacao === "pronta" ? "ok" : e.situacao === "pulada" ? "pulada" : atual && e.n === atual.n ? "at" : "";
    return `<span${c ? ` class="${c}"` : ""}></span>`;
  }).join("");
  const prontas = j.trilha.filter((e) => e.situacao === "pronta").map((e) => e.n);
  const descBarra = `Etapas prontas: ${prontas.length ? prontas.join(", ") : "nenhuma"}. ${atual ? `Etapa atual: ${atual.n}.` : ""}`;

  const etapas = j.trilha.map((e) => {
    const agoraE = atual && e.n === atual.n;
    const apagado = !agoraE ? " ap" : "";
    const rot = agoraE ? "Agora" : ROTULO[e.situacao] || e.situacao;
    return `<span class="n${apagado}">${String(e.n).padStart(2, "0")}</span>` +
      `<span class="nome${apagado}">${h(e.nome)}<small class="etq ${classeModulo(e.modulo)}"><i></i>${h(e.modulo)}</small></span>` +
      `<span class="s${agoraE ? " agora" : ""}">${h(rot)}</span>`;
  }).join("\n");

  const doAgente = j.aFazer.filter((p) => p.espera !== "cliente").slice(0, 3);
  const proximos = doAgente.length
    ? `<ol class="lista">${doAgente.map((p, i) => `<li><b>${i + 1}</b><span>${h(p.item)}</span></li>`).join("")}</ol>`
    : "";
  const lead = j.estado.proximo ? `<p>${h(j.estado.proximo)}</p>` : (doAgente.length ? "" : `<p class="vazio">Nenhum passo anotado. Peça ao Claude: “onde estou?”.</p>`);

  const espera = j.esperaCliente.length
    ? `<ol class="lista">${j.esperaCliente.slice(0, 8).map((p, i) => `<li><b>${i + 1}</b><span>${h(p.item)}</span></li>`).join("")}</ol>` +
      (j.esperaCliente.length > 8 ? `<p class="miudo">e mais ${j.esperaCliente.length - 8}; a lista inteira está no loja.md.</p>` : "")
    : `<p class="vazio">Nada espera por você agora.</p>`;

  const preenchidos = Object.entries(f).filter(([c]) => tem(c));
  const ficha = preenchidos.length
    ? `<div class="rolagem"><table class="tabela"><tbody>${preenchidos.map(([c, v]) => `<tr><th scope="row">${h(c)}</th><td>${h(v)}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="vazio">A Ficha ainda está vazia.</p>`;
  const produtos = (j.produtos || []).length
    ? `<div class="rolagem"><table class="tabela"><tbody>${j.produtos.map((x) => `<tr><th scope="row">${h(x.nome)}</th><td>${h(x.preco || "")}</td><td>${x.oferta ? `<a href="${h(encodeURI(`produtos/${x.handle}/oferta.md`))}">ficha de oferta</a>` : "sem ficha de oferta"}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="vazio">Nenhum produto cadastrado ainda.</p>`;
  const falta = j.faltaMinima.length
    ? `<p><b>Falta para destravar o trabalho na loja:</b> ${h(j.faltaMinima.join(", "))}.</p>`
    : "";

  const folhas = j.folhas.length
    ? `<ul class="lista">${j.folhas.map((x) => `<li><b>›</b><a href="${h(encodeURI(x.arquivo))}">${h(x.rotulo)}</a></li>`).join("")}</ul>`
    : `<p class="vazio">As folhas aparecem aqui conforme as etapas avançam.</p>`;

  const etapaTxt = atual
    ? `<p class="rotulo">Etapa atual</p><h2>${h(String(atual.n))}. ${h(atual.nome)}</h2><span class="etq ${classeModulo(atual.modulo)}"><i></i>Módulo ${h(atual.modulo)}</span><p class="miudo">Pronta quando: ${h(String(atual.prontaQuando || "").replace(/`/g, ""))}</p>`
    : `<p class="rotulo">Etapa atual</p><h2>Trilha completa</h2>`;

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(j.nome)} · Painel da loja</title>
<style>
${estilos()}
</style>
</head>
<body>
<div class="pagina larga">
  <div class="topo">
    <div class="marca"><b>Ecomm Global</b><span class="rota">Rota Euro · BR <i>EU</i></span></div>
    <button class="botao" type="button" id="tema" aria-label="Trocar entre escuro e claro">Versão clara</button>
  </div>

  <header class="cabeca">
    <p class="rotulo">Painel da loja</p>
    <h1>${h(j.nome)}</h1>
    <p class="resumo">${h(sub)}</p>
  </header>

  <section class="peca" aria-label="Trilha">
    <div class="ptopo"><span>${h([j.nome, tem("País de venda") ? f["País de venda"] : ""].filter(Boolean).join(" · "))}</span><span>${atual ? `${atual.n} / 10` : "10 / 10"}</span></div>
    <div class="trilha" role="img" aria-label="${h(descBarra)}">${barra}</div>
    ${etapaTxt}
  </section>

  <div class="grade">
    <section class="peca">
      <p class="rotulo">Próximos passos</p>
      ${lead}
      ${proximos}
    </section>
    <section class="peca">
      <p class="rotulo">Espera você</p>
      ${espera}
    </section>
  </div>

  <section class="peca">
    <p class="rotulo">A trilha inteira</p>
    <div class="etapas">
${etapas}
    </div>
  </section>

  <section class="peca">
    <p class="rotulo">Produtos</p>
    ${produtos}
  </section>

  <div class="grade">
    <section class="peca">
      <p class="rotulo">Ficha da loja</p>
      ${falta}
      ${ficha}
    </section>
    <section class="peca">
      <p class="rotulo">Folhas</p>
      ${folhas}
    </section>
  </div>

  <p class="rodape">Gerado em ${h(agora())} a partir do arquivo loja.md, pelo Guia ${h(versaoPlugin())}. Para atualizar esta página, peça ao Claude: “atualize o painel da loja”.</p>
</div>
<script>
(function () {
  var raiz = document.documentElement, botao = document.getElementById("tema");
  function aplicar(claro) {
    if (claro) raiz.setAttribute("data-tema", "claro"); else raiz.removeAttribute("data-tema");
    botao.textContent = claro ? "Versão escura" : "Versão clara";
  }
  var guardado = null;
  try { guardado = localStorage.getItem("rota-euro-tema"); } catch (e) {}
  aplicar(guardado === "claro");
  botao.addEventListener("click", function () {
    var claro = raiz.getAttribute("data-tema") !== "claro";
    aplicar(claro);
    try { localStorage.setItem("rota-euro-tema", claro ? "claro" : "escuro"); } catch (e) {}
  });
})();
</script>
</body>
</html>
`;
}

function abrir(arquivo) {
  if (process.env.ROTA_SEM_ABRIR) return false; // para testes: gera o painel sem abrir navegador
  const [cmd, args] = platform() === "darwin" ? ["open", [arquivo]] : platform() === "win32" ? ["cmd", ["/c", "start", "", arquivo]] : ["xdg-open", [arquivo]];
  try {
    spawn(cmd, args, { stdio: "ignore", detached: true }).unref();
    return true;
  } catch {
    return false;
  }
}

function principal() {
  const a = argumentos();
  const onde = situarPasta(resolve(a.pasta && a.pasta !== true ? a.pasta : process.cwd()));
  if (!onde.pastaLojas) sair("Esta pasta não é uma pasta das lojas preparada (falta _sistema/). Rode a instalação do Guia primeiro.");
  let pastas = acharLojas(onde.pastaLojas);
  if (!a.todas) {
    if (!a.loja || a.loja === true) sair(pastas.length ? `Diga qual loja: --loja <subpasta>. Lojas: ${pastas.map((p) => p.split(/[\\/]/).pop()).join(", ")}.` : "Ainda não há loja nesta pasta. Crie a Ficha da loja primeiro.");
    pastas = pastas.filter((p) => p.split(/[\\/]/).pop() === a.loja);
    if (!pastas.length) sair(`Não achei a loja "${a.loja}" em ${onde.pastaLojas}.`);
  }
  if (!pastas.length) sair("Ainda não há loja nesta pasta. Crie a Ficha da loja primeiro.");
  for (const p of pastas) {
    const j = coletarLoja(p);
    const destino = join(p, "painel.html");
    gravar(destino, paginaPainel(j));
    process.stdout.write(`Painel gravado: ${destino}\n`);
    if (a.abrir) process.stdout.write(abrir(destino) ? "Abrindo o painel no navegador.\n" : "Não consegui abrir sozinho; abra o arquivo acima com dois cliques.\n");
  }
}

if (process.argv[1] && basename(process.argv[1]) === "painel.mjs") principal();
