# Histórico do README

Trechos que saíram do README em 25/12/2026, sem mudança no texto. O estado atual está no README e no [MVP.md](MVP.md).

## Estado e próximos passos (revisão de 09/12/2026)

No ar: https://douglasabnovato.github.io/learning-portal-fiori-sap/ (GitHub Pages, publicado pelo Actions). O site ainda serve o build de 19/11/2026: a publicação falhou em 25/11 ([#46](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/46)).

Critérios do MVP (N2): 9 de 12 atendidos em 09/12/2026 ([docs/MVP.md](MVP.md)). Finalizado: não. O 7 não atende: o LCP móvel no site é de 8,48 s, e a meta é 2,5 s ([#39](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/39)); a correção do PR #49 está na sprint e espera o merge na `main` e a publicação. No 5, a conta responde desde 25/12; falta conferir visitas no painel do GoatCounter ([#16](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/16), responsável). O 9 voltou a "Parcial" em 09/12/2026: dos 14 alertas do Dependabot abertos, todos de desenvolvimento, 11 novos (`tar`, `minimatch` e `terser`, de 02 a 08/12) não estão na [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento.md); pedem atualização ou o aceite do responsável.

**O que foi feito**
- 08 e 09/12/2026, na sprint `developer/sprint-2026-12-10` (chega ao site depois do merge na `main` e da publicação): lista de módulos no detalhe ([#20](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/20)); faixa de abertura em HTML e pacote menor ([#39](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/39), PR #49); e as correções [#50](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/50), [#51](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/51), [#52](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/52), [#53](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/53), [#55](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/55) e [#60](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/60). As telas do README entraram em 07/12 ([#44](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/44), PR #47).
- 18/11/2026: teste do navegador sem esperas fixas ([#33](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/33)); celular em 375 px, com o título que agora quebra a linha ([#31](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/31)); `dist/` de 145 MB para 56 MB, com teste do build no subcaminho do Pages ([#30](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/30)); ESLint e OPA5 no CI ([#19](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/19)); LCP medido no site ([#15](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/15)).
- 16/11/2026: alertas de desenvolvimento do Dependabot aceitos na [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento.md) ([#35](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/35)).
- Ciclo de 16/11/2026 (PR feature → sprint [#32](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/32)): favoritos nas trilhas ([#18](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/18)); estado vazio da busca, que nunca aparecia, corrigido; axe na lista, no detalhe e na trilha inexistente, foco visível e Esc no teste do navegador; dependências de desenvolvimento atualizadas; [docs/DEPLOY.md](DEPLOY.md) refeito.
- Ciclo de 10/11/2026 ([#28](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/28)): medição de uso sem cookie (GoatCounter), publicação no Pages travada pela variável `PAGES_VIA_ACTIONS`, meta da hipótese.
- Antes: `main` protegida, resumo da jornada, ordenação e CI nos PRs para a `developer` ([#21](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/21)), aviso de falha e teste de teclado ([#11](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/11)), progresso salvo no navegador ([#9](https://github.com/douglasabnovato/learning-portal-fiori-sap/pull/9)).

**O que queremos fazer**
- [#39](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/39) Baixar o LCP móvel do site para até 2,5 s.
- [#27](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/27) Validar com uma pessoa de fora, no site publicado.
- [#46](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/46) Voltar a publicar: o **Publicar** falha no deploy desde 25/11.

**Com o responsável**
- [#16](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/16) Conferir as visitas no painel do GoatCounter (a conta responde desde 25/12).
- [#17](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/17) Confirmar a hipótese e a meta.
- [#3](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/3), [#15](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/15) e [#29](https://github.com/douglasabnovato/learning-portal-fiori-sap/issues/29): já cumpridas em 18/11/2026; falta fechar.

**Onde está a documentação**
- Estado e critérios: [docs/MVP.md](MVP.md).
- Plano do ciclo: [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md), seção "Ciclo de 16/11/2026".
- Publicação: [docs/DEPLOY.md](DEPLOY.md).
- Arquitetura e análises antigas: [docs/ARQUITETURA.md](ARQUITETURA.md), [docs/ANALISE.md](ANALISE.md), [docs/AVALIACAO.md](AVALIACAO.md).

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
