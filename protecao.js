(function () {

    // =====================================
    // VERIFICAR SESSÃO DO USUÁRIO
    // =====================================

    function verificarAcesso() {

        const sessao = sessionStorage.getItem(
            "sessao-financeiro"
        );

        let usuario = null;

        try {

            usuario = JSON.parse(
                localStorage.getItem("usuario-financeiro") || "null"
            );

        } catch (erro) {

            usuario = null;

        }

        // VERIFICAR SE EXISTE USUÁRIO E SESSÃO

        if (
            sessao !== "ativa" ||
            !usuario ||
            !usuario.email ||
            !usuario.nome
        ) {

            // ENCERRAR SESSÃO INVÁLIDA

            sessionStorage.removeItem("sessao-financeiro");

            localStorage.removeItem("usuario-financeiro");

            // REDIRECIONAR PARA LOGIN

            window.location.replace("login.html");

            return false;

        }

        return true;

    }

    // =====================================
    // EXECUTAR PROTEÇÃO
    // =====================================

    if (!verificarAcesso()) {

        return;

    }

    // =====================================
    // IMPEDIR ACESSO APÓS SAIR
    // =====================================

    window.addEventListener("pageshow", function () {

        verificarAcesso();

    });

})();
