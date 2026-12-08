/* Testes QUnit dos módulos das trilhas (#20): marcação em ordem e conferência do trilhas.json real */
sap.ui.define(["com/douglas/learningportal/model/modulos"], function (modulos) {
    "use strict";

    var aLista = [{ Titulo: "A" }, { Titulo: "B" }, { Titulo: "C" }];
    var situacoes = function (aModulos) { return aModulos.map(function (m) { return m.Situacao; }); };

    QUnit.module("modulos");

    QUnit.test("marca os concluídos em ordem e o próximo da lista", function (assert) {
        assert.deepEqual(situacoes(modulos.marcar(aLista, 0)), ["proximo", "pendente", "pendente"]);
        assert.deepEqual(situacoes(modulos.marcar(aLista, 1)), ["concluido", "proximo", "pendente"]);
        assert.deepEqual(situacoes(modulos.marcar(aLista, 3)), ["concluido", "concluido", "concluido"]);
        assert.deepEqual(modulos.marcar(aLista, 1).map(function (m) { return m.Numero; }), [1, 2, 3]);
        assert.strictEqual(aLista[0].Situacao, undefined, "não altera a lista original");
    });

    QUnit.test("aplicar segue o progresso de cada trilha", function (assert) {
        var aTrilhas = modulos.aplicar([{ Id: "1", Concluidos: 2, Modulos: aLista }]);
        assert.deepEqual(situacoes(aTrilhas[0].Modulos), ["concluido", "concluido", "proximo"]);
    });

    QUnit.test("anúncio de concluir e desfazer diz o módulo e o próximo", function (assert) {
        var fnTexto = function (sChave, aArgs) { return sChave + (aArgs ? "(" + aArgs.join("|") + ")" : ""); };
        assert.strictEqual(modulos.anuncio(aLista, 0, 1, 1, fnTexto), "moduleAnnounceDone(1|A) moduleAnnounceNext(B)");
        assert.strictEqual(modulos.anuncio(aLista, 2, 3, 1, fnTexto), "moduleAnnounceDone(3|C) moduleAnnounceAll");
        assert.strictEqual(modulos.anuncio(aLista, 2, 1, -1, fnTexto), "moduleAnnounceUndo(2|B)");
        assert.strictEqual(modulos.anuncio(aLista, 3, 3, 1, fnTexto), "moduleAnnounceAll");
        assert.strictEqual(modulos.anuncio(aLista, 0, 0, -1, fnTexto), "moduleAnnounceNone");
    });

    QUnit.test("aponta módulo repetido (também sem acento), contagem divergente, lista ausente e concluídos fora da lista", function (assert) {
        var aErros = modulos.problemas([
            { Id: "1", ModulosCount: 2, Concluidos: 0, Modulos: [{ Titulo: "Rotas" }, { Titulo: " rotas " }] },
            { Id: "2", ModulosCount: 3, Concluidos: 0, Modulos: [{ Titulo: "X" }, { Titulo: "Y" }] },
            { Id: "3", ModulosCount: 1, Concluidos: 0 },
            { Id: "4", ModulosCount: 1, Concluidos: 2, Modulos: [{ Titulo: "Z" }] },
            { Id: "5", ModulosCount: 1, Concluidos: 0, Modulos: [{ Titulo: "" }] },
            { Id: "6", ModulosCount: 2, Concluidos: 0, Modulos: [{ Titulo: "Módulo" }, { Titulo: "modulo" }] }
        ]);
        assert.deepEqual(aErros, [
            "trilha 1: módulo repetido \" rotas \"",
            "trilha 2: ModulosCount 3, lista com 2",
            "trilha 3: sem lista de módulos",
            "trilha 4: 2 concluídos de 1 módulos",
            "trilha 5: módulo sem título",
            "trilha 6: módulo repetido \"modulo\""
        ]);
    });

    QUnit.test("o trilhas.json não tem módulo repetido nem contagem divergente", function (assert) {
        var done = assert.async();
        fetch(sap.ui.require.toUrl("com/douglas/learningportal/model/trilhas.json"))
            .then(function (r) { return r.json(); })
            .then(function (oDados) {
                assert.strictEqual(oDados.Trilhas.length, 11, "as 11 trilhas");
                assert.deepEqual(modulos.problemas(oDados.Trilhas), [], "nenhum problema nos módulos");
            })
            .catch(function (e) { assert.ok(false, "não leu o trilhas.json: " + e); })
            .then(done);
    });
});
/* Fim de modulos.qunit.js */
