/* =====================================
   MEU DINHEIRO - FINANÇAS
   Integração com MINHAS METAS
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTOS DA PÁGINA

    const formulario = document.getElementById("form-financas");

    const descricaoInput = document.getElementById("descricao");
    const valorInput = document.getElementById("valor");
    const tipoInput = document.getElementById("tipo");

    const historico = document.getElementById("historico");

    const saldoElemento = document.getElementById("saldo");
    const entradasElemento = document.getElementById("entradas");
    const gastosElemento = document.getElementById("gastos");

    const CHAVE = "movimentacoes-financas";

    if (
        !formulario ||
        !descricaoInput ||
        !valorInput ||
        !tipoInput ||
        !historico ||
        !saldoElemento
    ) {
        console.error("Confira os elementos do financas.html.");
        return;
    }

    let movimentacoes = [];

    // =====================================
    // CARREGAR MOVIMENTAÇÕES
    // =====================================

    function carregarMovimentacoes() {

        try {

            const dados = JSON.parse(
                localStorage.getItem(CHAVE) || "[]"
            );

            if (!Array.isArray(dados)) {
                throw new Error("Dados financeiros inválidos.");
            }

            movimentacoes = dados.filter(function (item) {

                return (
                    item &&
                    typeof item.descricao === "string" &&
                    item.descricao.trim() !== "" &&
                    Number.isFinite(Number(item.valor)) &&
                    Number(item.valor) > 0 &&
                    ["entrada", "gasto"].includes(item.tipo)
                );

            }).map(function (item) {

                return {
                    descricao: item.descricao,
                    valor: Math.round(Number(item.valor) * 100) / 100,
                    tipo: item.tipo,
                    origem: item.origem || "manual"
                };

            });

        } catch (erro) {

            console.error("Erro ao carregar movimentações:", erro);

            movimentacoes = [];

        }

    }

    // =====================================
    // FORMATAR DINHEIRO
    // =====================================

    function formatarDinheiro(valor) {

        return Math.abs(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    }

    // =====================================
    // CONVERTER VALORES
    // =====================================

    function converterValor(texto) {

        let valor = String(texto)
            .trim()
            .replace(/\s/g, "");

        if (!valor) {
            return NaN;
        }

        if (valor.includes(",")) {

            if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(valor)) {
                return NaN;
            }

            valor = valor
                .replace(/\./g, "")
                .replace(",", ".");

        } else {

            if (!/^\d+(\.\d{3})*$|^\d+\.\d{1,2}$/.test(valor)) {
                return NaN;
            }

            if (/^\d{1,3}(\.\d{3})+$/.test(valor)) {
                valor = valor.replace(/\./g, "");
            }

        }

        const numero = Number(valor);

        if (!Number.isFinite(numero)) {
            return NaN;
        }

        return Math.round(
            (numero + Number.EPSILON) * 100
        ) / 100;

    }

    // =====================================
    // SALVAR MOVIMENTAÇÕES
    // =====================================

    function salvarMovimentacoes() {

        try {

            localStorage.setItem(
                CHAVE,
                JSON.stringify(movimentacoes)
            );

            return true;

        } catch (erro) {

            console.error("Erro ao salvar movimentações:", erro);

            alert("Não foi possível salvar os dados financeiros.");

            return false;

        }

    }

    // =====================================
    // CALCULAR RESUMO FINANCEIRO
    // =====================================

    function calcularResumo() {

        let entradasCentavos = 0;
        let gastosCentavos = 0;

        movimentacoes.forEach(function (item) {

            const valorCentavos = Math.round(item.valor * 100);

            if (item.tipo === "entrada") {

                entradasCentavos += valorCentavos;

            } else if (item.tipo === "gasto") {

                gastosCentavos += valorCentavos;

            }

        });

        const entradas = entradasCentavos / 100;
        const gastos = gastosCentavos / 100;

        const saldo =
            (entradasCentavos - gastosCentavos) / 100;

        return {
            entradas,
            gastos,
            saldo
        };

    }

    // =====================================
    // ATUALIZAR CARTÕES
    // =====================================

    function atualizarResumo() {

        const resumo = calcularResumo();

        saldoElemento.textContent =
            (resumo.saldo < 0 ? "- " : "") +
            formatarDinheiro(resumo.saldo);

        saldoElemento.style.color =
            resumo.saldo < 0
                ? "#ff8585"
                : "#d0f5bd";

        if (entradasElemento) {

            entradasElemento.textContent =
                formatarDinheiro(resumo.entradas);

        }

        if (gastosElemento) {

            gastosElemento.textContent =
                formatarDinheiro(resumo.gastos);

        }

    }

    // =====================================
    // MOSTRAR HISTÓRICO
    // =====================================

    function atualizarHistorico() {

        historico.replaceChildren();

        if (movimentacoes.length === 0) {

            const mensagem = document.createElement("p");

            mensagem.className = "mensagem-vazia";

            mensagem.textContent =
                "NENHUMA MOVIMENTAÇÃO REGISTRADA AINDA.";

            historico.appendChild(mensagem);

            return;

        }

        movimentacoes.forEach(function (item, indice) {

            // LINHA

            const linha = document.createElement("div");

            linha.className = "item-financeiro";

            // INFORMAÇÕES

            const informacoes = document.createElement("div");

            const nome = document.createElement("strong");

            nome.textContent = item.descricao;

            const detalhe = document.createElement("p");

            if (item.origem === "meta") {

                detalhe.textContent =
                    item.tipo === "entrada"
                        ? "💚 Devolução de dinheiro de uma meta"
                        : "🎯 Depósito em uma meta";

            } else {

                detalhe.textContent =
                    item.tipo === "entrada"
                        ? "💚 Entrada de dinheiro"
                        : "🔴 Gasto";

            }

            informacoes.append(nome, detalhe);

            // VALOR

            const valor = document.createElement("strong");

            valor.className =
                item.tipo === "entrada"
                    ? "valor-entrada"
                    : "valor-gasto";

            valor.textContent =
                (item.tipo === "entrada" ? "+ " : "- ") +
                formatarDinheiro(item.valor);

            // BOTÃO EXCLUIR

            const excluir = document.createElement("button");

            excluir.type = "button";

            excluir.className = "excluir-financeiro";

            excluir.textContent = "🗑️ Excluir";

            excluir.setAttribute(
                "aria-label",
                "Excluir " + item.descricao
            );

            excluir.addEventListener("click", function () {

                // PROTEGER MOVIMENTAÇÕES DAS METAS

                if (item.origem === "meta") {

                    alert(
                        "Esta movimentação pertence a uma meta financeira.\n\n" +
                        "Para manter os valores sincronizados, faça a alteração " +
                        "diretamente na página Minhas Metas."
                    );

                    return;

                }

                const confirmar = confirm(
                    "Deseja realmente excluir esta movimentação?"
                );

                if (!confirmar) {
                    return;
                }

                const removida = movimentacoes.splice(indice, 1);

                if (!salvarMovimentacoes()) {

                    movimentacoes.splice(indice, 0, ...removida);

                    return;

                }

                atualizarFinancas();

            });

            linha.append(
                informacoes,
                valor,
                excluir
            );

            historico.appendChild(linha);

        });

    }

    // =====================================
    // ATUALIZAR PÁGINA
    // =====================================

    function atualizarFinancas() {

        atualizarResumo();

        atualizarHistorico();

    }

    // =====================================
    // ADICIONAR MOVIMENTAÇÃO MANUAL
    // =====================================

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const descricao = descricaoInput.value.trim();

        const valor = converterValor(valorInput.value);

        const tipo = tipoInput.value;

        if (!descricao) {

            alert("Digite a descrição da movimentação.");

            descricaoInput.focus();

            return;

        }

        if (descricao.length > 100) {

            alert("A descrição deve ter no máximo 100 caracteres.");

            descricaoInput.focus();

            return;

        }

        if (!Number.isFinite(valor) || valor <= 0) {

            alert("Digite um valor válido. Exemplo: 50,00.");

            valorInput.focus();

            return;

        }

        if (!["entrada", "gasto"].includes(tipo)) {

            alert("Selecione um tipo de movimentação válido.");

            tipoInput.focus();

            return;

        }

        const novaMovimentacao = {

            descricao: descricao,

            valor: valor,

            tipo: tipo,

            origem: "manual"

        };

        movimentacoes.unshift(novaMovimentacao);

        if (!salvarMovimentacoes()) {

            movimentacoes.shift();

            return;

        }

        formulario.reset();

        atualizarFinancas();

        descricaoInput.focus();

    });

    // =====================================
    // ATUALIZAR AO VOLTAR PARA A PÁGINA
    // =====================================

    window.addEventListener("pageshow", function () {

        carregarMovimentacoes();

        atualizarFinancas();

    });

    // =====================================
    // SINCRONIZAR ENTRE ABAS
    // =====================================

    window.addEventListener("storage", function (evento) {

        if (
            evento.key === CHAVE ||
            evento.key === null
        ) {

            carregarMovimentacoes();

            atualizarFinancas();

        }

    });

    // =====================================
    // INICIALIZAÇÃO
    // =====================================

    carregarMovimentacoes();

    atualizarFinancas();

});
