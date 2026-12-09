/* Detalhe da trilha: localiza pelo Id (antes usava a posição no array) e trata Id inexistente */
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/core/routing/History",
    "sap/ui/core/InvisibleMessage",
    "sap/ui/core/library",
    "../model/formatter",
    "../model/progress",
    "../model/modulos",
    "../model/abertura"
], function (Controller, UIComponent, History, InvisibleMessage, coreLibrary, formatter, progress, modulos, abertura) {
    "use strict";

    return Controller.extend("com.douglas.learningportal.controller.Detail", {

        formatter: formatter,

        /* Escuta a rota de detalhe */
        onInit: function () {
            UIComponent.getRouterFor(this).getRoute("detail").attachPatternMatched(this._onObjectMatched, this);
            /* Qualquer troca de rota cancela o anúncio do carregamento: saindo antes dos 300 ms, ele saía já na lista (R19 UX/UI #65) */
            UIComponent.getRouterFor(this).attachBeforeRouteMatched(function () {
                clearTimeout(this._iAnuncioCarregando);
            }, this);
        },

        /* Entrada direta no detalhe: a faixa de abertura do index.html sai quando esta página é pintada (#39) */
        onAfterRendering: function () {
            abertura.tirar();
        },

        /* Vincula a visão à trilha com o Id da URL, depois que os dados carregam */
        _onObjectMatched: function (oEvent) {
            var sId = oEvent.getParameter("arguments").trilhaId;
            var oModel = this.getOwnerComponent().getModel();
            /* Anuncia o carregamento só se ele ainda estiver na tela depois de 300 ms, o mesmo tempo da entrada visual: vindo da lista,
               os dados já estão prontos e nada é anunciado (R19 QA #64) */
            var oCarregando = this.byId("carregando");
            clearTimeout(this._iAnuncioCarregando);
            this._iAnuncioCarregando = setTimeout(function () {
                if (oCarregando.getVisible()) {
                    var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                    InvisibleMessage.getInstance().announce(oBundle.getText("loadingTrack"), coreLibrary.InvisibleMessageMode.Polite);
                }
            }.bind(this), 300);
            oModel.dataLoaded().then(function () {
                clearTimeout(this._iAnuncioCarregando);
                var aTrilhas = oModel.getProperty("/Trilhas");
                /* Sem trilhas, a falha foi do carregamento, e não do Id (#60) */
                var bFalhou = !Array.isArray(aTrilhas);
                var iIndex = bFalhou ? -1 : aTrilhas.findIndex(function (t) { return String(t.Id) === String(sId); });
                var bFound = iIndex >= 0;
                this.byId("carregando").setVisible(false);
                this.byId("loadFailed").setVisible(bFalhou);
                if (bFalhou) {
                    /* O leitor de tela ouve a falha sem precisar achar a mensagem na página (R19 QA #62) */
                    var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                    InvisibleMessage.getInstance().announce(oBundle.getText("trackLoadError") + " " + oBundle.getText("trackLoadErrorHint"), coreLibrary.InvisibleMessageMode.Polite);
                }
                this.byId("notFound").setVisible(!bFalhou && !bFound);
                this.byId("detailContent").setVisible(bFound);
                if (bFound) {
                    this.getView().bindElement({ path: "/Trilhas/" + iIndex });
                    /* Evento do fluxo principal, sem dado pessoal; o GoatCounter só existe no site publicado */
                    if (window.goatcounter && window.goatcounter.count) {
                        window.goatcounter.count({ path: "abrir-trilha", title: "abrir-trilha", event: true });
                    }
                } else {
                    this.getView().unbindElement();
                }
            }.bind(this));
        },

        /* Tenta de novo depois de uma falha de carregamento: recarrega a página no mesmo link (#60) */
        onRetryLoad: function () {
            window.location.reload();
        },

        /* Marca mais um módulo como concluído */
        onCompleteModule: function () {
            this._changeProgress(1);
        },

        /* Desfaz o último módulo marcado */
        onUndoModule: function () {
            this._changeProgress(-1);
        },

        /* Atualiza o modelo, remarca a lista de módulos e guarda o novo valor no navegador */
        _changeProgress: function (iDelta) {
            var oContext = this.getView().getBindingContext();
            var oTrilha = oContext.getObject();
            var iConcluidos = progress.clamp(oTrilha.Concluidos + iDelta, oTrilha.ModulosCount);
            var iAntes = oTrilha.Concluidos;
            oContext.getModel().setProperty("Concluidos", iConcluidos, oContext);
            oContext.getModel().setProperty("Modulos", modulos.marcar(oTrilha.Modulos, iConcluidos), oContext);
            progress.save(oTrilha.Id, iConcluidos);
            /* O leitor de tela ouve o que mudou na lista, sem tirar o foco do botão (WCAG 4.1.3) */
            var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            InvisibleMessage.getInstance().announce(modulos.anuncio(oTrilha.Modulos, iAntes, iConcluidos, iDelta, oBundle.getText.bind(oBundle)), coreLibrary.InvisibleMessageMode.Polite);
        },

        /* Volta para a página anterior ou para a lista */
        onNavBack: function () {
            if (History.getInstance().getPreviousHash() !== undefined) {
                window.history.go(-1);
            } else {
                UIComponent.getRouterFor(this).navTo("master", {}, true);
            }
        }
    });
});
/* Fim de Detail.controller.js */
