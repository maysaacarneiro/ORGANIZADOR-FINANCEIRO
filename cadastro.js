document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario-cadastro");
    const mensagem = document.getElementById("mensagem");

    const nomeInput = document.getElementById("nome");
    const emailInput = document.getElementById("email");
    const senhaInput = document.getElementById("senha");
    const confirmarSenhaInput = document.getElementById("confirmar-senha");

    if (
        !formulario ||
        !mensagem ||
        !nomeInput ||
        !emailInput ||
        !senhaInput ||
        !confirmarSenhaInput
    ) {
        return;
    }

    const botao = formulario.querySelector(
        "button[type='submit']"
    );

    // =====================================
    // MOSTRAR MENSAGENS
    // =====================================

    function mostrarMensagem(texto, tipo) {

        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;

    }

    // =====================================
    // CADASTRAR USUÁRIO
    // =====================================

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const nome = nomeInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const senha = senhaInput.value;
        const confirmarSenha = confirmarSenhaInput.value;

        mensagem.textContent = "";
        mensagem.className = "mensagem";

        // =====================================
        // VALIDAR CAMPOS
        // =====================================

        if (!nome || !email || !senha || !confirmarSenha) {

            mostrarMensagem(
                "Preencha todos os campos.",
                "erro"
            );

            return;
        }

        // =====================================
        // VALIDAR NOME
        // =====================================

        if (nome.length < 3) {

            mostrarMensagem(
                "Digite um nome com pelo menos 3 caracteres.",
                "erro"
            );

            return;
        }

        // =====================================
        // VALIDAR E-MAIL
        // =====================================

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email)) {

            mostrarMensagem(
                "Digite um e-mail válido.",
                "erro"
            );

            return;
        }

        // =====================================
        // VALIDAR SENHA
        // =====================================

        if (senha.length < 8) {

            mostrarMensagem(
                "A senha precisa ter pelo menos 8 caracteres.",
                "erro"
            );

            return;
        }

        // =====================================
        // CONFIRMAR SENHA
        // =====================================

        if (senha !== confirmarSenha) {

            mostrarMensagem(
                "As senhas não coincidem.",
                "erro"
            );

            return;
        }

        // =====================================
        // CONSULTAR USUÁRIOS
        // =====================================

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
                "Erro ao consultar os cadastros.",
                "erro"
            );

            return;
        }

        // =====================================
        // VERIFICAR E-MAIL DUPLICADO
        // =====================================

        const emailExiste = usuarios.some(function (usuario) {

            return (
                usuario &&
                typeof usuario.email === "string" &&
                usuario.email.toLowerCase() === email
            );

        });

        if (emailExiste) {

            mostrarMensagem(
                "Este e-mail já possui uma conta! Entre na sua conta.",
                "erro"
            );

            return;
        }

        // =====================================
        // CRIAR NOVO USUÁRIO
        // =====================================

        const usuario = {

            nome: nome,
            email: email,
            senha: senha

        };

        usuarios.push(usuario);

        // =====================================
        // SALVAR CADASTRO E SESSÃO
        // =====================================

        try {

            localStorage.setItem(
                "usuarios-financeiros",
                JSON.stringify(usuarios)
            );

            localStorage.setItem(
                "usuario-financeiro",
                JSON.stringify({

                    nome: usuario.nome,
                    email: usuario.email

                })
            );

            sessionStorage.setItem(
                "sessao-financeiro",
                "ativa"
            );

        } catch (erro) {

            mostrarMensagem(
                "Erro ao salvar os dados. Verifique o armazenamento do navegador.",
                "erro"
            );

            return;
        }

        // =====================================
        // SUCESSO
        // =====================================

        mostrarMensagem(
            "💚 Cadastro realizado com sucesso! Entrando...",
            "sucesso"
        );

        if (botao) {
            botao.disabled = true;
        }

        // =====================================
        // REDIRECIONAR
        // =====================================

        setTimeout(function () {

            window.location.replace("inicio.html");

        }, 1000);

    });

});
