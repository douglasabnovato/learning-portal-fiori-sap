/* Componente da aplicação: carrega o manifesto e inicia o roteador (lista e detalhe) */
sap.ui.define([
    "sap/ui/core/UIComponent",
    "./model/progress",
    "./model/favoritos",
    "./model/modulos"
], function (UIComponent, progress, favoritos, modulos) {
    "use strict";

    return UIComponent.extend("com.douglas.learningportal.Component", {

        metadata: {
            manifest: "json",
            interfaces: ["sap.ui.core.IAsyncContentCreation"]
        },

        /* Inicializa o componente e o roteamento */
        init: function () {
            UIComponent.prototype.init.apply(this, arguments);
            var oModel = this.getModel();
            /* Sem trilhas depois do carregamento: a lista mostra um aviso, em vez de só "0 trilhas" */
            var fnLoaded = function () {
                var aTrilhas = oModel.getProperty("/Trilhas");
                if (!aTrilhas) {
                    oModel.setProperty("/LoadError", true);
                    return;
                }
                /* Os módulos são marcados depois do progresso salvo, para a lista do detalhe seguir os concluídos (#20) */
                oModel.setProperty("/Trilhas", modulos.aplicar(favoritos.apply(progress.restore(aTrilhas, progress.load()), favoritos.load())));
            };
            oModel.dataLoaded().then(fnLoaded, fnLoaded);
            this.getRouter().initialize();
        }
    });
});
/* Fim de Component.js */
