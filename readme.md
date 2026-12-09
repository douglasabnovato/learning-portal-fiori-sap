# Learning Portal Fiori SAP

Aplicação web desenvolvida com **SAPUI5** e **SAP Fiori**, criada como projeto de portfólio e laboratório prático para desenvolvimento de aplicações corporativas com UI5.

O projeto simula um **portal de aprendizagem tecnológica**, permitindo visualizar trilhas de formação, acompanhar progresso, consultar informações e explorar conceitos de desenvolvimento utilizando os padrões e componentes nativos do ecossistema SAPUI5.

---

## Estado e próximos passos (revisão de 09/12/2026)

No ar: https://douglasabnovato.github.io/learning-portal-fiori-sap/ (GitHub Pages, publicado pelo Actions). O site ainda serve o build de 19/11/2026: a publicação falhou em 25/11 ([#46](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/46)).

Critérios do MVP (N2): 9 de 12 atendidos em 09/12/2026 ([docs/MVP.md](docs/MVP.md)). Finalizado: não. O 7 não atende: o LCP móvel no site é de 8,48 s, e a meta é 2,5 s ([#39](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/39)); a correção do PR #49 está na sprint e espera o merge na `main` e a publicação. O 5 depende da conta do GoatCounter ([#16](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/16), responsável). O 9 voltou a "Parcial" em 09/12/2026: dos 14 alertas do Dependabot abertos, todos de desenvolvimento, 11 novos (`tar`, `minimatch` e `terser`, de 02 a 08/12) não estão na [ADR-06](docs/adr/0006-aceitar-alertas-de-desenvolvimento.md); pedem atualização ou o aceite do responsável.

**O que foi feito**
- 08 e 09/12/2026, na sprint `developer/sprint-2026-12-10` (chega ao site depois do merge na `main` e da publicação): lista de módulos no detalhe ([#20](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/20)); faixa de abertura em HTML e pacote menor ([#39](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/39), PR #49); e as correções [#50](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/50), [#51](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/51), [#52](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/52), [#53](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/53), [#55](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/55) e [#60](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/60). As telas do README entraram em 07/12 ([#44](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/44), PR #47).
- 18/11/2026: teste do navegador sem esperas fixas ([#33](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/33)); celular em 375 px, com o título que agora quebra a linha ([#31](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/31)); `dist/` de 145 MB para 56 MB, com teste do build no subcaminho do Pages ([#30](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/30)); ESLint e OPA5 no CI ([#19](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/19)); LCP medido no site ([#15](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/15)).
- 16/11/2026: alertas de desenvolvimento do Dependabot aceitos na [ADR-06](docs/adr/0006-aceitar-alertas-de-desenvolvimento.md) ([#35](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/35)).
- Ciclo de 16/11/2026 (PR feature → sprint [#32](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/32)): favoritos nas trilhas ([#18](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/18)); estado vazio da busca, que nunca aparecia, corrigido; axe na lista, no detalhe e na trilha inexistente, foco visível e Esc no teste do navegador; dependências de desenvolvimento atualizadas; [docs/DEPLOY.md](docs/DEPLOY.md) refeito.
- Ciclo de 10/11/2026 ([#28](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/28)): medição de uso sem cookie (GoatCounter), publicação no Pages travada pela variável `PAGES_VIA_ACTIONS`, meta da hipótese.
- Antes: `main` protegida, resumo da jornada, ordenação e CI nos PRs para a `developer` ([#21](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/21)), aviso de falha e teste de teclado ([#11](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/11)), progresso salvo no navegador ([#9](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/9)).

**O que queremos fazer**
- [#39](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/39) Baixar o LCP móvel do site para até 2,5 s.
- [#27](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/27) Validar com uma pessoa de fora, no site publicado.
- [#46](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/46) Voltar a publicar: o **Publicar** falha no deploy desde 25/11.

**Com o responsável**
- [#16](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/16) Criar a conta do GoatCounter.
- [#17](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/17) Confirmar a hipótese e a meta.
- [#3](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/3), [#15](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/15) e [#29](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/29): já cumpridas em 18/11/2026; falta fechar.

**Onde está a documentação**
- Estado e critérios: [docs/MVP.md](docs/MVP.md).
- Plano do ciclo: [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md), seção "Ciclo de 16/11/2026".
- Publicação: [docs/DEPLOY.md](docs/DEPLOY.md).
- Arquitetura e análises antigas: [docs/ARQUITETURA.md](docs/ARQUITETURA.md), [docs/ANALISE.md](docs/ANALISE.md), [docs/AVALIACAO.md](docs/AVALIACAO.md).

## 🎯 Objetivo do Projeto

O objetivo do Learning Portal Fiori SAP é construir uma aplicação que represente, de forma prática, uma solução corporativa moderna utilizando:

- SAPUI5
- SAP Fiori
- Fiori Horizon
- Arquitetura MVC
- XML Views
- Data Binding
- JSONModel
- Componentização
- Internacionalização (i18n)
- Controles nativos SAPUI5
- UI responsiva
- UI/UX orientada a aplicações corporativas

Além de funcionar como aplicação, o projeto também serve como laboratório para estudar e aplicar boas práticas de desenvolvimento SAPUI5.

---

## 🖥️ Visão da Aplicação

O Learning Portal apresenta uma área principal de aprendizagem contendo:

- apresentação da jornada de aprendizado;
- mensagem contextual ao usuário;
- catálogo de trilhas;
- progresso de cada trilha;
- status de aprendizado;
- quantidade de módulos;
- carga horária;
- acesso aos detalhes da trilha.

A interface utiliza **Cards responsivos** para transformar a antiga listagem administrativa em uma experiência mais próxima de um portal de aprendizagem.

### Telas

Capturas do [site publicado](https://douglasabnovato.github.io/learning-portal-fiori-sap/) em 07/12/2026, em 375 px (celular) e 1280 px (computador). Os dados das trilhas são os de demonstração do próprio app (`webapp/model`).

| | Celular (375 px) | Computador (1280 px) |
|---|---|---|
| **Jornada** | <img src="docs/imagens/inicio-celular.jpg" width="180" alt="Início no celular: o título My learning journey, a mensagem de boas-vindas, o resumo da jornada (11 trilhas, 5 em andamento, 2 concluídas, 36% e 121 de 338 horas), a busca e o card da trilha SAPUI5 e Fiori Foundation"> | <img src="docs/imagens/inicio-computador.jpg" width="480" alt="Início no computador: o resumo da jornada, a busca, os filtros por status, a ordenação, Favorites only e os 3 primeiros cards de trilha com progresso, módulos e horas"> |
| **Detalhe da trilha** | <img src="docs/imagens/trilha-celular.jpg" width="180" alt="Detalhe da trilha SAPUI5 e Fiori Foundation no celular: 45 horas, 6 de 8 módulos, status Em Andamento e o progresso de 75%"> | <img src="docs/imagens/trilha-computador.jpg" width="480" alt="Detalhe da trilha no computador: título, total e módulos concluídos, 45 horas, Em Andamento, a visão geral, a barra de 75% e os botões Complete module e Undo"> |

---

## ✨ Funcionalidades Atuais

### 📚 Catálogo de Trilhas

As trilhas são carregadas dinamicamente a partir de um arquivo JSON local:

```text
webapp/model/trilhas.json
```

O modelo é disponibilizado pela configuração da aplicação e utilizado através de **Data Binding**.

---

### ⭐ Favoritos

Cada card tem uma estrela (botão de alternância, como no padrão "Flag and Favorite" do Fiori). As favoritas ficam salvas no navegador e voltam ao recarregar. A caixa **Só favoritas** filtra o catálogo; sem nenhuma marcada, aparece um aviso. O código fica em `webapp/model/favoritos.js`, com testes em `webapp/test/unit/favoritos.qunit.js`.

---

### 🧭 Resumo da jornada e ordenação

O topo do catálogo mostra cinco números: trilhas, em andamento, concluídas, progresso geral e horas estudadas. O progresso geral soma os módulos de todas as trilhas, para uma trilha curta não pesar igual a uma longa. O atalho **Continuar** abre a trilha em andamento mais adiantada.

O catálogo pode ser ordenado por título, maior progresso ou menor carga horária, e volta à ordem original. O cálculo fica em `webapp/model/resumo.js`, com testes em `webapp/test/unit/resumo.qunit.js`.

---

### 🃏 Cards de Aprendizagem

As trilhas são apresentadas utilizando:

- `sap.f.Card`
- `sap.f.cards.Header`
- `sap.f.GridContainer`

Cada Card apresenta informações relevantes da trilha:

- título;
- status;
- descrição;
- percentual de progresso;
- módulos concluídos;
- total de módulos;
- carga horária;
- ação para visualizar detalhes.

A utilização de `sap.f` permite estruturar uma experiência visual mais adequada para dashboards e portais corporativos.

---

### 📊 Indicador de Progresso

Cada trilha apresenta seu progresso através do controle:

```text
sap.m.ProgressIndicator
```

O percentual é calculado pelo `model/formatter.js` a partir dos módulos concluídos:

```xml
percentValue="{ parts: ['Concluidos', 'ModulosCount'], formatter: '.formatter.progresso' }"
```

O estado visual também é definido de acordo com o status da trilha.

Exemplo:

```text
Concluído    → Success
Em Andamento → Information
Não Iniciado → None
```

---

### 📋 Módulos da trilha

O detalhe lista os módulos da trilha em ordem, com a situação de cada um em texto: **Concluído**, **Próximo** ou **A fazer**. **Concluir módulo** marca o próximo da lista, e **Desfazer** volta o último.

- Os nomes vêm de `Modulos` no `model/trilhas.json`.
- O `model/modulos.js` marca a situação a partir dos módulos concluídos.
- O teste `modulos.qunit.js` confere o JSON real: nenhum módulo repetido, e o `ModulosCount` igual ao tamanho da lista.

---

### 🎯 Status das Trilhas

O status da formação é apresentado visualmente no Card.

Exemplos:

```text
Concluído
Em Andamento
Não Iniciado
```

A aplicação utiliza estados semânticos do SAPUI5 para facilitar a identificação visual da situação de cada trilha.

---

### 🌎 Internacionalização

A aplicação utiliza Resource Bundles para centralizar os textos da interface.

Arquivos:

```text
webapp/i18n/i18n.properties
webapp/i18n/i18n_en.properties
```

A interface utiliza bindings como:

```xml
text="{i18n>appTitle}"
```

e:

```xml
text="{i18n>welcomeTitle}"
```

Isso permite evoluir a aplicação para múltiplos idiomas sem manter textos diretamente espalhados pelas XML Views.

---

### 🎨 Fiori Horizon

A aplicação utiliza o tema:

```text
sap_horizon
```

A interface prioriza controles nativos SAPUI5 e utiliza o sistema visual do Fiori para manter consistência com aplicações corporativas SAP.

---

## 🏗️ Arquitetura

O projeto utiliza uma arquitetura baseada em **Model-View-Controller (MVC)**.

```text
                    Learning Portal
                           │
                           ▼
                    Component.js
                           │
                           ▼
                    manifest.json
                           │
             ┌─────────────┴─────────────┐
             │                           │
             ▼                           ▼
           View                      Controller
             │                           │
             │                           │
             ▼                           ▼
        Master.view.xml / Detail   Master / Detail.controller
             │
             ▼
           Model
             │
             ▼
       trilhas.json
```

### Model

Responsável pelos dados da aplicação.

```text
webapp/model/trilhas.json
```

### View

Responsável pela apresentação da interface.

```text
webapp/view/App.view.xml
```

### Controller

Responsável pela lógica e interação da tela.

```text
webapp/controller/App.controller.js
```

### Component

Responsável pela inicialização da aplicação.

```text
webapp/Component.js
```

### Manifest

Centraliza configurações da aplicação, dependências, modelos, internacionalização e demais configurações do componente.

```text
webapp/manifest.json
```

---

## 📁 Estrutura do Projeto

```text
learning-portal-fiori-sap/
│
├── .github/workflows/    (ci.yml e deploy.yml)
├── docs/                 (MVP, plano, deploy)
├── scripts/enxugar-dist.cjs (tira do dist/ o que o site não usa)
├── test/run-qunit.cjs    (executor dos testes: QUnit, OPA5 e Chromium)
├── test/run-dist.cjs     (checagens no dist/ ou no site publicado)
├── eslint.config.mjs
│
├── webapp/
│   │
│   ├── controller/
│   │   ├── App.controller.js
│   │   ├── Master.controller.js
│   │   └── Detail.controller.js
│   │
│   ├── i18n/
│   │   ├── i18n.properties
│   │   └── i18n_en.properties
│   │
│   ├── model/
│   │   ├── favoritos.js
│   │   ├── formatter.js
│   │   ├── progress.js
│   │   ├── resumo.js
│   │   └── trilhas.json
│   │
│   ├── test/unit/          (QUnit)
│   ├── test/integration/   (OPA5)
│   │
│   ├── view/
│   │   ├── App.view.xml
│   │   ├── Master.view.xml
│   │   └── Detail.view.xml
│   │
│   ├── Component.js
│   ├── index.html
│   └── manifest.json
│
├── .gitignore
├── package.json
├── package-lock.json
├── readme.md
└── ui5.yaml
```

---

## 🛠️ Tecnologias Utilizadas

### SAPUI5

Framework utilizado para construção da aplicação.

Principais bibliotecas utilizadas:

```text
sap.m
sap.ui.core
sap.f
```

### SAP Fiori

Conceitos de design e experiência de usuário utilizados como referência para a construção da interface.

### Fiori Horizon

Tema visual utilizado na aplicação.

### JavaScript

Utilizado para implementação da lógica dos Controllers e interações da aplicação.

### XML

Utilizado para construção declarativa das Views SAPUI5.

### JSON

Utilizado como fonte de dados local da aplicação.

### UI5 CLI

Utilizado para execução e desenvolvimento local da aplicação.

---

## 🚀 Como Executar o Projeto

Pré-requisito: Node.js 22.13 ou superior (o `@axe-core/playwright` pede 22.12 e o ESLint 10, 22.13; o CI usa o Node 22). O UI5 CLI vem como dependência do projeto (não precisa instalar global).

```bash
git clone https://github.com/douglasabnovato/learning-portal-fiori-sap.git
cd learning-portal-fiori-sap
npm install
npm start            # abre http://localhost:8080/index.html
```

A biblioteca OpenUI5 1.136 é baixada pelo UI5 CLI (definida em `ui5.yaml`) e servida localmente, sem CDN.

### Rotas

| Hash | Tela |
|---|---|
| `#/` | Resumo da jornada e catálogo com busca, filtro por status, ordenação e contagem |
| `#/trilha/{Id}` | Detalhe da trilha (Id inexistente mostra "Trilha não encontrada.") |

### Testes

```bash
npx playwright install chromium   # só na primeira vez
npm run lint                      # ESLint
npm test                          # QUnit, OPA5 e checagens no Chromium
npm run build && npm run test:dist   # build e checagens no dist/ servido em /learning-portal-fiori-sap/
```

O `npm test` roda os testes QUnit de `model/formatter.js`, `model/progress.js`, `model/resumo.js` e `model/favoritos.js` (49 asserções), o OPA5 do fluxo principal (catálogo, busca e detalhe, 3 asserções) e 33 checagens no Chromium: lista, resumo, ordenação, busca e busca vazia, detalhe, progresso salvo, favoritos, teclado, foco visível, Esc, falha ao carregar, rota inexistente, medição, axe (WCAG 2.1 A e AA) na lista, no detalhe e na trilha inexistente, e celular em 375 px. O CI roda lint, testes, build e `test:dist` nos PRs para a `main` e para `developer/**`. Os testes QUnit e OPA5 também abrem em `http://localhost:8080/test/unit/unitTests.qunit.html` e `http://localhost:8080/test/integration/opaTests.qunit.html`. Portas ocupadas: `TEST_PORT` (padrão 8099) e `DIST_PORT` (padrão 8098).

### Publicar (gratuito)

```bash
npm run build        # gera dist/ autocontido e tira o que o site não usa (56 MB)
```

O CI (`.github/workflows/ci.yml`) testa e gera o `dist/`. O workflow `deploy.yml` (**Publicar**) roda os testes e publica no GitHub Pages a cada push na `main`, quando a variável `PAGES_VIA_ACTIONS` é `true` (ligada desde 16/11/2026); também roda à mão.

### Em produção

- URL: https://douglasabnovato.github.io/learning-portal-fiori-sap/
- Hospedagem: GitHub Pages (gratuito), publicado pelo GitHub Actions
- Passo a passo: [docs/DEPLOY.md](docs/DEPLOY.md)

### Dados

Edite `webapp/model/trilhas.json`. Informe `ModulosCount`, `Concluidos` e `Modulos`, a lista em ordem com o `Titulo` de cada módulo. A lista precisa ter o tamanho do `ModulosCount`, sem nomes repetidos; o `modulos.qunit.js` confere. O percentual, o status e a situação de cada módulo são derivados, não gravados.

---

## 🧩 Componentes SAPUI5 Utilizados

A aplicação atualmente utiliza diferentes componentes nativos do SAPUI5.

### Estrutura

```text
sap.m.Page
sap.m.VBox
sap.m.HBox
sap.m.Title
sap.m.Text
sap.m.Label
```

### Feedback

```text
sap.m.MessageStrip
sap.m.ObjectStatus
```

### Aprendizagem

```text
sap.f.GridContainer
sap.f.Card
sap.f.cards.Header
sap.m.ProgressIndicator
```

### Interação

```text
sap.m.Button
```

A biblioteca `sap.f` foi adicionada ao manifesto porque os Cards e o GridContainer fazem parte dessa biblioteca.

---

## 📈 Evolução da Interface

O projeto passou por uma evolução visual.

### Versão inicial

A interface utilizava uma listagem simples:

```text
┌──────────────────────────────────────────────┐
│ SAPUI5 & Fiori Foundation          Em Andamento │
├──────────────────────────────────────────────┤
│ ABAP Cloud & CDS Views             Não Iniciado │
├──────────────────────────────────────────────┤
│ SAP BTP & Extensões                Concluído    │
└──────────────────────────────────────────────┘
```

### Versão atual

A interface utiliza Cards:

```text
┌──────────────────────┐  ┌──────────────────────┐
│ SAPUI5 & Fiori       │  │ ABAP Cloud & CDS     │
│ Foundation           │  │ Views                │
│                      │  │                      │
│ Em Andamento         │  │ Não Iniciado        │
│                      │  │                      │
│ ███████████░ 75%     │  │ ░░░░░░░░░░░ 0%      │
│                      │  │                      │
│ 6 / 8 módulos        │  │ 0 / 6 módulos        │
│ 45 h                 │  │ 30 h                 │
│                      │  │                      │
│        Ver detalhes →│  │        Ver detalhes →│
└──────────────────────┘  └──────────────────────┘
```

Essa mudança tem como objetivo colocar o **progresso de aprendizagem** no centro da experiência.

---

# 🗺️ Roadmap

O projeto continuará evoluindo em etapas.

## Fase 1 — Fundação UX/UI

- [x] Estrutura inicial SAPUI5
- [x] Arquitetura MVC
- [x] Manifest configurado
- [x] JSONModel local
- [x] Internacionalização
- [x] Tema Fiori Horizon
- [x] Status semântico
- [x] ProgressIndicator
- [x] Cards de aprendizagem
- [x] Grid responsivo
- [ ] Refinamento de espaçamentos
- [ ] Refinamento de tipografia
- [ ] Refinamento dos estados visuais

---

## Fase 2 — Experiência de Aprendizagem

### Pesquisa

- [x] Adicionar `SearchField`
- [x] Implementar busca por título
- [x] Implementar filtros utilizando `Filter`
- [x] Criar estado visual para nenhum resultado

### Filtros

- [x] Criar filtro por status
- [ ] Exibir quantidade de trilhas por status
- [x] Adicionar filtro de favoritos

### Ordenação

- [x] Ordenar por progresso
- [x] Ordenar por título
- [x] Ordenar por carga horária

### Favoritos

- [x] Adicionar ação de favorito
- [x] Persistir favoritos em `localStorage`
- [x] Criar visualização de favoritos

---

## Fase 3 — Dashboard

Transformar a página inicial em um verdadeiro dashboard de aprendizagem.

Indicadores planejados:

```text
┌──────────────────┐
│ Trilhas          │
│       5          │
└──────────────────┘

┌──────────────────┐
│ Em andamento     │
│       2          │
└──────────────────┘

┌──────────────────┐
│ Concluídas       │
│       1          │
└──────────────────┘

┌──────────────────┐
│ Progresso geral  │
│      57%         │
└──────────────────┘
```

Feito em 03/11/2026: os quatro indicadores acima, horas estudadas e "Continuar" (próxima trilha recomendada).

Também estão previstos:

- progresso geral;
- horas estudadas;
- módulos concluídos;
- próxima trilha recomendada;
- trilha em destaque;
- resumo da jornada.

---

## Fase 4 — Navegação

Implementar navegação real entre as telas utilizando o Router do SAPUI5.

### Página inicial

```text
/
```

### Detalhes da trilha

```text
/trilha/{id}
```

Objetivos:

- [x] Configurar `routing` no `manifest.json`
- [x] Configurar targets
- [x] Criar rota para detalhes
- [x] Implementar `Detail.view.xml`
- [x] Implementar `Detail.controller.js`
- [x] Passar o ID da trilha pela rota
- [x] Substituir o fluxo de diálogo por navegação

---

## Fase 5 — Persistência e Dados

Evoluir progressivamente do modelo JSON local para uma arquitetura baseada em serviço.

Possibilidades futuras:

```text
JSONModel
    ↓
Mock / API
    ↓
OData V4
    ↓
SAP CAP
    ↓
SAP BTP
```

Essa etapa será implementada somente após a consolidação da experiência de usuário e da arquitetura atual.

---

## Fase 6 — Qualidade

Adicionar práticas de qualidade e engenharia de software.

### Testes

- [x] QUnit
- [ ] Testes de Controller
- [ ] Testes de Data Binding
- [x] Testes de filtros
- [x] OPA5
- [x] Testes de navegação

### Qualidade de código

- [x] ESLint
- [ ] Prettier
- [ ] Padronização de nomenclatura
- [ ] Revisão de arquitetura

### Acessibilidade

- [x] Revisar navegação por teclado (Tab, Enter, Esc e foco visível no teste do navegador)
- [x] Revisar labels
- [ ] Revisar estados semânticos
- [x] Validar acessibilidade dos componentes

---

## Fase 7 — CI/CD

Automatizar o processo de desenvolvimento.

```text
Git Push
   │
   ▼
GitHub Actions
   │
   ├── Lint
   │
   ├── Tests
   │
   ├── Build
   │
   └── Deploy
```

Objetivos:

- [x] Criar pipeline GitHub Actions
- [x] Executar lint automaticamente
- [x] Executar testes automaticamente
- [x] Executar `ui5 build`
- [x] Rodar o CI nos PRs para a branch de sprint
- [ ] Gerar artefato de produção
- [x] Automatizar deploy

---

# 📚 Conceitos SAPUI5 Estudados

Este projeto funciona também como laboratório de estudo dos seguintes conceitos:

- SAPUI5
- SAP Fiori
- Fiori Horizon
- MVC
- XML Views
- Controllers
- Component.js
- manifest.json
- Data Binding
- JSONModel
- ResourceModel
- i18n
- UI5 CLI
- `sap.m`
- `sap.f`
- Cards
- GridContainer
- ProgressIndicator
- ObjectStatus
- Responsive Design
- Routing
- OData
- Testes QUnit
- OPA5
- CI/CD

---

# 🎓 Objetivo Profissional

O projeto foi desenvolvido com foco em demonstrar conhecimentos práticos necessários para atuar no ecossistema SAPUI5/Fiori.

A intenção não é apenas criar uma interface visual, mas demonstrar a evolução de uma aplicação desde:

```text
Interface simples
       ↓
Arquitetura MVC
       ↓
Data Binding
       ↓
UX/UI Fiori
       ↓
Cards e Dashboard
       ↓
Routing
       ↓
API/OData
       ↓
Testes
       ↓
CI/CD
       ↓
SAP BTP
```

---

# 📌 Status do Projeto

**Em desenvolvimento ativo.**

O projeto encontra-se atualmente na etapa de evolução da experiência de usuário, com foco em:

- UX/UI;
- Cards;
- indicadores de progresso;
- responsividade;
- arquitetura SAPUI5;
- internacionalização.

---

# 👨‍💻 Autor

**Douglas A. B. Novato**

Projeto desenvolvido para estudo, portfólio e aprofundamento prático no desenvolvimento de aplicações com SAPUI5 e SAP Fiori.

---

## 📄 Licença

Este projeto é distribuído sob a licença ISC para fins educacionais e de portfólio profissional.
