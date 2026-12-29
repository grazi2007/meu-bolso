
const STORAGE_KEY = "meu_bolso_estado_v4";

const fmtBRL = (valor) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const coresGrafico = [
  "#8b2630",
  "#b23842",
  "#d58b91",
  "#e8c4c7",
  "#a65b48",
  "#c28b70",
  "#79434a",
  "#b58c91"
];

function carregarMovimentacoes() {
  try {
    const estadoSalvo = localStorage.getItem(STORAGE_KEY);

    if (!estadoSalvo) return [];

    const estado = JSON.parse(estadoSalvo);

    return Array.isArray(estado.movimentacoes)
      ? estado.movimentacoes
      : [];
  } catch {
    return [];
  }
}

let movimentacoes = carregarMovimentacoes();

let mesSelecionado = new Date();
mesSelecionado.setDate(1);

function formatarMes(data) {
  const texto = data.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric"
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function obterMovimentacoesDoMes() {
  const ano = mesSelecionado.getFullYear();
  const mes = String(mesSelecionado.getMonth() + 1).padStart(2, "0");
  const referencia = `${ano}-${mes}`;

  return movimentacoes.filter(m =>
    typeof m.data === "string" &&
    m.data.startsWith(referencia) &&
    Number.isFinite(Number(m.valor))
  );
}

function atualizarResumo(movimentos) {
  const despesas = movimentos
    .filter(m => m.tipo === "despesa")
    .reduce((total, m) => total + Number(m.valor), 0);

  const receitas = movimentos
    .filter(m => m.tipo === "receita")
    .reduce((total, m) => total + Number(m.valor), 0);

  const saldo = receitas - despesas;

  const despesasEl = document.getElementById("relatorio-despesas");
  const receitasEl = document.getElementById("relatorio-receitas");
  const saldoEl = document.getElementById("relatorio-saldo");

  if (despesasEl) despesasEl.textContent = fmtBRL(despesas);
  if (receitasEl) receitasEl.textContent = fmtBRL(receitas);
  if (saldoEl) saldoEl.textContent = fmtBRL(saldo);

  const totalEl = document.getElementById("grafico-total");

  if (totalEl) totalEl.textContent = fmtBRL(despesas);
}

function atualizarGrafico(movimentos) {
  const grafico = document.getElementById("grafico-rosca");
  const legenda = document.getElementById("legenda-categorias");

  if (!grafico || !legenda) return;

  const despesas = movimentos.filter(m => m.tipo === "despesa");

  const contagemCategorias = {};

  despesas.forEach(m => {
    const categoria = m.categoria || "Outros";

    contagemCategorias[categoria] =
      (contagemCategorias[categoria] || 0) + 1;
  });

  const categoriasOrdenadas = Object.entries(contagemCategorias)
    .sort((a, b) => b[1] - a[1]);

  const totalMovimentacoes = despesas.length;

  if (totalMovimentacoes === 0) {
    grafico.style.background =
      "conic-gradient(#e8e4e4 0% 100%)";

    legenda.innerHTML = `
      <p style="text-align:center;color:var(--muted);font-size:13px;">
        Nenhuma despesa cadastrada neste mês.
      </p>
    `;

    return;
  }

  let acumulado = 0;

  const fatias = categoriasOrdenadas.map(([categoria, quantidade], indice) => {
    const percentual = (quantidade / totalMovimentacoes) * 100;
    const inicio = acumulado;
    acumulado += percentual;

    return {
      categoria,
      quantidade,
      percentual,
      inicio,
      fim: acumulado,
      cor: coresGrafico[indice % coresGrafico.length]
    };
  });

  const gradiente = fatias
    .map(f =>
      `${f.cor} ${f.inicio}% ${f.fim}%`
    )
    .join(", ");

  grafico.style.background = `conic-gradient(${gradiente})`;

  legenda.innerHTML = fatias.map(f => `
    <div class="legenda-item">
      <div class="legenda-nome">
        <span
          class="legenda-cor"
          style="background-color:${f.cor};"
        ></span>
        <span>${f.categoria}</span>
      </div>

      <span class="legenda-percentual">
        ${Math.round(f.percentual)}%
      </span>
    </div>
  `).join("");
}

function exportarExcel() {
  if (typeof XLSX === "undefined") {
    alert("Não foi possível carregar a ferramenta de Excel. Verifique sua conexão com a internet e tente novamente.");
    return;
  }

  const movimentos = obterMovimentacoesDoMes();

  const despesas = movimentos
    .filter(m => m.tipo === "despesa")
    .reduce((total, m) => total + Number(m.valor), 0);

  const receitas = movimentos
    .filter(m => m.tipo === "receita")
    .reduce((total, m) => total + Number(m.valor), 0);

  const saldo = receitas - despesas;

  const linhasMovimentacoes = [
    ["Data", "Tipo", "Categoria", "Valor"],
    ...movimentos.map(m => [
      m.data.split("-").reverse().join("/"),
      m.tipo === "receita" ? "Receita" : "Despesa",
      m.categoria || "Outros",
      Number(m.valor)
    ])
  ];

  const linhasResumo = [
    ["Resumo financeiro"],
    ["Período", formatarMes(mesSelecionado)],
    [],
    ["Indicador", "Valor"],
    ["Total de receitas", receitas],
    ["Total de despesas", despesas],
    ["Saldo do mês", saldo],
    [],
    ["Quantidade de movimentações", movimentos.length]
  ];

  const planilhaMovimentacoes = XLSX.utils.aoa_to_sheet(
    linhasMovimentacoes
  );

  const planilhaResumo = XLSX.utils.aoa_to_sheet(
    linhasResumo
  );

  planilhaMovimentacoes["!cols"] = [
    { wch: 16 },
    { wch: 15 },
    { wch: 22 },
    { wch: 16 }
  ];

  planilhaResumo["!cols"] = [
    { wch: 30 },
    { wch: 20 }
  ];

  for (let linha = 2; linha <= movimentos.length + 1; linha++) {
    const celula = planilhaMovimentacoes[`D${linha}`];

    if (celula) {
      celula.z = '"R$" #,##0.00';
    }
  }

  ["B5", "B6", "B7"].forEach(endereco => {
    if (planilhaResumo[endereco]) {
      planilhaResumo[endereco].z = '"R$" #,##0.00';
    }
  });

  const arquivo = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    arquivo,
    planilhaMovimentacoes,
    "Movimentações"
  );

  XLSX.utils.book_append_sheet(
    arquivo,
    planilhaResumo,
    "Resumo"
  );

  const ano = mesSelecionado.getFullYear();
  const mes = String(mesSelecionado.getMonth() + 1).padStart(2, "0");

  XLSX.writeFile(
    arquivo,
    `Meu_Bolso_${ano}_${mes}.xlsx`
  );
}

function renderizarRelatorio() {
  movimentacoes = carregarMovimentacoes();

  const mesEl = document.getElementById("mes-atual");

  if (mesEl) {
    mesEl.textContent = formatarMes(mesSelecionado);
  }

  const movimentos = obterMovimentacoesDoMes();

  atualizarResumo(movimentos);
  atualizarGrafico(movimentos);
}

const btnAnterior = document.getElementById("mes-anterior");
const btnProximo = document.getElementById("proximo-mes");
const btnExportar = document.getElementById("btn-exportar-excel");

if (btnAnterior) {
  btnAnterior.addEventListener("click", () => {
    mesSelecionado.setMonth(mesSelecionado.getMonth() - 1);
    renderizarRelatorio();
  });
}

if (btnProximo) {
  btnProximo.addEventListener("click", () => {
    mesSelecionado.setMonth(mesSelecionado.getMonth() + 1);
    renderizarRelatorio();
  });
}

if (btnExportar) {
  btnExportar.addEventListener("click", exportarExcel);
}

renderizarRelatorio();

window.addEventListener("pageshow", () => {
  renderizarRelatorio();
});

window.addEventListener("storage", (evento) => {
  if (evento.key === STORAGE_KEY) {
    renderizarRelatorio();
  }
});
