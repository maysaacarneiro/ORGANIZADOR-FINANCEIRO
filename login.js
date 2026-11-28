document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario-login");

    const emailInput = document.getElementById("email");
    const senhaInput = document.getElementById("senha");

    const mensagem = document.getElementById("mensagem");

    const mostrarSenha = document.getElementById("mostrar-senha");

    if (
        !formulario ||
        !emailInput ||
        !senhaInput ||
        !mensagem
    ) {
        return;
    }

    const botaoEntrar = formulario.querySelector(
        ".botao-entrar"
    );

    // =====================================
    // MOSTRAR MENSAGENS
    // =====================================

    function mostrarMensagem(texto, tipo) {

        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;

    }

    // =====================================
    // MOSTRAR OU OCULTAR SENHA
    // =====================================

    if (mostrarSenha) {

        mostrarSenha.addEventListener("click", function () {

            if (senhaInput.type === "password") {

                senhaInput.type = "text";

                mostrarSenha.textContent = "OCULTAR";

                mostrarSenha.setAttribute(
                    "aria-label",
                    "Ocultar senha"
                );

                mostrarSenha.setAttribute(
                    "aria-pressed",
                    "true"
                );

            } else {

                senhaInput.type = "password";

                mostrarSenha.textContent = "MOSTRAR";

                mostrarSenha.setAttribute(
                    "aria-label",
                    "Mostrar senha"
                );

                mostrarSenha.setAttribute(
                    "aria-pressed",
                    "false"
                );

            }

        });

    }

    // =====================================
    // PROCESSAR LOGIN
    // =====================================

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const email = emailInput.value.trim().toLowerCase();

        const senha = senhaInput.value;

        mensagem.textContent = "";
        mensagem.className = "mensagem";

        // VALIDAR CAMPOS

        if (!email || !senha) {

            mostrarMensagem(
                "Preencha o e-mail e a senha.",
                "erro"
            );

            return;
        }

        // VALIDAR FORMATO DO E-MAIL

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email)) {

            mostrarMensagem(
                "Digite um e-mail válido.",
                "erro"
            );

            return;
        }

        // CONSULTAR USUÁRIOS CADASTRADOS

        let usuarios = [];

        try {

            usuarios = JSON.parse(
                localStorage.getItem("usuarios-financeiros") || "[]"
            );

            if (!Array.isArray(usuarios)) {

                mostrarMensagem(
                    "Não foi possível consultar os cadastros.",
                    "erro"
                );

                return;
            }

        } catch (erro) {

            mostrarMensagem(
                "Erro ao consultar os usuários cadastrados.",
                "erro"
            );

            return;
        }

        // PROCURAR USUÁRIO

        const usuario = usuarios.find(function (item) {

            return (
                item &&
                typeof item.email === "string" &&
                item.email.toLowerCase() === email &&
                item.senha === senha
            );

        });

        // VERIFICAR DADOS

        if (!usuario) {

            mostrarMensagem(
                "E-mail ou senha incorretos. Verifique seus dados.",
                "erro"
            );

            return;
        }

        // VERIFICAR NOME DO USUÁRIO

        if (!usuario.nome) {

            mostrarMensagem(
                "Dados da conta incompletos. Faça um novo cadastro.",
                "erro"
            );

            return;
        }

        // SALVAR USUÁRIO CONECTADO

        try {

            localStorage.setItem(
                "usuario-financeiro",
                JSON.stringify({

                    nome: usuario.nome,
                    email: usuario.email

                })
            );

            // INICIAR SESSÃO

            sessionStorage.setItem(
                "sessao-financeiro",
                "ativa"
            );

        } catch (erro) {

            mostrarMensagem(
                "Não foi possível iniciar sua sessão.",
                "erro"
            );

            return;
        }

        // MENSAGEM DE SUCESSO

        mostrarMensagem(
            "💚 Login realizado com sucesso! Entrando...",
            "sucesso"
        );

        // DESABILITAR BOTÃO

        if (botaoEntrar) {

            botaoEntrar.disabled = true;

        }

        // REDIRECIONAR PARA INÍCIO

        setTimeout(function () {

            window.location.replace("inicio.html");

        }, 1000);

    });

});
