document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario-metas");
    const listaMetas = document.getElementById("lista-metas");

    let metas = [];

    // =====================================
    // CARREGAR METAS SALVAS
    // =====================================

    try {

        metas = JSON.parse(
            localStorage.getItem("minhasMetas") || "[]"
        );

        if (!Array.isArray(metas)) {
            metas = [];
        }

    } catch {
        metas = [];
    }

    // =====================================
    // FORMATAR VALORES EM REAIS
    // =====================================

    function formatarReal(valor) {

        return Number(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    }

    // =====================================
    // CONVERTER VALORES DIGITADOS
    // =====================================

    function converterValor(valor) {

        let texto = String(valor)
            .trim()
            .replace(/\s/g, "");

        if (texto.includes(",")) {

            texto = texto
                .replace(/\./g, "")
                .replace(",", ".");

        } else if (/^\d{1,3}(\.\d{3})+$/.test(texto)) {

            texto = texto.replace(/\./g, "");

        }

        const numero = Number(texto);

        return Number.isFinite(numero) ? numero : NaN;

    }

    // =====================================
    // SALVAR METAS
    // =====================================

    function salvarMetas() {

        try {

            localStorage.setItem(
                "minhasMetas",
                JSON.stringify(metas)
            );

            return true;

        } catch {

            alert("Não foi possível salvar suas metas.");

            return false;

        }

    }

    // =====================================
    // REGISTRAR MOVIMENTAÇÃO NAS FINANÇAS
    // =====================================

    function registrarMovimentacao(descricao, valor, tipo) {

        let movimentacoes = [];

        try {

            movimentacoes = JSON.parse(
                localStorage.getItem("movimentacoes-financas") || "[]"
            );

            if (!Array.isArray(movimentacoes)) {
                movimentacoes = [];
            }

        } catch {

            movimentacoes = [];

        }

        movimentacoes.unshift({
            descricao: descricao,
            valor: valor,
            tipo: tipo
        });

        try {

            localStorage.setItem(
                "movimentacoes-financas",
                JSON.stringify(movimentacoes)
            );

        } catch {

            alert(
                "A meta foi atualizada, mas não foi possível registrar a movimentação nas finanças."
            );

        }

    }

    // =====================================
    // ATUALIZAR RESUMO
    // =====================================

    function atualizarResumo() {

        const total = metas.reduce(function (soma, meta) {

            return soma + Number(meta.guardado || 0);

        }, 0);

        document.getElementById("total-guardado").textContent =
            formatarReal(total);

        document.getElementById("quantidade-metas").textContent =
            metas.length;

    }

    // =====================================
    // CRIAR INFORMAÇÕES DA META
    // =====================================

    function criarInformacao(texto, valor) {

        const paragrafo = document.createElement("p");

        const legenda = document.createElement("span");

        const strong = document.createElement("strong");

        legenda.textContent = texto;

        strong.textContent = formatarReal(valor);

        paragrafo.append(
            legenda,
            strong
        );

        return paragrafo;

    }

    // =====================================
    // MOSTRAR METAS NA TELA
    // =====================================

    function mostrarMetas() {

        listaMetas.innerHTML = "";

        if (metas.length === 0) {

            const vazio = document.createElement("p");

            vazio.className = "vazio";

            vazio.textContent =
                "Você ainda não criou nenhuma meta. Que tal começar agora? 💚";

            listaMetas.appendChild(vazio);

            atualizarResumo();

            return;

        }

        metas.forEach(function (meta, indice) {

            const valor = Number(meta.valor) || 0;

            const guardado = Number(meta.guardado) || 0;

            const falta = Math.max(valor - guardado, 0);

            const porcentagem = valor > 0
                ? Math.min((guardado / valor) * 100, 100)
                : 0;

            // CARTÃO

            const cartao = document.createElement("article");

            cartao.className = "cartao-meta";

            // TÍTULO

            const topo = document.createElement("div");

            topo.className = "topo-meta";

            const titulo = document.createElement("h3");

            titulo.textContent = "🎯 " + meta.nome;

            topo.appendChild(titulo);

            // INFORMAÇÕES

            const informacoes = document.createElement("div");

            informacoes.className = "informacoes-meta";

            informacoes.append(
                criarInformacao("Valor da meta:", valor),
                criarInformacao("Já guardado:", guardado),
                criarInformacao("Falta guardar:", falta)
            );

            // PORCENTAGEM

            const textoProgresso = document.createElement("p");

            textoProgresso.className = "progresso-texto";

            textoProgresso.textContent =
                porcentagem.toFixed(1).replace(".", ",") +
                "% concluído";

            // BARRA DE PROGRESSO

            const barraFundo = document.createElement("div");

            barraFundo.className = "barra-fundo";

            barraFundo.setAttribute("role", "progressbar");

            barraFundo.setAttribute(
                "aria-label",
                "Progresso da meta " + meta.nome
            );

            barraFundo.setAttribute("aria-valuemin", "0");

            barraFundo.setAttribute("aria-valuemax", "100");

            barraFundo.setAttribute(
                "aria-valuenow",
                porcentagem.toFixed(1)
            );

            const barraProgresso = document.createElement("div");

            barraProgresso.className = "barra-progresso";

            barraProgresso.style.width = porcentagem + "%";

            barraFundo.appendChild(barraProgresso);

            // FORMULÁRIO DE DEPÓSITO

            const formularioDeposito = document.createElement("form");

            formularioDeposito.className = "form-deposito";

            formularioDeposito.dataset.indice = indice;

            const label = document.createElement("label");

            label.textContent = "QUANTO VOCÊ QUER GUARDAR?";

            const input = document.createElement("input");

            input.type = "text";

            input.className = "input-deposito";

            input.placeholder = "Ex.: 50,00";

            input.inputMode = "decimal";

            input.maxLength = 15;

            input.required = true;

            const botaoAdicionar = document.createElement("button");

            botaoAdicionar.type = "submit";

            botaoAdicionar.className = "botao-guardar";

            botaoAdicionar.textContent = "➕ ADICIONAR DINHEIRO";

            formularioDeposito.append(
                label,
                input,
                botaoAdicionar
            );

            // BOTÃO RETIRAR

            const botaoRetirar = document.createElement("button");

            botaoRetirar.type = "button";

            botaoRetirar.className = "botao-retirar";

            botaoRetirar.textContent = "➖ RETIRAR DINHEIRO";

            botaoRetirar.dataset.indice = indice;

            // BOTÃO EXCLUIR

            const botaoExcluir = document.createElement("button");

            botaoExcluir.type = "button";

            botaoExcluir.className = "botao-excluir";

            botaoExcluir.textContent = "🗑️ EXCLUIR META";

            botaoExcluir.dataset.indice = indice;

            // MONTAR CARTÃO

            cartao.append(
                topo,
                informacoes,
                textoProgresso,
                barraFundo,
                formularioDeposito
            );

            if (guardado > 0) {

                cartao.appendChild(botaoRetirar);

            }

            cartao.appendChild(botaoExcluir);

            // META CONCLUÍDA

            if (guardado >= valor && valor > 0) {

                const concluida = document.createElement("p");

                concluida.className = "meta-concluida";

                concluida.textContent = "🎉 META CONCLUÍDA!";

                cartao.appendChild(concluida);

            }

            listaMetas.appendChild(cartao);

        });

        atualizarResumo();

    }

    // =====================================
    // CRIAR NOVA META
    // =====================================

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const nome = document
            .getElementById("nome-meta")
            .value.trim();

        const valor = converterValor(
            document.getElementById("valor-meta").value
        );

        if (!nome) {

            alert("Digite o nome da sua meta.");

            return;

        }

        if (!Number.isFinite(valor) || valor <= 0) {

            alert("Digite um valor válido para sua meta.");

            return;

        }

        const novaMeta = {

            nome: nome,

            valor: valor,

            guardado: 0

        };

        metas.push(novaMeta);

        if (!salvarMetas()) {

            metas.pop();

            return;

        }

        mostrarMetas();

        formulario.reset();

        alert("🎉 Sua meta foi criada com sucesso!");

    });

    // =====================================
    // ADICIONAR DINHEIRO
    // =====================================

    listaMetas.addEventListener("submit", function (evento) {

        if (!evento.target.classList.contains("form-deposito")) {
            return;
        }

        evento.preventDefault();

        const indice = Number(evento.target.dataset.indice);

        const input = evento.target.querySelector(".input-deposito");

        const valorAdicionar = converterValor(input.value);

        const meta = metas[indice];

        if (!meta) {

            alert("Meta não encontrada.");

            return;

        }

        if (!Number.isFinite(valorAdicionar) || valorAdicionar <= 0) {

            alert("Digite um valor válido.");

            return;

        }

        const valorAnterior = Number(meta.guardado || 0);

        meta.guardado = valorAnterior + valorAdicionar;

        if (!salvarMetas()) {

            meta.guardado = valorAnterior;

            return;

        }

        registrarMovimentacao(
            "Depósito na meta: " + meta.nome,
            valorAdicionar,
            "gasto"
        );

        mostrarMetas();

        alert("💚 Dinheiro adicionado com sucesso!");

    });

    // =====================================
    // RETIRAR DINHEIRO E EXCLUIR META
    // =====================================

    listaMetas.addEventListener("click", function (evento) {

        // RETIRAR DINHEIRO

        const botaoRetirar = evento.target.closest(".botao-retirar");

        if (botaoRetirar) {

            const indice = Number(botaoRetirar.dataset.indice);

            const meta = metas[indice];

            if (!meta) return;

            const resposta = prompt(
                "Quanto deseja retirar da meta " + meta.nome + "?"
            );

            if (resposta === null) return;

            const valorRetirar = converterValor(resposta);

            if (!Number.isFinite(valorRetirar) || valorRetirar <= 0) {

                alert("Digite um valor válido.");

                return;

            }

            if (valorRetirar > Number(meta.guardado || 0)) {

                alert("Você não pode retirar mais do que já guardou.");

                return;

            }

            const valorAnterior = Number(meta.guardado || 0);

            meta.guardado = valorAnterior - valorRetirar;

            if (!salvarMetas()) {

                meta.guardado = valorAnterior;

                return;

            }

            registrarMovimentacao(
                "Retirada da meta: " + meta.nome,
                valorRetirar,
                "entrada"
            );

            mostrarMetas();

            alert("💚 Dinheiro devolvido ao saldo!");

            return;

        }

        // EXCLUIR META

        const botaoExcluir = evento.target.closest(".botao-excluir");

        if (botaoExcluir) {

            const indice = Number(botaoExcluir.dataset.indice);

            const meta = metas[indice];

            if (!meta) return;

            const valorGuardado = Number(meta.guardado || 0);

            const confirmar = confirm(

                valorGuardado > 0

                    ? `Excluir a meta "${meta.nome}" e devolver ${formatarReal(valorGuardado)} ao saldo?`

                    : `Deseja realmente excluir a meta "${meta.nome}"?`

            );

            if (!confirmar) return;

            metas.splice(indice, 1);

            if (!salvarMetas()) {

                metas.splice(indice, 0, meta);

                return;

            }

            if (valorGuardado > 0) {

                registrarMovimentacao(
                    "Devolução ao excluir a meta: " + meta.nome,
                    valorGuardado,
                    "entrada"
                );

            }

            mostrarMetas();

            alert("Meta excluída com sucesso!");

        }

    });

    // =====================================
    // INICIALIZAR PÁGINA
    // =====================================

    mostrarMetas();

});
