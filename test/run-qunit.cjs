/* Executor de testes: sobe o "ui5 serve", roda o QUnit e as checagens do app no Chromium headless (lista, resumo, ordenação, busca, detalhe, 404, progresso, favoritos, teclado, foco, Esc, falhas, medição, axe e celular em 375 px) e o OPA5 do fluxo principal */
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;
const TRILHAS = require("../webapp/model/trilhas.json").Trilhas;

/* Valores esperados do resumo, calculados direto do JSON (módulos somados) */
function geral(aTrilhas) {
  const feitos = aTrilhas.reduce((n, t) => n + t.Concluidos, 0);
  const total = aTrilhas.reduce((n, t) => n + t.ModulosCount, 0);
  return Math.round((feitos / total) * 100);
}
const andamento = TRILHAS.filter((t) => t.Concluidos > 0 && t.Concluidos < t.ModulosCount);
const CONTINUAR = andamento.reduce((m, t) => (t.Concluidos / t.ModulosCount > m.Concluidos / m.ModulosCount ? t : m), andamento[0]);
const PRIMEIRA_AZ = TRILHAS.map((t) => t.Titulo).sort((a, b) => a.localeCompare(b, "pt-BR"))[0];

/* Porta do "ui5 serve": TEST_PORT troca a padrão quando outro processo já usa a 8099 */
const PORT = Number(process.env.TEST_PORT) || 8099;
const BASE = `http://localhost:${PORT}`;

/* Espera uma condição (equivalente ao expect.poll): devolve true assim que ela vale, ou false no fim do prazo */
async function ate(condicao, timeoutMs = 15000) {
  const inicio = Date.now();
  while (Date.now() - inicio < timeoutMs) {
    try { if (await condicao()) return true; } catch { /* elemento ainda não existe */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

/* Espera as animações e transições da página terminarem (a troca de página do UI5 desliza) */
const semAnimacao = (p) => ate(() => p.evaluate(() => document.getAnimations().every((a) => a.playState !== "running")));

/* Espera o servidor responder */
async function waitServer(timeoutMs = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { if ((await fetch(`${BASE}/index.html`)).ok) return; } catch { /* ainda subindo */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("ui5 serve não respondeu a tempo");
}

/* A porta aceita conexão? (algum servidor, deste clone ou de outro, já escuta nela) */
function portaOcupada() {
  return new Promise((resolve) => {
    const s = net.connect({ host: "127.0.0.1", port: PORT });
    s.once("connect", () => { s.destroy(); resolve(true); });
    s.once("error", () => resolve(false));
  });
}

/* Encerra o ui5 serve e espera o processo sair. Sem shell, o filho é o próprio servidor: o kill() não deixa órfão (#53) */
function encerrar(server) {
  return new Promise((resolve) => {
    if (server.exitCode !== null || server.signalCode !== null) { resolve(); return; }
    const prazo = setTimeout(resolve, 10000);
    server.once("exit", () => { clearTimeout(prazo); resolve(); });
    server.kill();
  });
}

/* Roda tudo e devolve o código de saída */
async function main() {
  /* Com a porta ocupada, o teste rodaria contra o servidor que já está lá, talvez de outro clone, e daria verde falso (#53) */
  if (await portaOcupada()) {
    console.error(`FALHA a porta ${PORT} já está em uso (talvez um ui5 serve de outro clone). Use TEST_PORT=<porta livre> npm test`);
    return 1;
  }
  /* O ui5 do próprio clone, pelo node, sem npx e sem shell: no Windows, o shell criava um neto que o kill() não alcançava (#53) */
  const ui5 = path.join(__dirname, "..", "node_modules", "@ui5", "cli", "bin", "ui5.cjs");
  const server = spawn(process.execPath, [ui5, "serve", "--port", String(PORT)], { cwd: path.join(__dirname, ".."), stdio: "ignore" });
  let failures = 0;
  /* portal.test aponta para o servidor local e faz o papel do site publicado no teste da medição */
  const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP portal.test 127.0.0.1"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    await waitServer();
    const context = await browser.newContext({ locale: "pt-BR" });
    context.setDefaultNavigationTimeout(60000); /* o UI5 sem build pede centenas de módulos; com a máquina ocupada, 30 s não bastam */
    const page = await context.newPage();
    await page.goto(`${BASE}/test/unit/unitTests.qunit.html`);
    await page.waitForFunction(() => window.QUnit && document.querySelector("#qunit-testresult .total"), null, { timeout: 60000 });
    const unit = await page.evaluate(() => ({ passed: +document.querySelector("#qunit-testresult .passed").textContent, failed: +document.querySelector("#qunit-testresult .failed").textContent }));
    console.log(`QUnit: ${unit.passed} ok, ${unit.failed} falhas`);
    failures += unit.failed;
    /* OPA5 (#19): catálogo, busca e detalhe pelo padrão de teste de integração do UI5. Sem nenhuma asserção, conta como falha */
    const opa = await context.newPage();
    await opa.goto(`${BASE}/test/integration/opaTests.qunit.html`);
    await opa.waitForFunction(() => window.QUnit && document.querySelector("#qunit-testresult .total"), null, { timeout: 180000 });
    const integ = await opa.evaluate(() => ({ passed: +document.querySelector("#qunit-testresult .passed").textContent, failed: +document.querySelector("#qunit-testresult .failed").textContent }));
    console.log(`OPA5: ${integ.passed} ok, ${integ.failed} falhas`);
    if (integ.failed) console.log(`  OPA5: ${(await opa.locator("#qunit-tests > li.fail").allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 600)}`);
    /* As 3 asserções do CatalogoJourney: se uma sumir, o OPA5 deixa de provar o fluxo */
    failures += integ.failed + (integ.passed === 3 ? 0 : 1);
    await opa.close();

    const app = await context.newPage();
    await app.goto(`${BASE}/index.html`);
    await app.waitForSelector(".sapFCard", { timeout: 60000 });
    const checks = [];
    checks.push(["11 cards na lista", (await app.locator(".sapFCard").count()) === 11]);
    /* Resumo da jornada */
    const kpi = async (p, id) => (await p.locator(`[id$="--${id}"]`).first().innerText()).replace(/\s+/g, " ").trim();
    checks.push(["resumo conta 11 trilhas", (await kpi(app, "kpiTotal")).startsWith("11")]);
    checks.push([`progresso geral ${geral(TRILHAS)}%`, (await kpi(app, "kpiGeral")).startsWith(String(geral(TRILHAS)))]);
    checks.push(["continuar sugere a trilha mais adiantada", (await kpi(app, "continueLink")) === CONTINUAR.Titulo]);
    /* Ordenação pelo Select */
    const ordenar = async (texto) => {
      /* Clicar no Select enquanto a lista anterior ainda fecha só a fecha de novo: espera ela sumir */
      await ate(async () => (await app.locator(".sapMSelectList:visible").count()) === 0);
      await semAnimacao(app);
      await app.locator('[id$="--sortSelect"]').click();
      await app.locator(".sapMSelectList li", { hasText: texto }).first().click();
    };
    const primeiroCard = async () => app.locator(".sapFCard button").first().getAttribute("title");
    await ordenar("Maior progresso");
    checks.push(["ordenar por progresso põe 100% primeiro", await ate(async () => (await app.locator(".sapFCard .sapMPI").first().innerText()).includes("100%"))]);
    await ordenar("Título (A a Z)");
    checks.push([`ordenar por título começa em "${PRIMEIRA_AZ}"`, await ate(async () => (await primeiroCard()) === PRIMEIRA_AZ)]);
    await ordenar("Ordem do catálogo");
    checks.push(["ordem do catálogo restaurada", await ate(async () => (await primeiroCard()) === TRILHAS[0].Titulo)]);
    /* Busca sem resultado mostra o estado vazio (antes ele nunca aparecia) */
    await app.locator("input[type=search]").fill("trilha-que-nao-existe");
    checks.push(["busca vazia mostra o estado vazio", await ate(async () => (await app.locator(".sapFCard").count()) === 0 && await app.getByText("Nenhuma trilha encontrada.").first().isVisible())]);
    await app.locator("input[type=search]").fill("Joule");
    checks.push(["busca filtra", await ate(async () => (await app.locator(".sapFCard").count()) === 1)]);
    await app.locator(".sapFCard button").first().click();
    await app.waitForURL(/#\/trilha\/4$/);
    /* Procura o título dentro da página de detalhe: o card da lista segue no DOM, oculto */
    const tituloDetalhe = app.locator('[id$="--detailPage"]').getByText("AI Assistant - Joule & GenAI").first();
    await tituloDetalhe.waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    checks.push(["detalhe pelo Id", await tituloDetalhe.isVisible()]);
    /* Módulos da trilha (#20): a lista do detalhe tem os nomes do JSON e a situação em texto, em ordem */
    const JOULE = TRILHAS.find((t) => t.Id === "4");
    const modulosNaTela = (p) => p.locator('[id$="--modulesList"] li.sapMLIB').evaluateAll((lis) => lis.map((li) => ({
      /* Vale com e sem o wrapping do UI5: o texto do título sem o da situação, que pode estar dentro dele */
      titulo: [...(li.querySelector(".sapMSLITitleOnly, .sapMSLITitle")?.childNodes || [])].filter((n) => !n.classList?.contains("sapMSLIInfo")).map((n) => n.textContent).join("").trim(),
      situacao: li.querySelector(".sapMSLIInfo")?.textContent.trim()
    })));
    const esperado = (n) => JOULE.Modulos.map((m, i) => ({ titulo: `${i + 1}. ${m.Titulo}`, situacao: i < n ? "Concluído" : (i === n ? "Próximo" : "A fazer") }));
    const listaIgual = async (p, n) => JSON.stringify(await modulosNaTela(p)) === JSON.stringify(esperado(n));
    checks.push([`detalhe lista os ${JOULE.Modulos.length} módulos, ${JOULE.Concluidos} concluído e o próximo marcado`, await ate(() => listaIgual(app, JOULE.Concluidos))]);
    if (!(await listaIgual(app, JOULE.Concluidos))) console.log(`  módulos na tela: ${JSON.stringify(await modulosNaTela(app))}`);
    /* Nenhuma região viva dentro da lista, já com os itens na tela: a troca de situação seria lida solta, além do anúncio (R19 de QA) */
    checks.push(["lista de módulos sem aria-live", (await app.locator('[id$="--modulesList"] li.sapMLIB').count()) === JOULE.Modulos.length && (await app.locator('[id$="--modulesList"] [aria-live]').count()) === 0]);
    /* O InvisibleMessage do UI5 limpa o texto logo depois: um observador guarda cada anúncio */
    await app.evaluate(() => {
      window.__anuncios = [];
      /* Só a região polida do InvisibleMessage: um anúncio assertivo interromperia o leitor de tela */
      new MutationObserver(() => { const el = document.getElementById("__invisiblemessage-polite"); if (el && el.textContent.trim()) window.__anuncios.push(el.textContent.trim()); })
        .observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    await app.locator("button", { hasText: "Concluir módulo" }).click();
    checks.push(["concluir módulo marca o próximo da lista na hora", await ate(() => listaIgual(app, JOULE.Concluidos + 1))]);
    /* O anúncio vai para a região aria-live do InvisibleMessage; o foco segue no botão (R19 de UX/UI) */
    const anuncioEsperado = `Módulo ${JOULE.Concluidos + 1} concluído: ${JOULE.Modulos[JOULE.Concluidos].Titulo}. Próximo: ${JOULE.Modulos[JOULE.Concluidos + 1].Titulo}.`;
    checks.push(["concluir anuncia o módulo e o próximo, com o foco no botão", await ate(() => app.evaluate((t) => window.__anuncios.includes(t), anuncioEsperado))
      && await app.evaluate(() => document.activeElement?.closest("button")?.textContent.includes("Concluir módulo") === true)]);
    await app.reload();
    await app.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    checks.push(["progresso restaurado ao recarregar", await ate(async () => (await app.locator(".sapMPI:visible").first().innerText()).includes("50%"))]);
    checks.push(["módulos marcados de novo ao recarregar", await ate(() => listaIgual(app, JOULE.Concluidos + 1))]);
    /* Desfazer tem a própria checagem da lista e do anúncio (R19 de QA); depois, conclui de novo para o resumo abaixo */
    await app.evaluate(() => {
      window.__anuncios = [];
      /* Só a região polida do InvisibleMessage: um anúncio assertivo interromperia o leitor de tela */
      new MutationObserver(() => { const el = document.getElementById("__invisiblemessage-polite"); if (el && el.textContent.trim()) window.__anuncios.push(el.textContent.trim()); })
        .observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    await app.locator("button", { hasText: "Desfazer" }).click();
    const anuncioDesfazer = `Módulo ${JOULE.Concluidos + 1} voltou para a fazer: ${JOULE.Modulos[JOULE.Concluidos].Titulo}.`;
    checks.push(["desfazer volta a lista e anuncia o módulo", await ate(() => listaIgual(app, JOULE.Concluidos)) && await ate(() => app.evaluate((t) => window.__anuncios.includes(t), anuncioDesfazer))]);
    await app.locator("button", { hasText: "Concluir módulo" }).click();
    await ate(() => listaIgual(app, JOULE.Concluidos + 1));
    /* De volta à lista, o resumo inclui o módulo concluído */
    const depois = TRILHAS.map((t) => (t.Id === "4" ? { ...t, Concluidos: t.Concluidos + 1 } : t));
    await app.goto(`${BASE}/index.html#/`);
    checks.push([`resumo atualizado para ${geral(depois)}%`, await ate(async () => (await kpi(app, "kpiGeral")).startsWith(String(geral(depois))))]);
    await app.locator('[id$="--continueLink"]').click();
    await app.waitForURL(new RegExp(`#/trilha/${CONTINUAR.Id}$`), { timeout: 10000 }).catch(() => {});
    checks.push(["continuar abre a trilha sugerida", new RegExp(`#/trilha/${CONTINUAR.Id}$`).test(app.url())]);
    await app.goto(`${BASE}/index.html#/trilha/999`);
    checks.push(["id inexistente mostra aviso", await ate(() => app.getByText("Trilha não encontrada.").isVisible())]);
    /* Teclado: o primeiro botão de card abre o detalhe só com Tab e Enter */
    const kb = await context.newPage();
    await kb.goto(`${BASE}/index.html`);
    await kb.waitForSelector(".sapFCard", { timeout: 60000 });
    let abriu = false;
    for (let i = 0; i < 25 && !abriu; i += 1) {
      await kb.keyboard.press("Tab");
      abriu = await kb.evaluate(() => document.activeElement?.closest(".sapFCard") !== null && document.activeElement?.tagName === "BUTTON");
    }
    if (abriu) { await kb.keyboard.press("Enter"); }
    checks.push(["detalhe aberto pelo teclado", abriu && await ate(() => /#\/trilha\//.test(kb.url()))]);
    /* Falha de rede nas trilhas mostra o aviso */
    const off = await context.newPage();
    await off.route("**/model/trilhas.json", (r) => r.abort());
    await off.goto(`${BASE}/index.html`);
    await off.getByText("Não foi possível carregar as trilhas").waitFor({ timeout: 60000 }).catch(() => {});
    checks.push(["falha ao carregar mostra aviso", await off.getByText("Não foi possível carregar as trilhas").isVisible()]);
    /* Favoritos (#18): marcar, recarregar, filtrar e o estado vazio */
    const fav = await context.newPage();
    await fav.goto(`${BASE}/index.html`);
    await fav.waitForSelector(".sapFCard", { timeout: 60000 });
    const estrela = (p) => p.locator(".sapFCard").first().locator("button[aria-pressed]");
    checks.push([`favorito com nome acessível "Favoritar: ${TRILHAS[0].Titulo}"`, (await estrela(fav).getAttribute("title")) === `Favoritar: ${TRILHAS[0].Titulo}` && (await estrela(fav).getAttribute("aria-pressed")) === "false"]);
    await estrela(fav).click();
    await fav.reload();
    await fav.waitForSelector(".sapFCard", { timeout: 60000 });
    checks.push(["favorito restaurado ao recarregar", await ate(async () => (await estrela(fav).getAttribute("aria-pressed")) === "true")]);
    await fav.locator('[id$="--favoriteOnly"]').click();
    checks.push(["só favoritas mostra 1 card", await ate(async () => (await fav.locator(".sapFCard").count()) === 1 && (await fav.locator(".sapFCard button").first().getAttribute("title")) === TRILHAS[0].Titulo)]);
    await estrela(fav).click();
    checks.push(["sem favoritas mostra o estado vazio", await ate(async () => (await fav.locator(".sapFCard").count()) === 0 && await fav.getByText("Nenhuma trilha favorita.").first().isVisible())]);
    /* Com uma favorita marcada, a busca sem resultado mostra o aviso comum, não o de "nenhuma favorita" */
    await fav.locator('[id$="--favoriteOnly"]').click();
    await ate(async () => (await fav.locator(".sapFCard").count()) === 11);
    await estrela(fav).click();
    await ate(async () => (await estrela(fav).getAttribute("aria-pressed")) === "true");
    await fav.locator('[id$="--favoriteOnly"]').click();
    await fav.locator("input[type=search]").fill("trilha-que-nao-existe");
    checks.push(["com favorita, busca vazia mostra o aviso comum", await ate(async () => (await fav.locator(".sapFCard").count()) === 0 && await fav.getByText("Nenhuma trilha encontrada.").first().isVisible() && (await fav.getByText("Nenhuma trilha favorita.").count()) === 0)]);
    /* Acessibilidade: axe (WCAG 2.1 A e AA) em largura de desktop, com as 11 trilhas reais.
       O app só tem o tema sap_horizon (claro); não há tema escuro próprio para testar. */
    const a11y = await browser.newContext({ locale: "pt-BR", viewport: { width: 1280, height: 800 } });
    a11y.setDefaultNavigationTimeout(60000);
    /* O axe no meio da transição de página lê cores com opacidade parcial: espera as animações terminarem */
    const axe = async (p) => {
      await semAnimacao(p);
      return (await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations;
    };
    /* Marcos: regras de boa prática que o conjunto WCAG acima não inclui (um "main", um "banner" e nada fora deles) */
    const marcos = async (p) => {
      await semAnimacao(p);
      return (await new AxeBuilder({ page: p }).withRules(["region", "landmark-one-main", "landmark-unique", "landmark-no-duplicate-banner"]).analyze()).violations;
    };
    const semViolacoes = (nome, v) => {
      if (v.length) console.log(`  axe em ${nome}: ${v.map((x) => `${x.id} (${x.nodes.length})`).join(", ")}`);
      return v.length === 0;
    };
    const ax = await a11y.newPage();
    await ax.goto(`${BASE}/index.html`);
    await ax.waitForSelector(".sapFCard", { timeout: 60000 });
    checks.push(["axe sem violações na lista (11 trilhas, 1280 px)", await ate(async () => (await ax.locator(".sapFCard").count()) === 11) && semViolacoes("lista", await axe(ax))]);
    checks.push(["marcos sem falha na lista", semViolacoes("lista (marcos)", await marcos(ax))]);
    await ax.goto(`${BASE}/index.html#/trilha/4`);
    await ax.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    await ax.locator('[id$="--detailPage"] .sapMPI').first().waitFor({ state: "visible", timeout: 60000 });
    checks.push(["axe sem violações no detalhe", semViolacoes("detalhe", await axe(ax))]);
    checks.push(["marcos sem falha no detalhe", semViolacoes("detalhe (marcos)", await marcos(ax))]);
    await ax.goto(`${BASE}/index.html#/trilha/999`);
    await ax.getByText("Trilha não encontrada.").waitFor({ timeout: 60000 });
    checks.push(["axe sem violações na trilha inexistente", semViolacoes("trilha inexistente", await axe(ax))]);
    /* Faixa de abertura (#39): sem o UI5 (bootstrap barrado), o título e as boas-vindas já aparecem em HTML, sem violação do axe */
    const ab = await a11y.newPage();
    await ab.route(/\/resources\/sap-ui-(core|custom)\.js$/, (r) => r.abort());
    await ab.goto(`${BASE}/index.html`);
    /* Os textos da faixa são os mesmos do i18n.properties: mudar um sem o outro faz a página trocar de texto ao carregar */
    const i18n = {};
    for (const linha of fs.readFileSync(path.join(__dirname, "..", "webapp", "i18n", "i18n.properties"), "utf8").split(/\r?\n/)) {
      const m = /^(\w+)=(.*)$/.exec(linha);
      if (m) i18n[m[1]] = m[2].replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    }
    const faixa = ab.locator("#lpAbertura");
    checks.push(["sem o UI5, título e boas-vindas já aparecem em HTML", await ab.getByRole("heading", { level: 1, name: i18n.welcomeTitle, exact: true }).isVisible() && await faixa.getByText(i18n.welcomeSubtitle, { exact: true }).isVisible() && await faixa.getByText(i18n.welcomeMessage, { exact: true }).isVisible()]);
    /* O bootstrap vem depois da faixa: no head ele trava a pintura até o sap-ui-custom.js baixar e rodar */
    checks.push(["bootstrap do UI5 depois da faixa, no fim do body", await ab.evaluate(() => document.querySelector("#lpAbertura ~ script#sap-ui-bootstrap") !== null && document.querySelector("head script#sap-ui-bootstrap") === null)]);
    checks.push(["axe sem violações na faixa de abertura", semViolacoes("faixa de abertura", await axe(ab))]);
    await ab.close();
    /* Link direto para uma trilha, sem o UI5: a faixa fica só com a barra (R19 UX/UI) */
    const abDet = await a11y.newPage();
    await abDet.route(/sap-ui-(core|custom)\.js$/, (r) => r.abort());
    await abDet.goto(`${BASE}/index.html#/trilha/4`);
    checks.push(["sem o UI5, link direto de trilha mostra só a barra", await abDet.locator("#lpAbertura").getByText("Learning Portal Fiori SAP").isVisible() && (await abDet.locator("h1").count()) === 0 && (await abDet.getByText(i18n.welcomeMessage).count()) === 0]);
    await abDet.close();
    /* O texto não pula na troca: título e mensagem de boas-vindas da faixa no mesmo lugar dos do UI5, a 412 e a 1280 px (R19 UX/UI) */
    const posicoes = (p) => p.evaluate(() => {
      const caixa = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); const r = rg.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; };
      document.querySelectorAll("*").forEach((e) => { if (e.scrollTop) e.scrollTop = 0; });
      /* O texto da mensagem (o ícone, à esquerda, entra só com o UI5) */
      const aviso = document.querySelector(".lpAbertura__avisoTexto");
      return { h1: caixa(document.querySelector("h1")), aviso: caixa(aviso) };
    });
    const alinhada = async (largura) => {
      const ctx = await browser.newContext({ locale: "pt-BR", viewport: { width: largura, height: 800 } });
      ctx.setDefaultNavigationTimeout(60000);
      const sem = await ctx.newPage();
      await sem.route(/sap-ui-(core|custom)\.js$/, (r) => r.abort());
      await sem.goto(`${BASE}/index.html`);
      const faixaPos = await posicoes(sem);
      const com = await ctx.newPage();
      await com.goto(`${BASE}/index.html`);
      await com.waitForSelector(".sapFCard", { timeout: 60000 });
      await semAnimacao(com);
      const ui5Pos = await posicoes(com);
      await ctx.close();
      const perto = (a, b) => Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2;
      const ok = perto(faixaPos.h1, ui5Pos.h1) && perto(faixaPos.aviso, ui5Pos.aviso);
      if (!ok) console.log(`  faixa e UI5 a ${largura} px: faixa ${JSON.stringify(faixaPos)}, UI5 ${JSON.stringify(ui5Pos)}`);
      return ok;
    };
    checks.push(["faixa alinhada ao UI5 a 412 px (título e boas-vindas)", await alinhada(412)]);
    checks.push(["faixa alinhada ao UI5 a 1280 px (título e boas-vindas)", await alinhada(1280)]);
    /* #51: a lista tem a margem de 1rem (16 px) do título aos cards, sem rolagem horizontal no celular */
    const margem = async (largura) => {
      const ctx = await browser.newContext({ locale: "pt-BR", viewport: { width: largura, height: 700 } });
      ctx.setDefaultNavigationTimeout(60000);
      const p = await ctx.newPage();
      await p.goto(`${BASE}/index.html`);
      await p.waitForSelector(".sapFCard", { timeout: 60000 });
      await semAnimacao(p);
      const m = await p.evaluate(() => {
        const x = (el) => (el ? Math.round(el.getBoundingClientRect().x) : null);
        const cards = [...document.querySelectorAll(".sapFCard")];
        /* A busca fica na barra (não no menu ⋯), com pelo menos 8rem, e cada rótulo só aparece com o seu controle (R19 UX/UI #58) */
        const naBarra = (sel) => { const e = document.querySelector(sel); return !!e && e.offsetParent !== null && !!e.closest(".sapMOTB"); };
        const sf = document.querySelector('[id$="--searchField"]');
        return { buscaNaBarra: naBarra('[id$="--searchField"]'), buscaLarg: sf ? Math.round(sf.getBoundingClientRect().width) : 0,
          rotulosOk: naBarra('[id$="--statusLabel"]') === naBarra('[id$="--statusFilter"]') && naBarra('[id$="--sortLabel"]') === naBarra('[id$="--sortSelect"]'),
          h1: x(document.querySelector("h1")), aviso: x(document.querySelector(".lpAbertura__aviso")),
          barra: x(document.querySelector('[id$="--mainPage-title-inner"]')),
          cardEsq: Math.min(...cards.map(x)), cardDir: Math.round(Math.max(...cards.map((c) => c.getBoundingClientRect().right))),
          largura: document.documentElement.scrollWidth, cont: document.querySelector('[id$="--mainPage-cont"]').scrollWidth };
      });
      await ctx.close();
      const ok = m.buscaNaBarra && m.buscaLarg >= 128 && m.rotulosOk && m.h1 === 16 && m.barra === 16 && m.aviso === 16 && (largura < 1000 || m.cardDir === largura - 16) && m.cardEsq >= 16 && m.cardDir <= largura - 16 && m.largura === largura && m.cont === largura;
      if (!ok) console.log(`  margem a ${largura} px: ${JSON.stringify(m)}`);
      return ok;
    };
    checks.push(["lista com margem de 1rem, sem rolagem horizontal e com a busca na barra a 320 px", await margem(320)]);
    checks.push(["lista com margem de 1rem, sem rolagem horizontal e com a busca na barra a 375 px", await margem(375)]);
    checks.push(["lista com margem de 1rem, sem rolagem horizontal e com a busca na barra a 412 px", await margem(412)]);
    checks.push(["lista com margem de 1rem e cards até o fim da linha a 1280 px", await margem(1280)]);
    /* A 900–1024 px, o "Ordenar:" ficava sozinho na barra sem o grupo 2 (reconferência de QA do #58, B3); as 2 pontas da faixa (R19 QA #61) */
    checks.push(["lista com margem de 1rem, sem rolagem horizontal e com a busca na barra a 900 px", await margem(900)]);
    checks.push(["lista com margem de 1rem, sem rolagem horizontal e com a busca na barra a 1024 px", await margem(1024)]);
    /* Estado vazio só quando vazio (#39): com as trilhas atrasadas, a lista não mostra "Nenhuma trilha encontrada"
       nem baixa a ilustração enquanto espera; a ilustração vem quando a busca fica mesmo vazia */
    const lento = await a11y.newPage();
    const ilustracoes = [];
    lento.on("request", (r) => { if (r.url().includes("sapIllus-")) ilustracoes.push(r.url()); });
    await lento.route("**/model/trilhas.json", async (r) => { await new Promise((ok) => setTimeout(ok, 3000)); await r.continue(); });
    await lento.goto(`${BASE}/index.html`);
    await lento.locator('[id$="--searchField"]').waitFor({ timeout: 60000 });
    const vazioNaEspera = await lento.getByText("Nenhuma trilha encontrada.").first().isVisible();
    await lento.waitForSelector(".sapFCard", { timeout: 60000 });
    await semAnimacao(lento);
    const naCarga = ilustracoes.length;
    if (vazioNaEspera || naCarga) console.log(`  estado vazio na carga: aviso ${vazioNaEspera}, ilustrações ${ilustracoes.join(" ")}`);
    checks.push(["trilhas atrasadas: sem estado vazio nem ilustração na carga", !vazioNaEspera && naCarga === 0]);
    await lento.locator("input[type=search]").fill("trilha-que-nao-existe");
    checks.push(["ilustração do estado vazio carrega quando ele aparece", await ate(async () => await lento.getByText("Nenhuma trilha encontrada.").first().isVisible() && ilustracoes.some((u) => u.includes("NoSearchResults")))]);
    await lento.close();
    /* Com o UI5, a faixa sai na primeira página pintada, qualquer que seja a entrada: lista, detalhe, trilha inexistente e rota desconhecida.
       Fica o h1 do UI5 (a página da trilha inexistente não tem h1, como antes da faixa) */
    const semFaixa = async (hash, pronto, h1 = 1) => {
      const p = await a11y.newPage();
      /* A faixa só sai quando a página do UI5 já está no DOM: tirada antes, a tela fica em branco até o UI5 pintar (R19 QA) */
      await p.addInitScript(() => {
        new MutationObserver((mudancas, obs) => {
          if (document.getElementById("lpAbertura") || !mudancas.some((m) => [...m.removedNodes].some((n) => n.id === "lpAbertura"))) return;
          window.__faixaSaiuComUI5 = document.querySelector(".sapMPage") !== null;
          obs.disconnect();
        }).observe(document, { childList: true, subtree: true });
      });
      await p.goto(`${BASE}/index.html${hash}`);
      await pronto(p);
      const ok = await ate(async () => (await p.locator("#lpAbertura").count()) === 0 && (await p.locator("h1").count()) === h1) && await p.evaluate(() => window.__faixaSaiuComUI5 === true);
      if (!ok) console.log(`  faixa de abertura em "${hash}": ${await p.locator("#lpAbertura").count()} faixa, ${await p.locator("h1").count()} h1, saiu com o UI5: ${await p.evaluate(() => window.__faixaSaiuComUI5)}`);
      await p.close();
      return ok;
    };
    checks.push(["com o UI5, a faixa sai e fica um só h1 (lista)", await semFaixa("", (p) => p.waitForSelector(".sapFCard", { timeout: 60000 }))]);
    checks.push(["com o UI5, a faixa sai e fica um só h1 (detalhe direto)", await semFaixa("#/trilha/4", (p) => p.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 }))]);
    /* Link de uma trilha e volta à lista: a faixa não tem o texto, o adotar cria título, subtítulo e mensagem; a mensagem
       tem o role="note" e o ícone, como na abertura pela lista (R19 QA #68, ação 1) */
    const voltaDoLink = await a11y.newPage();
    await voltaDoLink.goto(`${BASE}/index.html#/trilha/4`);
    await voltaDoLink.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    await voltaDoLink.evaluate(() => { window.location.hash = ""; });
    await voltaDoLink.waitForSelector(".sapFCard", { timeout: 60000 });
    const msgVolta = await voltaDoLink.evaluate(() => [...document.querySelectorAll(".lpAbertura__aviso")].map((e) => [e.getAttribute("role"), e.querySelectorAll(".lpAbertura__icone").length, !!e.querySelector(".lpAbertura__avisoTexto")?.textContent]));
    if (JSON.stringify(msgVolta) !== JSON.stringify([["note", 1, true]])) console.log(`  mensagem na volta do link de trilha: ${JSON.stringify(msgVolta)}`);
    checks.push(["link de trilha e volta à lista: mensagem com role note, ícone e texto", JSON.stringify(msgVolta) === JSON.stringify([["note", 1, true]])]);
    await voltaDoLink.close();
    checks.push(["com o UI5, a faixa sai (trilha inexistente)", await semFaixa("#/trilha/999", (p) => p.getByText("Trilha não encontrada.").waitFor({ timeout: 60000 }), 0)]);
    checks.push(["com o UI5, a faixa sai e fica um só h1 (rota desconhecida)", await semFaixa("#/rota-que-nao-existe", (p) => p.waitForSelector(".sapFCard", { timeout: 60000 }))]);
    /* Lista abre no topo (#50): o foco automático do primeiro quadro não rola a página; o título fica na tela a 375×640 e a 1280×600 (telas baixas, onde o link "Continuar" fica abaixo da dobra) */
    const noTopo = async (largura, altura) => {
      const ctx = await browser.newContext({ locale: "pt-BR", viewport: { width: largura, height: altura } });
      ctx.setDefaultNavigationTimeout(60000);
      const p = await ctx.newPage();
      await p.goto(`${BASE}/index.html`);
      await p.waitForSelector(".sapFCard", { timeout: 60000 });
      await semAnimacao(p);
      await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
        const cont = document.querySelector('[id$="--mainPage-cont"]');
        const h1 = document.querySelector("h1").getBoundingClientRect();
        const ativo = document.activeElement;
        return { rolagem: cont ? cont.scrollTop : -1, h1Topo: Math.round(h1.top), h1Base: Math.round(h1.bottom), alto: innerHeight, ativo: ativo && ativo.id, contorno: ativo && getComputedStyle(ativo).outlineStyle };
      });
      /* O foco fica no título, e o 1º Tab vai ao "Continuar", o 1º focável da página (R19 UX/UI: com blur(), pulava para a busca) */
      await p.keyboard.press("Tab");
      r.depoisDoTab = await p.evaluate(() => document.activeElement && document.activeElement.id);
      await ctx.close();
      const ok = r.rolagem === 0 && r.h1Topo >= 0 && r.h1Base <= r.alto && /--welcomeTitle$/.test(r.ativo || "") && r.contorno === "none" && /--continueLink$/.test(r.depoisDoTab || "");
      if (!ok) console.log(`  lista a ${largura} px: ${JSON.stringify(r)}`);
      return ok;
    };
    checks.push(["lista abre no topo, foco no título e 1º Tab no Continuar (375×640)", await noTopo(375, 640)]);
    checks.push(["lista abre no topo, foco no título e 1º Tab no Continuar (1280×600)", await noTopo(1280, 600)]);
    /* O topo é só na 1ª exibição: voltar do detalhe mantém a rolagem da lista (R19 QA, X3) */
    /* Contexto próprio: com outras páginas abertas no mesmo contexto, a página não tem o foco da janela e o focus() do NavContainer não rola */
    const ctxVolta = await browser.newContext({ locale: "pt-BR", viewport: { width: 1280, height: 800 } });
    ctxVolta.setDefaultNavigationTimeout(60000);
    const volta = await ctxVolta.newPage();
    await volta.goto(`${BASE}/index.html`);
    await volta.waitForSelector(".sapFCard", { timeout: 60000 });
    await semAnimacao(volta);
    await volta.evaluate(() => { document.querySelector('[id$="--mainPage-cont"]').scrollTop = 300; });
    /* Quem não mexeu no teclado sai da lista com o foco no título da abertura; uma repintura às vezes o tira antes, então o teste o garante */
    await volta.evaluate(() => document.querySelector('[id$="--welcomeTitle"]').focus({ preventScroll: true }));
    await volta.evaluate(() => { window.location.hash = "#/trilha/4"; });
    await volta.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    await semAnimacao(volta);
    await volta.goBack();
    await ate(() => volta.locator(".sapFCard").first().isVisible());
    /* O NavContainer devolve o foco guardado da lista só no fim da transição: ler antes disso deixava o defeito passar (R19 QA, mutante S) */
    await ate(() => volta.locator("button", { hasText: "Concluir módulo" }).isHidden());
    await volta.waitForTimeout(1000);
    await semAnimacao(volta);
    const rolagemNaVolta = await volta.evaluate(() => document.querySelector('[id$="--mainPage-cont"]').scrollTop);
    /* O foco não volta ao título: se voltasse, o focus() do NavContainer levaria a lista ao topo nos navegadores que rolam no foco.
       Conferir o foco, além da rolagem, pega o defeito também onde o headless não rola (R19 QA, mutante S) */
    const focoNaVolta = await volta.evaluate(() => document.activeElement && document.activeElement.id);
    /* Rolada a 300, a lista volta a 300 (#55; antes, o UI5 a levava a cerca de 256); sem a guarda do firstTime, ou com o foco preso no título, volta a 0 */
    if (Math.abs(rolagemNaVolta - 300) > 5 || /--welcomeTitle$/.test(focoNaVolta || "")) console.log(`  volta do detalhe: rolagem ${rolagemNaVolta}, foco ${focoNaVolta}`);
    checks.push(["volta do detalhe mantém a rolagem da lista, sem o foco no título", Math.abs(rolagemNaVolta - 300) <= 5 && !/--welcomeTitle$/.test(focoNaVolta || "")]);
    await ctxVolta.close();
    /* #55: aberta pelo "Ver detalhes" de um card com a lista rolada a 1162, a volta pelo "Voltar" deixa a lista no mesmo ponto
       (sozinha, ela ia a 456 a 1280×600) e o foco no botão do card que abriu a trilha. Todo quadro visível da volta já está
       nesse ponto: antes, a 375 px, a lista aparecia em 1157 e 2213 por ~330 ms (R19 UX/UI #57) */
    const voltaPeloCard = async (largura, altura) => {
      const ctxCard = await browser.newContext({ locale: "pt-BR", viewport: { width: largura, height: altura } });
      ctxCard.setDefaultNavigationTimeout(60000);
      const pc = await ctxCard.newPage();
      await pc.goto(`${BASE}/index.html`);
      await pc.waitForSelector(".sapFCard", { timeout: 60000 });
      await semAnimacao(pc);
      await pc.evaluate(() => { document.querySelector('[id$="--mainPage-cont"]').scrollTop = 1162; });
      const noCard = await pc.evaluate(() => {
        const b = [...document.querySelectorAll(".sapFCard button")].filter((x) => /detalhes/i.test(x.textContent))
          .find((x) => { const r = x.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight - 10; });
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return { id: b.id, x: r.x + r.width / 2, y: r.y + r.height / 2, rolagem: document.querySelector('[id$="--mainPage-cont"]').scrollTop };
      });
      let voltaCard = null;
      if (noCard) {
        await pc.mouse.click(noCard.x, noCard.y);
        await pc.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
        await semAnimacao(pc);
        /* Rolagem de cada quadro em que a lista está à vista, do clique no "Voltar" até 1,5 s depois */
        await pc.evaluate(() => {
          window.__quadros = [];
          const c = document.querySelector('[id$="--mainPage-cont"]');
          const t0 = performance.now();
          const f = () => { if (c.offsetParent !== null) window.__quadros.push(c.scrollTop); if (performance.now() - t0 < 1500) requestAnimationFrame(f); };
          requestAnimationFrame(f);
        });
        await pc.locator('[id$="detailPage-navButton"]').click();
        await ate(() => pc.locator("button", { hasText: "Concluir módulo" }).isHidden());
        await pc.waitForTimeout(1600);
        await semAnimacao(pc);
        /* A altura reservada na volta sai no AfterShow: presa, a lista vazia de uma busca ficaria com a altura de antes (R19 QA #57, W3) */
        voltaCard = await pc.evaluate(() => ({ rolagem: document.querySelector('[id$="--mainPage-cont"]').scrollTop, ativo: document.activeElement && document.activeElement.id,
          alturaReservada: document.querySelector('[id$="--mainPage-cont"]').firstElementChild.style.minHeight,
          fora: [...new Set(window.__quadros)].filter((v) => Math.abs(v - 1162) > 5) }));
      }
      await ctxCard.close();
      const ok = !!noCard && !!voltaCard && Math.abs(voltaCard.rolagem - noCard.rolagem) <= 5 && voltaCard.ativo === noCard.id && voltaCard.fora.length === 0 && voltaCard.alturaReservada === "";
      if (!ok) console.log(`  volta ao card a ${largura}×${altura}: ${JSON.stringify({ noCard, voltaCard })}`);
      return ok;
    };
    checks.push(["volta do detalhe pelo card: mesma rolagem em todo quadro e foco no botão do card (1280×600)", await voltaPeloCard(1280, 600)]);
    checks.push(["volta do detalhe pelo card: mesma rolagem em todo quadro e foco no botão do card (375×640)", await voltaPeloCard(375, 640)]);
    /* Foco visível: no tema Horizon, o UI5 desenha o foco no ::before do .sapMFocusable (borda de 2 px).
       Confere esse desenho com foco e sem foco, e que os pixels do botão mudam */
    const fo = await a11y.newPage();
    await fo.goto(`${BASE}/index.html`);
    await fo.waitForSelector(".sapFCard", { timeout: 60000 });
    let focado = false;
    for (let i = 0; i < 25 && !focado; i += 1) {
      await fo.keyboard.press("Tab");
      focado = await fo.evaluate(() => document.activeElement?.closest(".sapFCard") !== null && document.activeElement?.tagName === "BUTTON");
    }
    let focoVisivel = false;
    if (focado) {
      const anel = () => fo.evaluate(() => {
        const s = getComputedStyle(window.__botao.querySelector(".sapMFocusable"), "::before");
        return { desenhado: s.content !== "none" && parseFloat(s.borderTopWidth) >= 1 && s.borderTopStyle !== "none" };
      });
      const caixa = await fo.evaluate(() => { window.__botao = document.activeElement; const r = window.__botao.getBoundingClientRect(); return { x: r.x - 4, y: r.y - 4, width: r.width + 8, height: r.height + 8 }; });
      await ate(async () => (await anel()).desenhado);
      const comFoco = await fo.screenshot({ clip: caixa });
      const anelComFoco = await anel();
      await fo.evaluate(() => document.activeElement.blur());
      await ate(async () => !(await anel()).desenhado);
      const semFoco = await fo.screenshot({ clip: caixa });
      const anelSemFoco = await anel();
      focoVisivel = anelComFoco.desenhado && !anelSemFoco.desenhado && !comFoco.equals(semFoco);
    }
    checks.push(["foco visível no botão do card (Tab)", focoVisivel]);
    /* Esc: a lista de ordenação abre pelo teclado e fecha com Esc, com o foco de volta no Select.
       Recarrega para o Tab partir do topo, já que o Select fica acima dos cards */
    await fo.goto(`${BASE}/index.html`);
    await fo.waitForSelector(".sapFCard", { timeout: 60000 });
    let noSelect = false;
    for (let i = 0; i < 25 && !noSelect; i += 1) {
      await fo.keyboard.press("Tab");
      noSelect = await fo.evaluate(() => !!document.activeElement?.closest('[id$="--sortSelect"]'));
    }
    let escOk = false;
    if (noSelect) {
      await fo.keyboard.press("Alt+ArrowDown");
      const lista = fo.locator(".sapMSelectList:visible");
      const abriu = await lista.first().waitFor({ timeout: 5000 }).then(() => true, () => false);
      await fo.keyboard.press("Escape");
      escOk = abriu && await ate(async () => (await lista.count()) === 0 && await fo.evaluate(() => !!document.activeElement?.closest('[id$="--sortSelect"]')));
    }
    checks.push(["ordenação abre pelo teclado e fecha com Esc", escOk]);
    await a11y.close();
    /* Celular (#31): 375 x 812, sem rolagem horizontal na lista e no detalhe, axe na lista
       e os controles da barra alcançáveis (visíveis ou no menu de estouro do OverflowToolbar) */
    const cel = await browser.newContext({ locale: "pt-BR", viewport: { width: 375, height: 812 }, hasTouch: true });
    cel.setDefaultNavigationTimeout(60000);
    const mob = await cel.newPage();
    /* O conteúdo da Page do UI5 rola dentro de um contêiner que corta o excesso lateral: além do scrollWidth,
       confere que nenhum elemento visível passa da borda direita da tela */
    const semRolagemLateral = () => mob.evaluate(() => {
      const largura = window.innerWidth;
      const fora = [...document.querySelectorAll(".sapMPage *")].filter((el) => {
        if (!el.getClientRects().length || getComputedStyle(el).visibility === "hidden") return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > largura + 1;
      });
      if (fora.length) console.log(`fora da tela: ${fora.slice(0, 3).map((el) => el.id || el.className).join(", ")}`);
      return document.documentElement.scrollWidth <= largura && fora.length === 0;
    });
    mob.on("console", (m) => { if (m.text().startsWith("fora da tela")) console.log(`  celular: ${m.text()}`); });
    await mob.goto(`${BASE}/index.html`);
    await mob.waitForSelector(".sapFCard", { timeout: 60000 });
    const onzeNoCelular = await ate(async () => (await mob.locator(".sapFCard").count()) === 11);
    checks.push(["celular: lista sem rolagem horizontal (375 px)", onzeNoCelular && await semRolagemLateral()]);
    checks.push(["celular: axe sem violações na lista (375 px)", semViolacoes("lista no celular", await axe(mob))]);
    const controles = ["searchField", "statusFilter", "sortSelect", "favoriteOnly"];
    const visivel = (id) => mob.locator(`[id$="--${id}"]`).first().isVisible();
    const estouro = mob.locator('[id$="-overflowButton"]:visible');
    if (await estouro.count()) await estouro.first().click();
    let alcancaveis = true;
    for (const id of controles) {
      const ok = await ate(() => visivel(id), 5000);
      if (!ok) console.log(`  celular: ${id} não aparece nem no menu de estouro`);
      alcancaveis = alcancaveis && ok;
    }
    checks.push(["celular: busca, status, ordenação e só favoritas alcançáveis", alcancaveis]);
    await mob.keyboard.press("Escape");
    await mob.goto(`${BASE}/index.html#/trilha/4`);
    await mob.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    await semAnimacao(mob);
    checks.push(["celular: detalhe sem rolagem horizontal (375 px)", await semRolagemLateral()]);
    checks.push(["celular: axe sem violações no detalhe (375 px)", semViolacoes("detalhe no celular", await axe(mob))]);
    /* A 320 px, os nomes longos dos módulos quebram a linha em vez de sair com "…" (trilha 5, R19 de UX/UI) */
    await mob.setViewportSize({ width: 320, height: 640 });
    await mob.goto(`${BASE}/index.html#/trilha/5`);
    await mob.locator('[id$="--modulesList"] li.sapMLIB').first().waitFor({ timeout: 60000 });
    await semAnimacao(mob);
    const cortados = await mob.locator('[id$="--modulesList"] .sapMSLITitleOnly, [id$="--modulesList"] .sapMSLITitle').evaluateAll((els) => els.filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent));
    if (cortados.length) console.log(`  320 px: nomes cortados: ${cortados.join(" | ")}`);
    checks.push(["celular: nomes dos módulos inteiros a 320 px", cortados.length === 0 && (await mob.locator('[id$="--modulesList"] .sapMSLITitleOnly, [id$="--modulesList"] .sapMSLITitle').count()) === 7]);
    await cel.close();
    /* Medição (D5): nada do GoatCounter em localhost; no "site publicado", o script carrega e o detalhe conta o evento */
    const pedidosGc = [];
    context.on("request", (r) => { if (r.url().startsWith("https://gc.zgo.at/")) pedidosGc.push(r.url()); });
    const local = await context.newPage();
    await local.goto(`${BASE}/index.html#/trilha/4`);
    await local.locator("button", { hasText: "Concluir módulo" }).waitFor({ timeout: 60000 });
    checks.push(["medição não carrega em localhost", (await local.locator("script[data-goatcounter]").count()) === 0 && pedidosGc.length === 0]);
    const pub = await context.newPage();
    await pub.route("https://gc.zgo.at/count.js", (r) => r.fulfill({ contentType: "text/javascript", body: "window.goatcounter = { count: function (o) { (window.__eventos = window.__eventos || []).push(o); } };" }));
    await pub.goto(`http://portal.test:${PORT}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 }); /* a carga completa pode passar de 30 s com a máquina ocupada */
    await pub.waitForSelector(".sapFCard", { timeout: 60000 });
    const endereco = await pub.locator("script[data-goatcounter]").getAttribute("data-goatcounter");
    checks.push(["medição carrega no site com o código do portfólio", endereco === "https://douglasabnovato.goatcounter.com/count"]);
    await pub.waitForFunction(() => window.goatcounter && window.goatcounter.count, null, { timeout: 10000 }).catch(() => {});
    await pub.goto(`http://portal.test:${PORT}/index.html#/trilha/4`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await pub.waitForFunction(() => (window.__eventos || []).some((e) => e.path === "abrir-trilha" && e.event === true), null, { timeout: 10000 }).catch(() => {});
    checks.push(["abrir a trilha conta o evento abrir-trilha", await pub.evaluate(() => (window.__eventos || []).some((e) => e.path === "abrir-trilha" && e.event === true))]);
    for (const [name, ok] of checks) { console.log(`${ok ? "ok  " : "FALHA"} ${name}`); if (!ok) failures += 1; }
  } finally {
    await browser.close();
    await encerrar(server);
  }
  /* Regressão do #53: depois do teste, a porta fica livre (nenhum ui5 serve sobrando) */
  const livre = !(await portaOcupada());
  console.log(`${livre ? "ok  " : "FALHA"} ui5 serve encerrado e porta ${PORT} livre no fim`);
  if (!livre) failures += 1;
  return failures ? 1 : 0;
}

main().then((code) => process.exit(code)).catch((err) => { console.error(err); process.exit(1); });
/* Fim de run-qunit.cjs */
