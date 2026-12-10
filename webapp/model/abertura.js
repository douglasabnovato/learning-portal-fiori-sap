/* Faixa de abertura do index.html (#39): título e boas-vindas em HTML, pintados antes do UI5 baixar.
   A lista e o detalhe chamam tirar() ao serem pintados, e a faixa sai antes de o navegador mostrar a página do UI5 */
sap.ui.define([], function () {
    "use strict";

    return {
        /* Tira a faixa, se ela ainda está na página; devolve true quando tirou */
        tirar: function (oDocument) {
            var oFaixa = (oDocument || document).getElementById("lpAbertura");
            if (!oFaixa) {
                return false;
            }
            oFaixa.remove();
            return true;
        }
    };
});
/* Fim de abertura.js */
