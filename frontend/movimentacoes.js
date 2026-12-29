
const STORAGE_KEY = "meu_bolso_estado_v4";

const fmtBRL = (valor) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

function carregarMovimentacoes() {
  try {
    const dados = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!dados || !Array.isArray(dados.movimentacoes)) {
      return [];
    }

    return dados.movimentacoes;
  } catch {
    return [];
  }
}

function formatarData(data) {
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

function escaparHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderizarMovimentacoes() {
  const movimentacoes = carregarMovimentacoes();

  const lista = document.getElementById("lista-movimentacoes-todas");
  const totalEl = document.getElementById("total-movimentacoes");
  const receitasEl = document.getElementById("historico-receitas");
  const despesasEl = document.getElementById("historico-despesas");
  const vazioEl = document.getElementById("historico-vazio");

  const receitas = movimentacoes
    .filter(m => m.tipo === "receita")
    .reduce((total, m) => total + Number(m.valor), 0);

  const despesas = movimentacoes
    .filter(m => m.tipo === "despesa")
    .reduce((total, m) => total + Number(m.valor), 0);

  if (totalEl) totalEl.textContent = movimentacoes.length;
  if (receitasEl) receitasEl.textContent = fmtBRL(receitas);
  if (despesasEl) despesasEl.textContent = fmtBRL(despesas);

  if (lista) {
    const ordenadas = [...movimentacoes].sort((a, b) => {
      return new Date(`${b.data}T00:00:00`) - new Date(`${a.data}T00:00:00`);
    });

    lista.innerHTML = ordenadas.map(m => {
      const ehReceita = m.tipo === "receita";
      const sinal = ehReceita ? "+" : "-";

      return `
        <li class="mov-item">
          <div class="mov-esq">
            <span class="mov-ico ${ehReceita ? "receita" : m.categoria === "Alimentação" ? "despesa-rest" : "despesa-merc"}">
              ${ehReceita ? "+" : "−"}
            </span>
            <div>
              <strong>${escaparHTML(m.categoria)}</strong>
              <small>${formatarData(m.data)}</small>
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
              aria-label="Excluir ${escaparHTML(m.categoria)}"
              title="Excluir movimentação"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7"/>
              </svg>
            </button>
          </div>
        </li>
      `;
    }).join("");
  }

  if (vazioEl) {
    vazioEl.hidden = movimentacoes.length > 0;
  }
}

renderizarMovimentacoes();

document.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-excluir-movimentacao]");

  if (!botao) return;

  const id = botao.dataset.excluirMovimentacao;
  const estado = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (!estado || !Array.isArray(estado.movimentacoes)) return;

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

  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));

  renderizarMovimentacoes();
});

window.addEventListener("pageshow", renderizarMovimentacoes);

window.addEventListener("storage", (evento) => {
  if (evento.key === STORAGE_KEY) {
    renderizarMovimentacoes();
  }
});
