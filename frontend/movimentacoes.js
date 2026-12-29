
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
          <span class="mov-valor ${m.tipo}">
            ${sinal} ${fmtBRL(m.valor)}
          </span>
        </li>
      `;
    }).join("");
  }

  if (vazioEl) {
    vazioEl.hidden = movimentacoes.length > 0;
  }
}

renderizarMovimentacoes();

window.addEventListener("pageshow", renderizarMovimentacoes);

window.addEventListener("storage", (evento) => {
  if (evento.key === STORAGE_KEY) {
    renderizarMovimentacoes();
  }
});
