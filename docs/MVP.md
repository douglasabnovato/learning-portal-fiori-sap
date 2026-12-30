# MVP — Learning Portal Fiori SAP

> Criado em 31/10/2026. Revisto em 03/11, 10/11, 16/11, 18/11 e 09/12/2026 (revisão de 09/12: auditoria do MVP contra o código; o 9 volta a "Parcial" por 11 alertas novos do Dependabot sem decisão, e o 7 registra o PR #49. Revisão de 18/11, 21h40: site no ar, LCP medido no link publicado, dist enxuto, celular, ESLint e OPA5). Este arquivo é a fonte única do estado.

**Nível:** Vitrine (N2). Os 12 critérios se aplicam.

**Resumo:** 10 de 12 aplicáveis atendidos. **Limite do critério 7:** no celular, o texto aparece em 1,54 s, mas a tela fica cerca de 3,2 s sem responder bem ao toque (TBT, mediana de 26/12/2026); a régua mede só o LCP.

**Finalizado:** não — o 9 segue "Parcial": em 26/12/2026 são 26 alertas abertos do Dependabot, todos de desenvolvimento, e 23 não estão na [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento.md). Os 3 que estão nela (nº 1, 2 e 20) também esperam o aceite do responsável. Nenhum chega a quem visita o site, e nenhum tem troca segura hoje: o que destrava é uma versão nova do UI5 Tooling (`@ui5/cli`) e do `cheerio`, ou o aceite do responsável numa ADR (ver "Os 23 alertas sem decisão", abaixo). O 5 depende do responsável (conferir as visitas no painel do GoatCounter, #16, com `depende-do-responsavel`).

## Produto

- **Problema:** quem avalia precisa ver domínio de SAPUI5 e Fiori num portal de trilhas de aprendizagem que dá para abrir.
- **Público:** recrutadores e pessoas da área SAP que avaliam o portfólio.
- **Hipótese:** acreditamos que quem avalia o portfólio encontra uma trilha e vê o progresso dela sozinho. Saberemos quando uma pessoa de fora fizer o percurso "ache a trilha de Joule e veja o progresso" em menos de 1 minuto no site publicado (#27), e o GoatCounter mostrar as visitas e o evento `abrir-trilha` (#16).
- **Métrica:** tempo do percurso "ache a trilha de Joule e veja o progresso", medido por sessão observada no site publicado (#27), com visitas e `abrir-trilha` no GoatCounter (a conta responde desde 25/12; falta conferir visitas no painel, #16) — meta: menos de 1 minuto, decidida pelo coordenador em 10/11/2026 (D1), revisável pelo responsável (#17).

## Problema e hipótese

**Problema e público:** mostra domínio de SAPUI5 e Fiori em um portal de trilhas de aprendizagem que recrutadores e pessoas da área SAP podem abrir.

**Hipótese:** acreditamos que quem avalia o portfólio encontra uma trilha e vê o progresso dela sozinho. **Meta:** em menos de 1 minuto. **Saberemos quando** uma pessoa de fora fizer o percurso "ache a trilha de Joule e veja o progresso" em menos de 1 minuto no site publicado (#27), e o painel do GoatCounter mostrar as visitas e o evento `abrir-trilha` (#16). Meta decidida pelo coordenador em 10/11/2026 (decisão D1) e revisável pelo responsável (#17).

## 1. Critérios

Situação revista em 26/12/2026, com medida nova só no 7 e no 9. Os outros comandos são de 18/11/2026, na branch `feature/2026-11-18`, salvo indicação.

| # | Critério | Situação em 26/12/2026 | Evidência ou o que falta | Issue |
|---|---|---|---|---|
| 1 | Problema e público claros | Atende | Frase acima e `docs/PLANO-DE-ACAO.md` (ciclo de 16/11/2026) | — |
| 2 | Hipótese a validar | Atende | Hipótese acima, com meta numérica e "saberemos quando" | #17 (confirmação do responsável) |
| 3 | Fluxo principal completo | Atende | No navegador: `npm test` roda lista, busca, detalhe, progresso salvo, favoritos e teclado no Chromium, e o OPA5 (catálogo, busca "Joule", detalhe) passa com 3 asserções. No site, pela decisão D2 de 10/11/2026: `curl -s -o /dev/null -w "%{http_code}" https://douglasabnovato.github.io/learning-portal-fiori-sap/` deu 200, e `SITE_URL=https://douglasabnovato.github.io/learning-portal-fiori-sap/ npm run test:dist` passou nas 8 checagens (11 cards, busca, detalhe, F5, trilha inexistente, estado vazio, nenhuma requisição com erro, nada de `ui5.sap.com`) | #27 (validação com pessoa de fora) |
| 4 | Escopo enxuto | Atende | Dados fixos em JSON; seção "Fora do MVP" abaixo | — |
| 5 | Medição de uso | Parcial | Código pronto: GoatCounter sem cookie, só fora de `localhost`, com o evento `abrir-trilha`; os 3 testes da medição passam no `npm test`. A conta responde desde 25/12; falta conferir visitas no painel | #16 (responsável) |
| 6 | Falhas tratadas | Atende | `npm test`: "busca vazia mostra o estado vazio", "sem favoritas mostra o estado vazio", "com favorita, busca vazia mostra o aviso comum", "id inexistente mostra aviso" e "falha ao carregar mostra aviso" (rota de `trilhas.json` abortada) passam; QUnit de armazenamento bloqueado em `progress.qunit.js` e `favoritos.qunit.js` | — |
| 7 | Desempenho aceitável | Atende | **No site, 26/12/2026, 22h22 a 22h26** (Lighthouse 12.8.2 móvel, build da `main` `2d53654`, 5 execuções): LCP 1,72 / 1,71 / 1,54 / 1,54 / 1,53 s, **mediana 1,54 s**, CLS de 0 a 0,012, elemento o `h1` da faixa de abertura. `lighthouse https://douglasabnovato.github.io/learning-portal-fiori-sap/ --only-categories=performance --form-factor=mobile --output=json --chrome-flags="--headless --no-sandbox"`, com o GoatCounter bloqueado para não contar visita. **Limite conhecido:** o TBT vai de 2.482 a 5.242 ms (mediana 3.236 ms), acima dos 1.248 a 1.670 ms de 18/11. O texto aparece cedo, mas a tela só responde bem depois de o UI5 rodar. A régua mede o LCP; a resposta ao toque segue como melhoria. Antes: com a faixa de abertura (#39), Lighthouse 12.8.2 móvel local, 26/12/2026: LCP 1,05 / 1,05 / 1,05 s, elemento o `h1` da faixa, CLS 0. O pacote foi montado à mão (460 módulos, 2,0 MB, com gzip), porque o UI5 Tooling não está instalado nesta máquina; não é o `npm run build`. No ar, até 26/12, o build de 19/11: Lighthouse 12.8.2 móvel no site publicado (build do commit `dfacceb`, run 43927298915 do **Publicar**), 4 execuções: LCP 8,59 / 8,39 / 8,48 / 8,83 s. Válidas as 3 com FCP observado abaixo de 2 s: mediana **8,48 s**, TBT de 1.248 a 1.670 ms. Elemento do LCP: a faixa de boas-vindas (`#__strip0-content`) ou o texto de um card. 91% do LCP é atraso de renderização: o `sap-ui-custom.js` tem 2,3 MB (600 KB com gzip) e o texto só aparece depois de o UI5 rodar Na sprint, em 08/12/2026 (PR #49, Refs #39): a faixa de abertura em HTML vem antes do UI5, o bootstrap foi para o fim do `body`, e o `sap-ui-custom.js` passou de 2.502.602 para 2.322.499 bytes (593.493 com gzip). Medida local do PR, que não é Lighthouse: LCP de 7.220 ms para cerca de 290 ms. Em 09/12, no ar, o build de 19/11: `curl -sI .../resources/sap-ui-custom.js`, 09/12/2026: `Content-Length: 2333478`, `Last-Modified` 19/11; o **Publicar** falhou em 25/11 (#46). | #39, #46 |
| 8 | Acessibilidade básica | Atende | `npm test`: axe (WCAG 2.1 A e AA) sem violações na lista com as 11 trilhas reais em 1280 px, no detalhe, na trilha inexistente e na lista em 375 px (celular); detalhe aberto só com Tab e Enter; foco visível conferido no anel que o UI5 desenha (`.sapMFocusable::before`); lista de ordenação abre pelo teclado e fecha com Esc. No celular (375 px), nenhum elemento visível passa da borda na lista e no detalhe; a checagem achou o título cortado em "Minha jornada de apre..." e ele passou a quebrar a linha (#31). Lighthouse no site: acessibilidade 100 nas 4 execuções. O app não tem tema escuro próprio (só `sap_horizon`, sem `prefers-color-scheme`), então a segunda passada do axe é a do celular | — |
| 9 | Segurança e conformidade | Parcial | `npm audit --omit=dev`: 0 vulnerabilidades (18/11/2026). `gh api "repos/douglasabnovato/learning-portal-fiori-sap/dependabot/alerts?state=open&per_page=100"` em 18/11/2026: 3 abertos (#1 `@sigstore/core`, #2 `sigstore` e #20 `minimatch`), os 3 na [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento.md), de desenvolvimento, fora do `dist/`. **Em 26/12/2026, 26 abertos**, todos de desenvolvimento, 23 deles sem decisão. **Em 09/12/2026, 14 abertos**, todos de desenvolvimento: além dos 3, 9 do `tar` (#21 a #23 e #25 a #30, 8 altos), o #31 (`minimatch`) e o #32 (`terser`), de 02 a 08/12, com versão corrigida e **sem decisão** (a ADR-06 não os cobre). **Em 27/12/2026, os mesmos 26 abertos**; o motivo de cada um e o que destrava estão em "Os 23 alertas sem decisão". Pela régua de 16/11, o 9 fica "Parcial" até a atualização ou uma ADR. O ESLint novo não muda o `npm audit` completo (25 antes e depois). Sem segredo no código; sem dado pessoal (progresso e favoritos só no navegador) | #35 |
| 10 | Entrega confiável | Atende | `gh api repos/douglasabnovato/learning-portal-fiori-sap/rules/branches/main` em 18/11/2026: `deletion`, `non_fast_forward`, `pull_request` e `required_status_checks`; o ruleset `principal-protegida` exige o check `verificar` | — |
| 11 | Testes dos fluxos críticos | Atende | `npm run lint`: 0 problemas. `npm test`: 49 asserções QUnit, 3 do OPA5 e 33 checagens no navegador (em 08/12/2026, com a lista de módulos da #20: 63 asserções QUnit, 3 do OPA5 e 41 checagens, entre elas os nomes dos módulos inteiros a 320 px, o anúncio polido de "Concluir módulo" e "Desfazer" para o leitor de tela, a lista sem `aria-live` e o axe no detalhe a 375 px), nenhuma pulada, sem esperas fixas (#33); 3 execuções seguidas verdes, em 34, 33 e 32 s (antes: 67 e 85 s). `npm run build` e `npm run test:dist`: 8 checagens no `dist/` servido em `/learning-portal-fiori-sap/`. O CI roda lint, testes, build e `test:dist` no job `verificar` | — |
| 12 | Documentação honesta | Atende | README: `npm start`, `npm run lint`, `npm test`, `npm run build` e `npm run test:dist` conferidos contra o `package.json`; o link do site responde 200 e abre o portal. `docs/DEPLOY.md` com o estado de 18/11/2026 e o tamanho do `dist/` | — |

**Atendidos:** 1, 2, 3, 4, 6, 7, 8, 10, 11 e 12. **Parciais:** 5 e 9.

**Por que "Finalizado: não":** 23 alertas do Dependabot, todos de desenvolvimento, estão sem decisão. No 5, a conta responde desde 25/12; falta conferir visitas no painel (#16).

### Os 23 alertas sem decisão (27/12/2026)

Todos vêm do `@ui5/cli` 4, a ferramenta que gera o site. O `package.json` não tem `dependencies`. Em 27/12/2026, procurei no JavaScript publicado (`resources/sap-ui-custom.js`, 2,3 MB) nomes próprios do `tar`, do `css-what` e do `domutils` (`GNUDumpDir`, `isTraversal` e `removeSubsets`) e a palavra `minimatch`: nenhum aparece.

| Alertas | Por que não há troca segura hoje | O que destrava |
|---|---|---|
| 18 do `tar` (#21 a #23, #25 a #28, #30, #36 a #43, #50 e #51) | A correção está no `tar` 8, que tirou os streams do Node. O `pacote` 19, que baixa o OpenUI5 no build, depende deles (`lib/fetcher.js`). O `pacote` 22, o mais novo, ainda pede o `tar` 7 | um `pacote` com o `tar` 8, usado pelo UI5 Tooling |
| 1 do `minimatch` (#35) | A correção está no `minimatch` 11, e o `glob` 10 do UI5 Tooling não acha arquivos com ele | o UI5 Tooling 5, hoje em alfa; conferir quando sair |
| 3 do `domutils` (#56, #58 e #61) | O `@ui5/builder` fixa o `cheerio` 1.0.0, que pede o `domutils` 3; a correção está na 4.1 | um `cheerio` com o `domutils` 4, usado pelo UI5 Tooling |
| 1 do `css-what` (#54) | O mesmo `cheerio` pede o `css-what` 6; a correção está na 8.1 | o mesmo |

As trocas do `tar`, do `domutils` e do `css-what` foram avaliadas pela leitura do código e dos requisitos, sem rodar o build.

## 2. Tarefas

| # | Tarefa | Situação |
|---|---|---|
| 1 | Publicação no Pages pelo Actions, travada por `PAGES_VIA_ACTIONS` | Feito (PR #5 e #28) |
| 2 | Ligar o Pages e criar a variável | Feito pelo responsável; conferido em 18/11/2026 (site 200, `PAGES_VIA_ACTIONS=true`) (#3) |
| 3 | Progresso salvo no navegador | Feito (#6) |
| 4 | Resumo da jornada, "Continuar" e ordenação | Feito (#13) |
| 5 | `main` protegida com o check `verificar` | Feito em 10/11/2026 (#14) |
| 6 | Medição sem cookie | Código feito em 10/11/2026; conta com o responsável (#16) |
| 7 | Favoritos e estado vazio corrigido | Feito em 16/11/2026 (#18, fecha no merge da `main`) |
| 8 | axe, foco visível e Esc no teste do navegador | Feito em 16/11/2026 |
| 9 | Medir LCP no ar | Medido em 18/11/2026: 8,48 s (#15); com a correção no ar, 1,54 s em 26/12/2026 (#39) |
| 10 | Esperas por condição no teste do navegador | Feito em 18/11/2026 (#33) |
| 11 | Celular (375 px) no teste do navegador | Feito em 18/11/2026 (#31) |
| 12 | `dist/` enxuto e teste do build no subcaminho | Feito em 18/11/2026 (#30) |
| 13 | ESLint e OPA5 no CI | Feito em 18/11/2026 (#19) |
| 14 | Lista de módulos no detalhe da trilha | Feito em 08/12/2026 na sprint `developer/sprint-2026-12-10` (#20); chega ao site depois do merge na `main` e da publicação |

## 3. Fora do MVP

OData real, SAP BTP, autenticação e gráficos.

## Medições

- 26/12/2026, 22h22 a 22h26: Lighthouse 12.8.2 móvel no site publicado, 5 execuções. LCP 1,72 / 1,71 / 1,54 / 1,54 / 1,53 s, mediana 1,54 s. TBT 2.482 / 3.236 / 5.242 / 3.085 / 4.290 ms, mediana 3.236 ms.
- 18/11/2026, 21h: Lighthouse 12.8.2 móvel no site publicado, 4 execuções (LCP 8,59 / 8,39 / 8,48 / 8,83 s; FCP observado 2,53 / 1,37 / 1,97 / 1,65 s). Mediana das 3 válidas: 8,48 s. TBT 1.516 / 1.248 / 1.253 / 1.670 ms. Acessibilidade 100. Peso da página: cerca de 1,1 MB.
- 16/11/2026: sem site publicado, o LCP segue sem medida no link.
- 02/11/2026: Lighthouse 12.8.2 local, perfil móvel simulado, sem aparelho real.

## Histórico

- 27/12/2026: o motivo dos 23 alertas sem decisão e o que os destrava entram no critério 9, que segue "Parcial". Nenhum critério muda.
- 26/12/2026, 22h26: o critério 7 passa de "Não atende" a **"Atende"**, medido no site: LCP de 8,48 para 1,54 s. O TBT subiu e fica registrado como limite. O 9 segue "Parcial": 26 alertas abertos, 23 sem decisão, todos de desenvolvimento. **Resumo:** 9 → 10 de 12. **Finalizado:** segue não.
- 25/12/2026, 21h30: correções compatíveis no `package-lock.json`, ícone e cartão de compartilhamento, só na branch de trabalho; os alertas só fecham quando isso chegar à `main`. Dos 30 abertos hoje, saem 6 e ficam 24, todos de desenvolvimento. Nenhum critério muda.
- 09/12/2026: auditoria do MVP contra o código e o GitHub. O 9 volta a "Parcial": `gh api ".../dependabot/alerts?state=open&per_page=100"` dá 14 abertos, e 11 (de 02 a 08/12: `tar`, `minimatch` e `terser`) não estão na ADR-06. O 7 segue "Não atende" e registra o PR #49 (faixa em HTML e pacote menor, na sprint) e a publicação parada desde 25/11 (#46). **Resumo:** 10 → 9 de 12. **Finalizado:** segue não.
- 08/12/2026: lista de módulos no detalhe (#20), na sprint. O critério 11 ganhou os números novos do `npm test`; os outros critérios não mudam.
- 20/11/2026: bloco Produto padronizado, sem mudar critérios.

### Revisão de 16/11/2026, 14h50 (antes da revisão de 18/11)

**Resumo:** 9 de 12 (1, 2, 4, 6, 8, 9, 10, 11 e 12). **Finalizado:** sim. O 3, o 5 e o 7 estavam "Parcial": o site dava 404, e o LCP não tinha medida no link. Em 18/11, com o site no ar, o 3 passou a "Atende" e o 7 a "Não atende" (8,48 s).

### Revisão de 16/11/2026, 14h50 (ADR dos alertas)

Ordem do responsável ("Regra geral por ADR"): os 3 alertas, todos do `@ui5/cli` e fora do `dist/`, ficam aceitos na ADR-06. O 9 vai para "Atende"; Resumo de 8 para 9 de 12; Finalizado de "não" para "sim".

### Revisão de 16/11/2026, 12h33 (alertas do Dependabot)

Antes: **Resumo** 8 de 12, **Finalizado:** sim, com o 9 em "Parcial" por alertas desligados (403, #29). Depois: alertas ligados, 3 abertos sem correção sem versão maior (#35). O 9 segue "Parcial" e o Finalizado cai para "não". Resumo segue 8 de 12.

### Estado de 10/11/2026, antes do ciclo de 16/11

**Resumo:** 8 de 12 (1, 2, 4, 6, 9, 10, 11 e 12). **Finalizado:** sim. Diferenças para a tabela atual: o 8 estava "Parcial" (sem axe); o 9 estava "Atende" só pelo `npm audit`, com o Dependabot desligado, o que a regra atual não aceita; o 6 citava a busca vazia, mas o estado vazio nunca aparecia.

### Estado de 10/11/2026, antes do ciclo da faixa de 90%

**Resumo:** 7 de 12 aplicáveis atendidos (1, 4, 6, 9, 10, 11 e 12). **Finalizado:** sim. O 2 estava "Parcial" e o 5 "Não atende".
