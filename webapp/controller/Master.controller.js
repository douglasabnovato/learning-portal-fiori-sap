/* Lista de trilhas: resumo da jornada, busca, filtro por status, ordenação e navegação para o detalhe */
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageToast",
    "../model/formatter",
    "../model/resumo",
    "../model/favoritos",
    "../model/abertura",
    "sap/ui/core/IconPool"
], function (Controller, UIComponent, JSONModel, Filter, FilterOperator, Sorter, MessageToast, formatter, resumo, favoritos, abertura, IconPool) {
    "use strict";

    return Controller.extend("com.douglas.learningportal.controller.Master", {

        formatter: formatter,

        /* Modelo da visão com a contagem e o resumo; o resumo é refeito ao voltar do detalhe */
        onInit: function () {
            this.getView().setModel(new JSONModel({ count: "", total: -1, soFavoritas: false, temFavoritas: false, resumo: resumo.resumo([]) }), "view");
            var oModel = this.getOwnerComponent().getModel();
            oModel.dataLoaded().then(this._refresh.bind(this), this._refresh.bind(this));
            UIComponent.getRouterFor(this).getRoute("master").attachPatternMatched(this._refresh, this);
            this.getView().addEventDelegate({ onBeforeShow: this._onBeforeShow, onAfterShow: this._onAfterShow }, this);
            UIComponent.getRouterFor(this).attachBeforeRouteMatched(this._soltarTitulo, this);
        },

        /* Na volta, a lista reaparece antes de os cards se acomodarem, mais curta que o ponto guardado, e o navegador prendia
           a rolagem no máximo do momento (a 1280 px, 456; a 375 px, 1157): a pessoa via a lista em outro ponto por ~330 ms,
           até o AfterShow (R19 UX/UI #57). Com a altura de antes no conteúdo, a rolagem cabe e fica certa já no 1º quadro */
        _onBeforeShow: function (oEvent) {
            var oCont = this.byId("mainPage").getDomRef("cont");
            if (!oEvent.firstTime && this._iAltura && oCont && oCont.firstElementChild) {
                oCont.firstElementChild.style.minHeight = this._iAltura + "px";
            }
        },

        /* Primeira abertura da lista (#50): o NavContainer põe o foco no primeiro elemento focável (o link "Continuar")
           e rola a página até ele; no celular, o título saía da tela. Com os dados chegando depois, o foco ia para a busca,
           que no celular abre o teclado. Na primeira vez, a página volta ao topo e o foco vai para o título (h1 com
           tabindex -1, sem rolar): o leitor de tela anuncia o título e o 1º Tab vai ao "Continuar" (R19 UX/UI; com blur(),
           o Chrome guardava o "Continuar" como ponto de partida e o 1º Tab pulava para a busca).
           Na volta do detalhe (firstTime falso), a lista volta à rolagem guardada na saída: sozinha, ela voltava
           a outro ponto (a 1280 px, de 600 ou 1162 para 456; a 375 px, de 1162 para 2213), e quem voltava perdia o card (#55) */
        _onAfterShow: function (oEvent) {
            if (!oEvent.firstTime) {
                if (this._iRolagem !== undefined) {
                    this.byId("mainPage").scrollTo(this._iRolagem, 0);
                }
                var oConteudo = this.byId("mainPage").getDomRef("cont");
                if (oConteudo && oConteudo.firstElementChild) {
                    oConteudo.firstElementChild.style.minHeight = "";
                }
                return;
            }
            this.byId("mainPage").scrollTo(0, 0);
            var oTitulo = this._titulo();
            if (oTitulo) {
                oTitulo.setAttribute("tabindex", "-1");
                oTitulo.focus({ preventScroll: true });
            }
        },

        /* Ao sair da lista com o foco ainda no título, ele sai antes de o NavContainer guardar o foco da página:
           na volta, o NavContainer daria focus() no título sem preventScroll e levaria a lista ao topo (R19 QA, X3) */
        _soltarTitulo: function () {
            /* Guarda a rolagem enquanto a lista está à vista (na volta, ela está escondida e a leitura daria 0) (#55) */
            var oCont = this.byId("mainPage").getDomRef("cont");
            if (oCont && oCont.offsetParent !== null) {
                this._iRolagem = oCont.scrollTop;
                this._iAltura = oCont.scrollHeight;
            }
            var oTitulo = this._titulo();
            if (oTitulo && document.activeElement === oTitulo) {
                oTitulo.blur();
            }
        },

        /* Título, subtítulo e boas-vindas da lista são os nós da faixa do index.html, trazidos para a página (#39): o UI5 não
           pinta uma cópia deles, e o elemento do LCP segue o da faixa. Depois, o resto da faixa (a barra) sai */
        onAfterRendering: function () {
            var oLugar = this.byId("abertura").getDomRef();
            if (oLugar) {
                var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oInfo = IconPool.getIconInfo("message-information");
                abertura.adotar(oLugar, {
                    titulo: oBundle.getText("welcomeTitle"),
                    subtitulo: oBundle.getText("welcomeSubtitle"),
                    mensagem: oBundle.getText("welcomeMessage")
                }, this.createId("welcomeTitle"), oInfo && { conteudo: oInfo.content, fonte: oInfo.fontFamily });
            }
            abertura.tirar();
        },

        /* O h1 da lista (o da faixa, com o id welcomeTitle): o foco da primeira abertura vai para ele (#50) */
        _titulo: function () {
            return document.getElementById(this.createId("welcomeTitle"));
        },

        /* Recalcula contagem e resumo a partir das trilhas atuais */
        _refresh: function () {
            var aTrilhas = this.getOwnerComponent().getModel().getProperty("/Trilhas") || [];
            this.getView().getModel("view").setProperty("/resumo", resumo.resumo(aTrilhas));
            /* A contagem segue a lista: a binding avisa a cada filtro e a cada troca no modelo, como ao tirar um favorito */
            var oBinding = this.byId("trilhasGrid").getBinding("items");
            if (oBinding && !this._bContando) {
                oBinding.attachChange(this._updateCount, this);
                this._bContando = true;
            }
            this._updateCount();
        },

        /* Ordena o catálogo pela chave escolhida */
        onSort: function () {
            var fnCompare = resumo.comparador(this.byId("sortSelect").getSelectedKey());
            /* Sorter com caminho vazio recebe a trilha inteira, como o filtro de status */
            this.byId("trilhasGrid").getBinding("items").sort(fnCompare ? new Sorter({ path: "", comparator: fnCompare }) : []);
        },

        /* Abre a trilha sugerida em "Continuar" */
        onContinue: function () {
            var oContinuar = this.getView().getModel("view").getProperty("/resumo/continuar");
            if (oContinuar) {
                UIComponent.getRouterFor(this).navTo("detail", { trilhaId: oContinuar.Id });
            }
        },

        /* Aplica busca e filtro de status juntos */
        onFilter: function () {
            var sQuery = (this.byId("searchField").getValue() || "").trim();
            var sStatus = this.byId("statusFilter").getSelectedKey();
            var aFilters = [];
            if (sQuery) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("Titulo", FilterOperator.Contains, sQuery),
                        new Filter("Descricao", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }
            if (sStatus && sStatus !== "all") {
                aFilters.push(new Filter({
                    path: "",
                    test: function (oTrilha) {
                        return formatter.status(oTrilha.Concluidos, oTrilha.ModulosCount) === sStatus;
                    }
                }));
            }
            var bSoFavoritas = this.byId("favoriteOnly").getSelected();
            if (bSoFavoritas) {
                aFilters.push(new Filter("Favorita", FilterOperator.EQ, true));
            }
            this.getView().getModel("view").setProperty("/soFavoritas", bSoFavoritas);
            this.byId("trilhasGrid").getBinding("items").filter(aFilters.length ? new Filter({ filters: aFilters, and: true }) : []);
            this._updateCount();
        },

        /* Favorito (#18): o binding já trocou o campo Favorita; aqui grava os Ids e avisa a mudança */
        onFavoritePress: function (oEvent) {
            var aTrilhas = this.getOwnerComponent().getModel().getProperty("/Trilhas") || [];
            var bSalvou = favoritos.save(favoritos.ids(aTrilhas));
            var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            /* Armazenamento bloqueado: a marca vale só até recarregar, e o aviso diz isso */
            var sTexto = !bSalvou ? "favoriteNotSaved" : (oEvent.getParameter("pressed") ? "favoriteAdded" : "favoriteRemoved");
            MessageToast.show(oBundle.getText(sTexto));
        },

        /* Atualiza o texto "N trilhas" e o número que liga o estado vazio
           (antes o estado vazio comparava o texto "0 trilhas" com 0 e nunca aparecia) */
        _updateCount: function () {
            /* A rota da lista chega antes das trilhas: sem elas, a contagem fica como está (-1) e o estado vazio
               não pisca nem baixa a ilustração na abertura (#39). Depois do carregamento, o dataLoaded chama de novo */
            if (!this.getOwnerComponent().getModel().getProperty("/Trilhas")) {
                return;
            }
            var oBinding = this.byId("trilhasGrid").getBinding("items");
            var iCount = oBinding ? oBinding.getLength() : 0;
            var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            var oViewModel = this.getView().getModel("view");
            oViewModel.setProperty("/total", iCount);
            /* O aviso "nenhuma favorita" só vale quando não há nenhuma marcada; com busca, vale o aviso comum */
            oViewModel.setProperty("/temFavoritas", favoritos.ids(this.getOwnerComponent().getModel().getProperty("/Trilhas") || []).length > 0);
            oViewModel.setProperty("/count", oBundle.getText(iCount === 1 ? "trackCountOne" : "trackCount", [iCount]));
        },

        /* Abre a página de detalhe da trilha escolhida (antes abria um diálogo e a rota de detalhe nunca era usada) */
        onTrilhaPress: function (oEvent) {
            var oTrilha = oEvent.getSource().getBindingContext().getObject();
            UIComponent.getRouterFor(this).navTo("detail", { trilhaId: oTrilha.Id });
        }
    });
});
/* Fim de Master.controller.js */
