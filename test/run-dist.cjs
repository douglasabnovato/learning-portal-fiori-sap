/* Teste do build publicado: serve o dist/ no subcaminho do Pages (/learning-portal-fiori-sap/), com gzip,
   e confere no Chromium a lista, a busca, o detalhe e a trilha inexistente, sem requisição com erro nem saída para ui5.sap.com (#30). Com SITE_URL, faz o mesmo no site publicado */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { chromium } = require("playwright");

const DIST = path.join(__dirname, "..", "dist");
const PREFIXO = "/learning-portal-fiori-sap/";
const PORT = Number(process.env.DIST_PORT) || 8098;
/* SITE_URL testa o site publicado em vez do dist/ local (ex.: https://douglasabnovato.github.io/learning-portal-fiori-sap/) */
const SITE = process.env.SITE_URL;
const ONDE = SITE ? "site" : "dist";
const BASE = SITE || `http://localhost:${PORT}${PREFIXO}`;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".properties": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".png": "image/png", ".xml": "application/xml" };

/* Servidor estático mínimo, como o Pages: só o subcaminho, gzip quando o navegador aceita */
function servir() {
  return http.createServer((req, res) => {
    let url;
    try { url = decodeURIComponent(req.url.split("?")[0]); } catch { res.writeHead(400); res.end(); return; }
    if (!url.startsWith(PREFIXO)) { res.writeHead(404); res.end(); return; }
    let arquivo = path.join(DIST, url.slice(PREFIXO.length));
    const relativo = path.relative(DIST, arquivo);
    if (relativo.startsWith("..") || path.isAbsolute(relativo)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(arquivo) && fs.statSync(arquivo).isDirectory()) arquivo = path.join(arquivo, "index.html");
    if (!fs.existsSync(arquivo)) { res.writeHead(404); res.end(); return; }
    const tipo = TIPOS[path.extname(arquivo)] || "application/octet-stream";
    const corpo = fs.readFileSync(arquivo);
    if (/gzip/.test(req.headers["accept-encoding"] || "") && !/font|image\/png/.test(tipo)) {
      res.writeHead(200, { "Content-Type": tipo, "Content-Encoding": "gzip" });
      res.end(zlib.gzipSync(corpo));
    } else {
      res.writeHead(200, { "Content-Type": tipo });
      res.end(corpo);
    }
  }).listen(PORT);
}

/* Espera uma condição: devolve true assim que ela vale, ou false no fim do prazo */
async function ate(condicao, timeoutMs = 15000) {
  const inicio = Date.now();
  while (Date.now() - inicio < timeoutMs) {
    try { if (await condicao()) return true; } catch { /* elemento ainda não existe */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

async function main() {
  if (!SITE && !fs.existsSync(path.join(DIST, "index.html"))) { console.error("dist/index.html não existe: rode npm run build antes"); return 1; }
  const server = SITE ? null : servir();
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const erros = [];
  const externos = [];
  const checks = [];
  try {
    const context = await browser.newContext({ locale: "pt-BR" });
    context.setDefaultNavigationTimeout(60000);
    context.on("response", (r) => { if (r.status() >= 400) erros.push(`${r.status()} ${r.url()}`); });
    /* ERR_ABORTED é o navegador largando um pedido ao trocar de página, não arquivo faltando (esse vem como 404 acima) */
    context.on("requestfailed", (r) => { if (!r.url().startsWith("https://gc.zgo.at/") && r.failure()?.errorText !== "net::ERR_ABORTED") erros.push(`falhou (${r.failure()?.errorText}) ${r.url()}`); });
    context.on("request", (r) => { if (/ui5\.sap\.com|sapui5\.hana\.ondemand\.com|openui5\.hana\.ondemand\.com/.test(r.url())) externos.push(r.url()); });
    /* A medição só carrega fora de localhost; aqui o host é localhost, então nada sai para o GoatCounter */
    /* No site publicado a medição carregaria: corta o GoatCounter para o teste não contar visita */
    await context.route("https://gc.zgo.at/**", (r) => r.abort());
    const page = await context.newPage();
    await page.goto(BASE);
    await page.waitForSelector(".sapFCard", { timeout: 60000 });
    checks.push([`${ONDE}: 11 cards na lista`, await ate(async () => (await page.locator(".sapFCard").count()) === 11)]);
    await page.locator("input[type=search]").fill("Joule");
    checks.push([`${ONDE}: busca filtra`, await ate(async () => (await page.locator(".sapFCard").count()) === 1)]);
    await page.locator(".sapFCard button").first().click();
    checks.push([`${ONDE}: detalhe pelo Id`, await ate(async () => /#\/trilha\/4$/.test(page.url()) && await page.locator('[id$="--detailPage"]').getByText("AI Assistant - Joule & GenAI").first().isVisible())]);
    await page.reload();
    checks.push([`${ONDE}: detalhe continua depois do F5`, await ate(() => page.locator("button", { hasText: "Concluir módulo" }).isVisible(), 60000)]);
    await page.goto(`${BASE}#/trilha/999`);
    checks.push([`${ONDE}: trilha inexistente mostra aviso`, await ate(() => page.getByText("Trilha não encontrada.").isVisible())]);
    /* Ícones e ilustrações vêm de arquivos carregados sob demanda: abrir o estado vazio da busca carrega a ilustração */
    await page.goto(BASE);
    await page.waitForSelector(".sapFCard", { timeout: 60000 });
    await page.locator("input[type=search]").fill("trilha-que-nao-existe");
    checks.push([`${ONDE}: estado vazio da busca`, await ate(() => page.getByText("Nenhuma trilha encontrada.").first().isVisible())]);
    await page.waitForLoadState("networkidle");
    checks.push([`${ONDE}: nenhuma requisição com erro`, erros.length === 0]);
    checks.push([`${ONDE}: nada vem de ui5.sap.com`, externos.length === 0]);
    /* Lista abre no topo (#50): no build, o foco automático ia para o link "Continuar" e rolava a página 446 px a 412×700,
       ou, com os dados chegando depois, para a busca (no celular, abre o teclado). O foco fica no título da página */
    /* Sem gzip, como num servidor estático simples: os dados chegam antes da 1ª pintura, o foco automático ia ao "Continuar"
       e rolava a página. Com gzip, os dados chegavam depois e o scrollTo(0, 0) da correção ficava sem teste (R19 QA, X2) */
    const topo = await browser.newContext({ locale: "pt-BR", viewport: { width: 412, height: 700 }, extraHTTPHeaders: { "Accept-Encoding": "identity" } });
    topo.setDefaultNavigationTimeout(60000);
    await topo.route("https://gc.zgo.at/**", (r) => r.abort());
    const pt = await topo.newPage();
    await pt.goto(BASE);
    await pt.waitForSelector(".sapFCard", { timeout: 60000 });
    await pt.waitForTimeout(1000);
    const noTopo = await pt.evaluate(() => {
      const cont = document.querySelector('[id$="--mainPage-cont"]');
      const h1 = document.querySelector("h1").getBoundingClientRect();
      return { rolagem: cont ? cont.scrollTop : -1, h1: Math.round(h1.top), ativo: document.activeElement && document.activeElement.id };
    });
    await topo.close();
    if (noTopo.rolagem !== 0 || noTopo.h1 < 0 || !/--welcomeTitle$/.test(noTopo.ativo || "")) console.log(`  lista a 412×700: ${JSON.stringify(noTopo)}`);
    checks.push([`${ONDE}: lista abre no topo, com o foco no título (412×700)`, noTopo.rolagem === 0 && noTopo.h1 >= 0 && /--welcomeTitle$/.test(noTopo.ativo || "")]);
    /* #52: link direto de trilha num celular lento (rede de 1,6 Mb/s com 150 ms, CPU 4×): CLS abaixo de 0,1.
       Com o detalhe pintado antes dos dados, o cabeçalho crescia e o CLS chegava a 0,13–0,30, mas só quando as trilhas
       chegavam depois da 1ª pintura (2 de 3 rodadas). Nas 2 primeiras rodadas, o trilhas.json atrasa 2 s, para o caso
       acontecer sempre; a 3ª fica só com a rede e a CPU lentas */
    const clsDireto = [];
    for (let i = 0; i < 3; i++) {
      const ctxCls = await browser.newContext({ locale: "pt-BR", viewport: { width: 412, height: 823 } });
      ctxCls.setDefaultNavigationTimeout(120000);
      await ctxCls.route("https://gc.zgo.at/**", (r) => r.abort());
      if (i < 2) await ctxCls.route("**/model/trilhas.json", async (r) => { await new Promise((ok) => setTimeout(ok, 2000)); await r.continue(); });
      const pc = await ctxCls.newPage();
      const cdp = await ctxCls.newCDPSession(pc);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pc.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      });
      await pc.goto(`${BASE}index.html#/trilha/4`);
      await pc.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 120000 });
      await pc.waitForTimeout(2000);
      clsDireto.push(Number((await pc.evaluate(() => window.__cls)).toFixed(4)));
      await ctxCls.close();
    }
    if (clsDireto.some((v) => v >= 0.1)) console.log(`  CLS do link direto de trilha: ${clsDireto.join(", ")}`);
    checks.push([`${ONDE}: link direto de trilha com CLS abaixo de 0,1 no celular lento (3 rodadas)`, clsDireto.every((v) => v < 0.1)]);
    /* R19 UX/UI #59: com as trilhas atrasadas, o detalhe direto mostra o indicador de carregamento na área do conteúdo, deixa o
       "Voltar" livre (sem camada de bloqueio; com o busy na Page, o clique não passava) e tira o indicador quando os dados chegam */
    /* Guarda tudo o que passa pelas regiões aria-live desde o início da página: o UI5 limpa o texto do InvisibleMessage logo depois,
       e ler a região no fim dependia do tempo (R19 QA #64) */
    const OUVE_ANUNCIOS = () => {
      window.__anuncios = [];
      new MutationObserver((ms) => {
        for (const m of ms) {
          const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
          const r = el && el.closest("[aria-live]");
          if (r && r.textContent.trim()) window.__anuncios.push(r.textContent.trim());
        }
      }).observe(document, { subtree: true, childList: true, characterData: true });
    };
    const anunciou = (p, texto) => p.evaluate((t) => window.__anuncios.some((a) => a.includes(t)), texto);
    const detalheAtrasado = async (opcoes = {}, atrasoMs = 4000) => {
      const ctx = await browser.newContext({ locale: "pt-BR", viewport: { width: 375, height: 812 }, ...opcoes });
      ctx.setDefaultNavigationTimeout(60000);
      await ctx.route("https://gc.zgo.at/**", (r) => r.abort());
      await ctx.route("**/model/trilhas.json", async (r) => { await new Promise((ok) => setTimeout(ok, atrasoMs)); await r.continue(); });
      await ctx.addInitScript(OUVE_ANUNCIOS);
      const p = await ctx.newPage();
      await p.goto(`${BASE}index.html#/trilha/4`);
      await p.locator('[id$="--detailPage"]').waitFor({ state: "attached", timeout: 60000 });
      return { ctx, p };
    };
    const comIndicador = () => {
      const b = document.querySelector('[id$="--carregando"]');
      return !!b && b.offsetParent !== null && b.textContent.includes("Carregando a trilha") && getComputedStyle(b).opacity === "1";
    };
    /* Sem paradas de Tab no carregamento (o sap.m.BusyIndicator tinha 3), e a entrada atrasada em 300 ms (sem o piscar vindo da lista) */
    const carregandoQuieto = () => {
      const b = document.querySelector('[id$="--carregando"]');
      return !!b && !b.matches("[tabindex]") && !b.querySelector("[tabindex]") && getComputedStyle(b).animationDelay === "0.3s";
    };
    /* O "Voltar" é o elemento de cima no próprio ponto: com o busy na Page, a camada de bloqueio ficava por cima dele */
    const voltarLivre = () => {
      const v = document.querySelector('[id$="--detailPage-navButton"]');
      if (!v) return false;
      const r = v.getBoundingClientRect();
      return v.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    };
    let { ctx: ctxBusy, p: pb } = await detalheAtrasado();
    const ocupada = await ate(() => pb.evaluate(comIndicador), 3000);
    await pb.waitForTimeout(500);
    const semBloqueio = await pb.evaluate(voltarLivre);
    const quieto = await pb.evaluate(carregandoQuieto);
    /* O círculo gira; com movimento reduzido, fica parado (R19 QA #62, V3) */
    const giro = () => getComputedStyle(document.querySelector('[id$="--carregando"]'), "::before").animationName;
    const gira = (await pb.evaluate(giro)) === "lpCarregandoGira";
    /* Na espera, o "Voltar" é a única parada de Tab: a volta do Tab a partir dele não passa por nenhum outro elemento
       (com o sap.m.BusyIndicator, passava por 3: dois spans e o "Ocupado") */
    await pb.locator('[id$="--detailPage-navButton"]').focus();
    const paradas = [];
    for (let i = 0; i < 5; i++) {
      await pb.keyboard.press("Tab");
      const a = await pb.evaluate(() => { const e = document.activeElement; return !e || e === document.body ? "body" : e.closest('[id$="--detailPage-navButton"]') ? "voltar" : e.id || e.className; });
      if (a === "voltar") break;
      if (a !== "body") paradas.push(a);
    }
    const tabVoltar = paradas.length === 0;
    if (!tabVoltar) console.log(`  paradas de Tab além do "Voltar": ${paradas.join(", ")}`);
    await pb.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    const livre = !(await pb.evaluate(comIndicador));
    /* Na espera, o leitor de tela ouviu "Carregando a trilha…" (o registro guarda o anúncio, já limpo da região) */
    const carregandoAnunciado = await anunciou(pb, "Carregando a trilha");
    await ctxBusy.close();
    ({ ctx: ctxBusy, p: pb } = await detalheAtrasado({ reducedMotion: "reduce" }));
    await ate(() => pb.evaluate(comIndicador), 3000);
    const paradoReduzido = (await pb.evaluate(giro)) === "none";
    let voltou = false;
    try {
      await pb.locator('[id$="--detailPage-navButton"]').click({ timeout: 1500 });
      voltou = await ate(() => pb.evaluate(() => !location.hash.includes("trilha")), 3000);
    } catch { voltou = false; /* o clique não passou */ }
    await ctxBusy.close();
    if (!ocupada || !semBloqueio || !livre || !voltou || !quieto || !tabVoltar || !gira || !paradoReduzido) console.log(`  detalhe com as trilhas atrasadas: indicador ${ocupada}, sem bloqueio ${semBloqueio}, sai com os dados ${livre}, "Voltar" durante a espera ${voltou}, sem foco e com atraso ${quieto}, só o "Voltar" no Tab ${tabVoltar}, gira ${gira}, parado com movimento reduzido ${paradoReduzido}`);
    checks.push([`${ONDE}: detalhe direto com as trilhas atrasadas mostra "Carregando a trilha", deixa o "Voltar" livre (clique e Tab) e tira o indicador com os dados`, ocupada && semBloqueio && livre && voltou && quieto && tabVoltar && gira && paradoReduzido]);
    /* #60: com o trilhas.json em falha, o link direto diz que não foi possível carregar (não "Trilha não encontrada"), sem o
       carregamento preso; o "Tentar de novo" recarrega e, com a rede de volta, a trilha aparece */
    /* Vindo da lista, com os dados prontos, o carregamento não é anunciado */
    const ctxLista = await browser.newContext({ locale: "pt-BR", viewport: { width: 375, height: 812 } });
    ctxLista.setDefaultNavigationTimeout(60000);
    await ctxLista.route("https://gc.zgo.at/**", (r) => r.abort());
    await ctxLista.addInitScript(OUVE_ANUNCIOS);
    const pl = await ctxLista.newPage();
    await pl.goto(BASE);
    await ate(() => pl.evaluate(() => !!document.querySelector('[id$="--mainPage"]') && /Ver detalhes/.test(document.body.innerText)), 30000);
    await pl.evaluate(() => { location.hash = "#/trilha/4"; });
    await pl.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 30000 });
    await pl.waitForTimeout(800);
    const listaQuieta = !(await anunciou(pl, "Carregando a trilha"));
    await ctxLista.close();
    /* Saindo do detalhe antes dos 300 ms, o anúncio não sai depois, já na lista */
    const { ctx: ctxSai, p: ps } = await detalheAtrasado();
    await ps.evaluate(() => { location.hash = ""; });
    await ps.waitForTimeout(1000);
    const saidaQuieta = !(await anunciou(ps, "Carregando a trilha"));
    await ctxSai.close();
    /* Carga curta (trilhas.json com 150 ms de atraso, dados antes dos 300 ms): nada é anunciado (R19 QA #65, A2) */
    const { ctx: ctxCurta, p: pc } = await detalheAtrasado({}, 150);
    await pc.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 30000 });
    await pc.waitForTimeout(800);
    const curtaQuieta = !(await anunciou(pc, "Carregando a trilha"));
    await ctxCurta.close();
    if (!carregandoAnunciado || !listaQuieta || !saidaQuieta || !curtaQuieta) console.log(`  anúncio do carregamento: na espera ${carregandoAnunciado}, vindo da lista sem anúncio ${listaQuieta}, saindo antes dos 300 ms sem anúncio ${saidaQuieta}, carga curta sem anúncio ${curtaQuieta}`);
    checks.push([`${ONDE}: "Carregando a trilha" é anunciado na espera do link direto, e não vindo da lista, numa carga curta nem depois de sair`, carregandoAnunciado && listaQuieta && saidaQuieta && curtaQuieta]);
    const ctxFalha = await browser.newContext({ locale: "pt-BR", viewport: { width: 375, height: 812 } });
    ctxFalha.setDefaultNavigationTimeout(60000);
    await ctxFalha.route("https://gc.zgo.at/**", (r) => r.abort());
    let falhar = true;
    await ctxFalha.route("**/model/trilhas.json", (r) => (falhar ? r.abort() : r.continue()));
    await ctxFalha.addInitScript(OUVE_ANUNCIOS);
    const pf = await ctxFalha.newPage();
    await pf.goto(`${BASE}index.html#/trilha/4`);
    const avisoFalha = await ate(() => pf.getByText("Não foi possível carregar a trilha.").isVisible(), 20000);
    /* A falha é anunciada numa região aria-live (InvisibleMessage) */
    const anunciada = await ate(() => anunciou(pf, "Não foi possível carregar a trilha"), 3000);
    const estadoFalha = await pf.evaluate(() => {
      const vis = (s) => { const e = document.querySelector(`[id$="--${s}"]`); return !!e && e.offsetParent !== null; };
      return { naoEncontrada: vis("notFound"), carregando: vis("carregando"), conteudo: vis("detailContent") };
    });
    falhar = false;
    let voltouComRede = false;
    try {
      await pf.getByRole("button", { name: "Tentar de novo" }).click({ timeout: 5000 });
      voltouComRede = await ate(() => pf.locator("button", { hasText: "Concluir módulo" }).isVisible(), 30000);
    } catch { voltouComRede = false; /* sem o botão */ }
    await ctxFalha.close();
    const falhaOk = avisoFalha && anunciada && !estadoFalha.naoEncontrada && !estadoFalha.carregando && !estadoFalha.conteudo && voltouComRede;
    if (!falhaOk) console.log(`  detalhe com o trilhas.json em falha: aviso ${avisoFalha}, anunciada ${anunciada}, ${JSON.stringify(estadoFalha)}, "Tentar de novo" com a rede ${voltouComRede}`);
    checks.push([`${ONDE}: detalhe direto com as trilhas em falha avisa a falha (não "não encontrada") e o "Tentar de novo" carrega a trilha`, falhaOk]);
  } finally {
    await browser.close();
    if (server) server.close();
  }
  /* Pacote de abertura (#39): o bundle padrão do build tinha 631 KB com gzip; o próprio (ui5.yaml) fica abaixo de 600 KB,
     sem as trilhas em dobro (vêm do modelo) e com o ComponentSupport dentro (antes era um pedido à parte) */
  if (!SITE) {
    const pacote = fs.readFileSync(path.join(DIST, "resources", "sap-ui-custom.js"), "utf8");
    const kb = Math.round(zlib.gzipSync(pacote, { level: 9 }).length / 1024);
    console.log(`  pacote de abertura: ${Math.round(Buffer.byteLength(pacote) / 1024)} KB, ${kb} KB com gzip`);
    checks.push(["dist: pacote de abertura abaixo de 600 KB com gzip", kb < 600]);
    checks.push(["dist: pacote sem as trilhas (vêm do modelo)", !pacote.includes("com/douglas/learningportal/model/trilhas.json")]);
    /* Dentro do pacote: o detalhe (fora dele, abrir uma trilha ia de 60 ms para 3,4 s) e os módulos que a abertura pedia à parte (R19 QA) */
    const dentro = ["com/douglas/learningportal/controller/Detail.controller", "sap/ui/core/ComponentSupport", "sap/ui/core/date/Gregorian", "sap/ui/core/boot/FieldHelpEndpoint", "sap/ui/core/boot/KeyboardInteractionEndpoint"]
      .filter((m) => !pacote.includes(`predefine("${m}"`));
    if (!pacote.includes('"com/douglas/learningportal/view/Detail.view.xml":')) dentro.push("com/douglas/learningportal/view/Detail.view.xml");
    if (dentro.length) console.log(`  fora do pacote: ${dentro.join(", ")}`);
    checks.push(["dist: detalhe e módulos da abertura dentro do pacote", dentro.length === 0]);
  }
  for (const e of erros.slice(0, 20)) console.log(`  erro: ${e}`);
  for (const e of externos.slice(0, 5)) console.log(`  externo: ${e}`);
  let falhas = 0;
  for (const [nome, ok] of checks) { console.log(`${ok ? "ok  " : "FALHA"} ${nome}`); if (!ok) falhas += 1; }
  return falhas ? 1 : 0;
}

main().then((code) => process.exit(code)).catch((err) => { console.error(err); process.exit(1); });
/* Fim de run-dist.cjs */
