document.addEventListener("DOMContentLoaded", function () {

    const saldoElemento = document.getElementById("saldo");
    const titulo = document.getElementById("saudacao");
    const emailElemento = document.getElementById("email-usuario");
    const botaoSair = document.getElementById("botao-sair");

    // =====================================
    // CARREGAR USUÁRIO CONECTADO
    // =====================================

    function mostrarUsuario() {

        try {

            const sessao = sessionStorage.getItem(
                "sessao-financeiro"
            );

            const usuario = JSON.parse(
                localStorage.getItem("usuario-financeiro") || "null"
            );

            if (sessao !== "ativa" || !usuario || !usuario.nome) {

                window.location.replace("login.html");
                return;

            }

            if (titulo) {

                titulo.textContent =
                    "OLÁ, " + usuario.nome.trim().toUpperCase() + "! 💚";

            }

            if (emailElemento) {

                emailElemento.textContent = usuario.email || "";

            }

        } catch (erro) {

            console.error("Erro ao carregar usuário:", erro);

            window.location.replace("login.html");

        }

    }

    // =====================================
    // FORMATAR VALORES EM REAIS
    // =====================================

    function formatarMoeda(valor) {

        return Math.abs(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    }

    // =====================================
    // ATUALIZAR SALDO FINANCEIRO
    // =====================================

    function atualizarSaldo() {

        if (!saldoElemento) return;

        try {

            const movimentacoes = JSON.parse(
                localStorage.getItem("movimentacoes-financas") || "[]"
            );

            if (!Array.isArray(movimentacoes)) {

                throw new Error("Movimentações inválidas.");

            }

            let entradas = 0;
            let gastos = 0;

            movimentacoes.forEach(function (item) {

                const valor = Number(item.valor);

                if (!Number.isFinite(valor) || valor < 0) return;

                if (item.tipo === "entrada") {

                    entradas += valor;

                } else if (item.tipo === "gasto") {

                    gastos += valor;

                }

            });

            const saldo = Math.round(
                (entradas - gastos) * 100
            ) / 100;

            // MOSTRAR SALDO

            saldoElemento.textContent =
                (saldo < 0 ? "- " : "") + formatarMoeda(saldo);

            // ALTERAR COR CONFORME O SALDO

            if (saldo < 0) {

                saldoElemento.style.color = "#ff7777";

            } else {

                saldoElemento.style.color = "#d0f5bd";

            }

        } catch (erro) {

            console.error("Erro ao atualizar saldo:", erro);

            saldoElemento.textContent =
                "Não foi possível carregar";

            saldoElemento.style.color = "#ff7777";

        }

    }

    // =====================================
    // SAIR DA CONTA
    // =====================================

    function sairDaConta() {

        const confirmar = window.confirm(
            "Deseja realmente sair da sua conta?"
        );

        if (!confirmar) return;

        // ENCERRAR SESSÃO

        sessionStorage.removeItem("sessao-financeiro");

        // REMOVER USUÁRIO ATUAL

        localStorage.removeItem("usuario-financeiro");

        // VOLTAR PARA A PÁGINA INICIAL

        window.location.replace("index.html");

    }

    if (botaoSair) {

        botaoSair.addEventListener("click", sairDaConta);

    }

    // =====================================
    // INICIALIZAR PÁGINA
    // =====================================

    function iniciarPagina() {

        mostrarUsuario();

        // Não continuar se a sessão não for válida

        if (sessionStorage.getItem("sessao-financeiro") !== "ativa") {
            return;
        }

        atualizarSaldo();

    }

    iniciarPagina();

    // =====================================
    // ATUALIZAR AO VOLTAR PARA A PÁGINA
    // =====================================

    window.addEventListener("pageshow", function () {

        iniciarPagina();

    });

    // =====================================
    // ATUALIZAR QUANDO OUTRA ABA ALTERAR DADOS
    // =====================================

    window.addEventListener("storage", function (evento) {

        if (
            evento.key === "movimentacoes-financas" ||
            evento.key === "usuario-financeiro"
        ) {

            iniciarPagina();

        }

    });

});
