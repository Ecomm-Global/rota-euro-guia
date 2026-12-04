// Guia: gancho de início de conversa. Roda antes da primeira mensagem.
// Entrega um resumo curto (bem abaixo de 10.000 caracteres): onde está o Guia, se a pasta está
// preparada, e uma linha por loja. Se a base desta pasta está atrás do Guia instalado, grava de novo.
// Nunca falha a conversa: qualquer erro vira uma linha de aviso.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ARQUIVO_REGRAS, acharLojas, compararVersao, ler, lerCandidatos, lerLoja, raizPlugin, registrarInstalacao, situarPasta, tabela, versaoPlugin,
} from "./lib/comum.mjs";
import { gravarBase, gravarIgnorar, guardarRegras } from "./instalar.mjs";

const LIMITE_LOJAS = 12;
const linhas = [];

try {
  let entrada = {};
  try {
    entrada = JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    /* sem entrada: segue com a pasta atual */
  }
  const pasta = entrada.cwd || process.cwd();
  const raiz = raizPlugin();
  const versao = versaoPlugin(raiz);
  const onde = situarPasta(pasta);

  linhas.push(`[Ecomm Global - Rota Euro] Guia ${versao} instalado.`);
  linhas.push(`Pasta do Guia: ${raiz} (os scripts ficam em ${join(raiz, "scripts")}).`);

  if (onde.tipo === "fora") {
    linhas.push("Esta pasta não é uma pasta das lojas preparada. Se o usuário quer usar esta pasta para as lojas dele, a skill guia:instalar prepara. Se a conversa é sobre outro assunto, ignore este aviso.");
  } else {
    const pl = onde.pastaLojas;
    if (onde.tipo === "subpasta") {
      linhas.push(`ATENÇÃO: a conversa abriu numa subpasta. A pasta das lojas é ${pl}. Diga ao usuário para abrir o Claude nela; daqui a base e as outras lojas não são alcançadas.`);
    } else {
      linhas.push(`Pasta das lojas: ${pl}.`);
      linhas.push("Idioma: tudo o que o usuário lê nesta conversa é em português do Brasil, inclusive o resumo final de cada resposta, os títulos da lista de tarefas e a caixa de próximo passo.");
    }

    const marca = join(pl, "_sistema", "versao-guia.txt");
    const gravada = ler(marca).trim();
    const faltaRegras = !existsSync(join(pl, ARQUIVO_REGRAS));
    const faltaBase = !existsSync(join(pl, "_sistema", "base", "regras.md"));
    const cmp = compararVersao(gravada, versao);
    if (cmp < 0 || faltaRegras || faltaBase) {
      try {
        gravarBase(pl);
        guardarRegras(pl, versao);
        gravarIgnorar(pl);
        const motivo = cmp < 0 ? `de ${gravada || "(sem versão)"} para ${versao}` : faltaRegras ? "o arquivo de regras faltava" : "a base faltava";
        registrarInstalacao(pl, "Base e regras gravadas de novo pelo início da conversa", "ok", motivo);
        linhas.push(`Base e regras do Guia gravadas de novo nesta pasta (${motivo}).${faltaRegras ? " As regras valem a partir da próxima conversa." : ""}`);
      } catch (e) {
        linhas.push(`AVISO: a base do Guia nesta pasta está ${cmp < 0 ? "atrás do Guia instalado" : "incompleta"} e não consegui gravar de novo (${e.message}). Use a skill guia:atualizar.`);
      }
    } else if (cmp > 0) {
      linhas.push(`AVISO: a base do Guia nesta pasta (${gravada}) é mais nova que o Guia deste computador (${versao}). Este computador precisa da atualização: skill guia:atualizar.`);
    } else {
      linhas.push(`Base e regras do Guia em dia (Guia ${versao}).`);
    }

    const instalacao = tabela(ler(join(pl, "_sistema", "registro", "instalacao.md")));
    const ultimo = new Map();
    for (const l of instalacao) ultimo.set(l["Passo"], l);
    const falhas = [...ultimo.values()].filter((l) => l["Resultado"] === "falhou");
    if (falhas.length) linhas.push(`A instalação tem ${falhas.length} passo(s) que falharam: ${falhas.map((l) => l["Passo"]).join("; ").slice(0, 300)}. A skill guia:instalar retoma de onde parou.`);

    const lojas = acharLojas(pl).map(lerLoja).filter(Boolean);
    if (!lojas.length) {
      linhas.push("Lojas: nenhuma ainda. Se o usuário pedir para começar, iniciar ou montar a loja, é um caminho só, nesta mesma conversa: a Ficha primeiro (skill guia:ficha-da-loja) e, com ela mostrada, a montagem (skill loja:montar-loja, se ela está na lista de skills desta conversa). Não peça a ele para dizer outra frase entre uma e outra. Se a skill loja:montar-loja não está na lista, o módulo Loja não está instalado: diga logo na primeira resposta que a montagem é do módulo Loja, gratuito para quem tem o curso, com o comando para o Terminal (claude plugin install curso@rota-euro, que instala de uma vez a Loja e os Produtos) e uma conversa nova depois; ofereça fazer a Ficha agora, que fica gravada (skill guia:situacao, seção Módulo que falta).");
      const c = lerCandidatos(pl);
      if (c.total) {
        const dito = [c.pais ? `país pretendido: ${c.pais}` : "", c.tipo ? `tipo de loja pretendido: ${c.tipo}` : ""].filter(Boolean).join(", ");
        linhas.push(`Etapa 0 (antes da loja): ${c.total} produto(s) analisado(s) em candidatos.md, ${c.escolhidos.length ? "escolhido(s): " + c.escolhidos.map((x) => x.slice(0, 60)).join("; ") : "nenhum escolhido ainda"}${dito ? ` (${dito})` : ""}.${c.escolhidos.length ? " A Ficha da loja parte daí." : ""}`);
      }
    } else {
      linhas.push(`Lojas (${lojas.length}):`);
      for (const j of lojas.slice(0, LIMITE_LOJAS)) {
        const e = j.etapaAtual;
        const etapa = e ? `etapa ${e.n} ${e.nome}, ${e.situacao}` : "todas as etapas prontas";
        const pend = `${j.aFazer.length} pendência(s) a fazer, ${j.esperaUsuario.length} espera(m) o usuário`;
        const ficha = j.faltaMinima.length ? " · Ficha mínima incompleta" : "";
        const prox = j.estado.proximo ? ` · próximo: ${j.estado.proximo.slice(0, 140)}` : "";
        linhas.push(`- ${j.slug} (${j.nome.slice(0, 60)}): ${etapa} · ${pend}${ficha}${prox}`);
      }
      if (lojas.length > LIMITE_LOJAS) linhas.push(`- e mais ${lojas.length - LIMITE_LOJAS} loja(s).`);
      linhas.push("Quadro completo de uma loja: skill guia:situacao. Sem a Ficha mínima, nada é feito na loja.");
    }
  }
} catch (e) {
  linhas.push(`[Ecomm Global - Rota Euro] O resumo de início do Guia não pôde ser montado (${e.message}). As skills continuam funcionando.`);
}

process.stdout.write(linhas.join("\n").slice(0, 6000) + "\n");
