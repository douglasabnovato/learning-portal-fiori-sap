/* Módulos de cada trilha (#20): situação de cada um a partir dos concluídos, em ordem, e conferência dos dados */
sap.ui.define([], function () {
    "use strict";

    /* Marca os módulos em ordem: os primeiros "Concluidos" ficam concluídos, o seguinte é o próximo, o resto fica a fazer */
    function marcar(aModulos, iConcluidos) {
        return (aModulos || []).map(function (oModulo, i) {
            var sSituacao = "pendente";
            if (i < iConcluidos) {
                sSituacao = "concluido";
            } else if (i === iConcluidos) {
                sSituacao = "proximo";
            }
            return Object.assign({}, oModulo, { Numero: i + 1, Situacao: sSituacao });
        });
    }

    /* Devolve as trilhas com os módulos marcados pelo progresso de cada uma */
    function aplicar(aTrilhas) {
        return aTrilhas.map(function (oTrilha) {
            return Object.assign({}, oTrilha, { Modulos: marcar(oTrilha.Modulos, oTrilha.Concluidos) });
        });
    }

    /* Texto para o leitor de tela depois de concluir ou desfazer; fnTexto é o getText do i18n */
    function anuncio(aModulos, iAntes, iDepois, iDelta, fnTexto) {
        if (iDepois > iAntes) {
            var sFeito = fnTexto("moduleAnnounceDone", [iDepois, aModulos[iDepois - 1].Titulo]);
            return sFeito + " " + (iDepois < aModulos.length ? fnTexto("moduleAnnounceNext", [aModulos[iDepois].Titulo]) : fnTexto("moduleAnnounceAll"));
        }
        if (iDepois < iAntes) {
            return fnTexto("moduleAnnounceUndo", [iAntes, aModulos[iAntes - 1].Titulo]);
        }
        return fnTexto(iDelta > 0 ? "moduleAnnounceAll" : "moduleAnnounceNone");
    }

    /* Lista os problemas dos dados: trilha sem módulos, módulo sem título ou repetido, contagem divergente, concluídos fora da lista */
    function problemas(aTrilhas) {
        var aErros = [];
        aTrilhas.forEach(function (oTrilha) {
            var aModulos = oTrilha.Modulos;
            if (!Array.isArray(aModulos) || aModulos.length === 0) {
                aErros.push("trilha " + oTrilha.Id + ": sem lista de módulos");
                return;
            }
            if (aModulos.length !== oTrilha.ModulosCount) {
                aErros.push("trilha " + oTrilha.Id + ": ModulosCount " + oTrilha.ModulosCount + ", lista com " + aModulos.length);
            }
            if (!(oTrilha.Concluidos >= 0 && oTrilha.Concluidos <= aModulos.length)) {
                aErros.push("trilha " + oTrilha.Id + ": " + oTrilha.Concluidos + " concluídos de " + aModulos.length + " módulos");
            }
            var oVistos = {};
            aModulos.forEach(function (oModulo) {
                /* A chave ignora espaços, maiúsculas e acentos: "Módulo" e "modulo" contam como repetidos */
                var sChave = String(oModulo.Titulo || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                if (!sChave) {
                    aErros.push("trilha " + oTrilha.Id + ": módulo sem título");
                } else if (oVistos[sChave]) {
                    aErros.push("trilha " + oTrilha.Id + ": módulo repetido \"" + oModulo.Titulo + "\"");
                }
                oVistos[sChave] = true;
            });
        });
        return aErros;
    }

    return { marcar: marcar, aplicar: aplicar, anuncio: anuncio, problemas: problemas };
});
/* Fim de modulos.js */
