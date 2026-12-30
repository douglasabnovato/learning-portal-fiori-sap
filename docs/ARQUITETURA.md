# Arquitetura — Learning Portal Fiori SAP

## C4 — Contexto e contêiner

```mermaid
flowchart LR
  U([Pessoa estudante]) --> SPA[SPA OpenUI5 - GitHub Pages ou Netlify]
  SPA --> JSON[(model/trilhas.json - JSONModel)]
  SPA --> I18N[(i18n pt-BR / en)]
```

## C4 — Componentes

```mermaid
flowchart TB
  C[Component.js - IAsyncContentCreation] --> R[Router - manifest.json]
  R -->|"#/"| M[Master.view + Master.controller - busca, filtro, contagem]
  R -->|"#/trilha/{trilhaId}"| D[Detail.view + Detail.controller - busca por Id, não encontrado]
  M --> F[model/formatter.js - progresso, status, estado]
  D --> F
  App[App.view - Shell + App] --> M
```

## ADRs

| # | Decisão | Motivo | Alternativa |
|---|---|---|---|
| ADR-01 | Manter OpenUI5 (decisão sua) | Projeto é laboratório de SAPUI5/Fiori | Migrar para React |
| ADR-02 | Progresso e status derivados, nunca gravados | Fonte única: `Concluidos` e `ModulosCount` | Manter campos no JSON |
| ADR-03 | Router do UI5 com hash | Funciona em hospedagem estática sem reescrita | Diálogo (original) |
| ADR-04 | UI5 local via `ui5.yaml` (framework OpenUI5 1.136) | Sem dependência de CDN; build self-contained | Bootstrap do CDN |
| ADR-05 | Smoke com Playwright em vez de OPA5 | Roda headless no CI sem Karma | OPA5 + Karma (próximo ciclo) |
| [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento.md) | Aceitar os alertas de desenvolvimento do Dependabot (`sigstore`, `@sigstore/core`, `minimatch`) | Vêm do `@ui5/cli` e não entram no `dist/`. À espera do aceite do responsável: a regra de 16/11/2026 é geral | `overrides` com versões maiores na ferramenta de build |
