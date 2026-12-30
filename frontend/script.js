
const STORAGE_KEY = "meu_bolso_estado_v4";

const categorias = {
  receita: [
    "Salário",
    "Freelance",
    "Comissão",
    "Benefícios",
    "Investimentos",
    "Outros"
  ],
  despesa: [
    "Alimentação",
    "Moradia",
    "Transporte",
    "Saúde",
    "Educação",
    "Lazer",
    "Compras",
    "Outros"
  ]
};

const estadoPadrao = {
  saldo: 0,
  receitas: 0,
  despesas: 0,
  orcamento: 0,
  gastoOrcamento: 0,
  movimentacoes: []
};

function clonarEstadoPadrao() {
  return structuredClone(estadoPadrao);
}

function carregarEstado() {
  try {
    const bruto = localStorage.getItem(STORAGE_KEY);
    if (!bruto) return clonarEstadoPadrao();

    const parsed = JSON.parse(bruto);

    return {
      ...clonarEstadoPadrao(),
      ...parsed,
      movimentacoes: Array.isArray(parsed.movimentacoes)
        ? parsed.movimentacoes
        : clonarEstadoPadrao().movimentacoes
    };
  } catch {
    return clonarEstadoPadrao();
  }
}

function escapeHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseMoedaBR(valorTexto) {
  const limpo = String(valorTexto || "")
    .replace(/\s/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const numero = Number(limpo);
  return Number.isFinite(numero) ? numero : NaN;
}

let estado = carregarEstado();
let tipoAtual = "receita";

const fmtBRL = (n) =>
  Number(n).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const backdrop = document.getElementById("modal-transacao");
const form = document.getElementById("form-transacao");
const inputCategoria = document.getElementById("input-categoria");
const inputValor = document.getElementById("input-valor");
const inputData = document.getElementById("input-data");
const btnCancelar = document.getElementById("btn-cancelar");

function preencherCategorias(tipo) {
  if (!inputCategoria) return;

  inputCategoria.innerHTML = `
    <option value="">Selecione uma categoria</option>
    ${categorias[tipo].map(categoria =>
      `<option value="${escapeHTML(categoria)}">${escapeHTML(categoria)}</option>`
    ).join("")}
  `;
}

function abrirModal(tipo) {
  tipoAtual = tipo;

  const tituloEl = document.getElementById("modal-titulo");

  if (tituloEl) {
    tituloEl.textContent = tipo === "receita"
      ? "Adicionar receita"
      : "Adicionar despesa";
  }

  preencherCategorias(tipo);

  if (inputCategoria) inputCategoria.value = "";
  if (inputValor) inputValor.value = "";
  if (inputData) inputData.value = new Date().toLocaleDateString("en-CA");

  if (backdrop) backdrop.hidden = false;
  if (inputCategoria) inputCategoria.focus();
}

function fecharModal() {
  if (backdrop) backdrop.hidden = true;
}

function salvarERender() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch {
  }

  const saldoEl = document.getElementById("saldo-valor");
  const receitasEl = document.getElementById("total-receitas");
  const despesasEl = document.getElementById("total-despesas");
  const orcamentoEl = document.getElementById("orcamento-valor");
  const pctEl = document.getElementById("orcamento-pct");
  const barraEl = document.getElementById("barra-orcamento");
  const barraAriaEl = document.getElementById("barra-orcamento-aria");
  const restanteEl = document.getElementById("orcamento-restante");

  const hoje = new Date();

  const mesAtual = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;

  const gastoMes = estado.movimentacoes
    .filter(m => m.tipo === "despesa" && m.data.startsWith(mesAtual))
    .reduce((total, m) => total + Number(m.valor), 0);

  if (saldoEl) saldoEl.textContent = fmtBRL(estado.saldo);
  if (receitasEl) receitasEl.textContent = fmtBRL(estado.receitas);
  if (despesasEl) despesasEl.textContent = fmtBRL(estado.despesas);
  if (orcamentoEl) orcamentoEl.textContent = fmtBRL(estado.orcamento);

  const progressoMeta = estado.orcamento > 0
  ? (estado.saldo / estado.orcamento) * 100
  : 0;

const pct = Math.max(0, Math.min(100, progressoMeta));

const restante = Math.max(0, estado.orcamento - estado.saldo);

if (pctEl) {
  pctEl.textContent = `${pct.toLocaleString("pt-BR", {
    maximumFractionDigits: 1
  })}%`;
}

if (barraEl) {
  barraEl.style.width = `${pct}%`;
}

if (barraAriaEl) {
  barraAriaEl.setAttribute("aria-valuenow", String(pct));
}

if (restanteEl) {
  restanteEl.textContent = restante > 0
    ? `Faltam ${fmtBRL(restante)} para alcançar sua meta!`
    : estado.orcamento > 0
      ? "Parabéns! Você alcançou sua meta!"
      : "Defina uma meta para começar!";
}

  const renderItem = (m) => {
    const ehReceita = m.tipo === "receita";

    const icones = {
      "Alimentação": `
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 2v8a2 2 0 0 0 2 2v10h2V12a2 2 0 0 0 2-2V2M9 2v6M11 2v6M16 2v20h2V2a2 2 0 0 0-2 0z"/>
        </svg>
      `,
      "Compras": `
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="20" r="1"/>
          <circle cx="18" cy="20" r="1"/>
          <path d="M2 3h2l2.5 12.5a2 2 0 0 0 2 1.5h9.8a2 2 0 0 0 1.9-1.4L22 8H5"/>
        </svg>
      `
    };

    const iconeClass = ehReceita
      ? "receita"
      : m.categoria === "Alimentação"
        ? "despesa-rest"
        : "despesa-merc";

    const icone = icones[m.categoria] || `
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 8v8M8 12h8"/>
      </svg>
    `;

    const sinal = ehReceita ? "+" : "-";
    const dataFormatada = new Date(`${m.data}T00:00:00`).toLocaleDateString("pt-BR");

    return `
      <li class="mov-item">
        <div class="mov-esq">
          <span class="mov-ico ${iconeClass}">
            ${ehReceita ? "+" : icone}
          </span>
          <div>
            <strong>${escapeHTML(m.categoria)}</strong>
            <small>${dataFormatada}</small>
          </div>
        </div>
        <div class="mov-acoes">
          <span class="mov-valor ${m.tipo}">
            ${sinal} ${fmtBRL(m.valor)}
          </span>
          <button
            type="button"
            class="btn-excluir-mov"
            data-excluir-movimentacao="${m.id}"
            aria-label="Excluir ${escapeHTML(m.categoria)}"
            title="Excluir movimentação"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7"/>
            </svg>
          </button>
        </div>
      </li>
    `;
  };

  const listaUltimas = document.getElementById("lista-movimentacoes");
  const listaTodas = document.getElementById("lista-movimentacoes-todas");

  if (listaUltimas) {
    listaUltimas.innerHTML = estado.movimentacoes
      .slice(0, 3)
      .map(renderItem)
      .join("");
  }

  if (listaTodas) {
    listaTodas.innerHTML = estado.movimentacoes
      .map(renderItem)
      .join("");
  }
}

document.querySelectorAll(".acao-card").forEach((btn) => {
  btn.addEventListener("click", () => abrirModal(btn.dataset.tipo));
});

if (btnCancelar) {
  btnCancelar.addEventListener("click", fecharModal);
}

if (backdrop) {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) fecharModal();
  });
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const categoria = inputCategoria?.value;
    const valor = parseMoedaBR(inputValor?.value);
    const data = inputData?.value;

    if (!categoria || !Number.isFinite(valor) || valor <= 0 || !data) {
      return;
    }

    if (tipoAtual === "receita") {
      estado.saldo += valor;
      estado.receitas += valor;
    } else {
      estado.saldo -= valor;
      estado.despesas += valor;
    }

    estado.movimentacoes.unshift({
      id: Date.now(),
      tipo: tipoAtual,
      categoria,
      data,
      valor
    });

    salvarERender();
    fecharModal();
  });
}

document.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-excluir-movimentacao]");

  if (!botao) return;

  const id = botao.dataset.excluirMovimentacao;

  const movimentacao = estado.movimentacoes.find(
    m => String(m.id) === String(id)
  );

  if (!movimentacao) return;

  const confirmar = confirm(
    `Deseja realmente excluir esta ${movimentacao.tipo === "receita" ? "receita" : "despesa"} de ${fmtBRL(movimentacao.valor)}?`
  );

  if (!confirmar) return;

  if (movimentacao.tipo === "receita") {
    estado.receitas -= Number(movimentacao.valor);
    estado.saldo -= Number(movimentacao.valor);
  } else {
    estado.despesas -= Number(movimentacao.valor);
    estado.saldo += Number(movimentacao.valor);
  }

  estado.movimentacoes = estado.movimentacoes.filter(
    m => String(m.id) !== String(id)
  );

  salvarERender();
});

  const btnEditarOrcamento = document.getElementById("btn-editar-orcamento");

if (btnEditarOrcamento) {
  btnEditarOrcamento.addEventListener("click", () => {
    const novoValor = prompt(
      "Informe o valor da sua meta mensal:",
      estado.orcamento.toFixed(2).replace(".", ",")
    );

    if (novoValor === null) return;

    const valor = parseMoedaBR(novoValor);

    if (!Number.isFinite(valor) || valor <= 0) {
      alert("Informe um valor válido para o orçamento.");
      return;
    }

    estado.orcamento = valor;
    salvarERender();
  });
}

const btnSalvarMeta = document.getElementById("btn-salvar-meta");

if (btnSalvarMeta) {
  btnSalvarMeta.addEventListener("click", () => {
    const inputMeta = document.getElementById("input-meta");
    const novaMeta = parseMoedaBR(inputMeta?.value);

    if (!Number.isFinite(novaMeta) || novaMeta <= 0) return;

    estado.orcamento = novaMeta;
    salvarERender();
  });
}

const btnResetar = document.getElementById("btn-resetar");

if (btnResetar) {
  btnResetar.addEventListener("click", () => {
    estado = clonarEstadoPadrao();
    salvarERender();
  });
}

salvarERender();
