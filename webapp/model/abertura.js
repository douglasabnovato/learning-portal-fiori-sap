/* Faixa de abertura do index.html (#39): título e boas-vindas em HTML, pintados antes do UI5 baixar.
   A lista traz para a página dela os próprios nós do título, do subtítulo e das boas-vindas (adotar): o UI5 não pinta uma
   cópia, e o elemento do LCP continua o da faixa (uma cópia do UI5, 1 px mais larga, virava o LCP depois do sap-ui-custom.js).
   A barra da faixa sai quando a lista ou o detalhe é pintado (tirar) */
sap.ui.define([], function () {
    "use strict";

    /* Troca o texto só quando ele muda (outro idioma): o mesmo texto não é tocado, e o nó segue o já pintado */
    function texto(oEl, sTexto) {
        if (oEl && sTexto && oEl.textContent !== sTexto) {
            oEl.textContent = sTexto;
        }
    }

    return {
        /* Tira a faixa, se ela ainda está na página; devolve true quando tirou */
        tirar: function (oDocument) {
            var oFaixa = (oDocument || document).getElementById("lpAbertura");
            if (!oFaixa) {
                return false;
            }
            oFaixa.remove();
            return true;
        },

        /* Põe em oLugar o título, o subtítulo e as boas-vindas. Usa os nós da faixa quando ela ainda tem o texto
           (abertura pela lista); se não tem (entrada pelo link de uma trilha, que tira o texto), cria os mesmos elementos.
           mTextos: { titulo, subtitulo, mensagem } do i18n; sIdTitulo: id do h1 (o foco da #50 vai para ele);
           oIcone: { conteudo, fonte } do ícone de informação, no lugar do ícone do MessageStrip.
           Devolve o h1. Chamar de novo não muda nada: os nós já estão no lugar */
        adotar: function (oLugar, mTextos, sIdTitulo, oIcone, oDocument) {
            var oDoc = oDocument || document;
            var oTexto = oLugar.querySelector(".lpAbertura__texto");
            if (!oTexto) {
                oTexto = oDoc.querySelector("#lpAbertura .lpAbertura__texto");
                if (!oTexto) {
                    oTexto = oDoc.createElement("div");
                    oTexto.className = "lpAbertura__texto";
                    oTexto.appendChild(oDoc.createElement("h1"));
                    oTexto.appendChild(oDoc.createElement("p"));
                    var oAviso = oDoc.createElement("p");
                    oAviso.className = "lpAbertura__aviso";
                    oAviso.setAttribute("role", "note");
                    var oAvisoTexto = oDoc.createElement("span");
                    oAvisoTexto.className = "lpAbertura__avisoTexto";
                    oAviso.appendChild(oAvisoTexto);
                    oTexto.appendChild(oAviso);
                }
                oLugar.appendChild(oTexto);
            }
            var oH1 = oTexto.querySelector("h1");
            var oSub = oTexto.querySelector("h1 + p");
            var oMsg = oTexto.querySelector(".lpAbertura__aviso");
            texto(oH1, mTextos.titulo);
            texto(oSub, mTextos.subtitulo);
            /* O ícone fica num span à parte, para o texto da mensagem seguir o mesmo nó */
            texto(oMsg && oMsg.querySelector(".lpAbertura__avisoTexto"), mTextos.mensagem);
            if (oMsg && oIcone && !oMsg.querySelector(".lpAbertura__icone")) {
                var oSpan = oDoc.createElement("span");
                oSpan.className = "lpAbertura__icone";
                oSpan.setAttribute("aria-hidden", "true");
                oSpan.style.fontFamily = oIcone.fonte;
                oSpan.textContent = oIcone.conteudo;
                oMsg.insertBefore(oSpan, oMsg.firstChild);
            }
            if (oH1 && sIdTitulo) {
                oH1.id = sIdTitulo;
            }
            return oH1;
        }
    };
});
/* Fim de abertura.js */
