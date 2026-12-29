const STORAGE_KEY = "meu_bolso_estado_v4";

const btnEditarOrcamento = document.getElementById("btn-editar-orcamento");

function editarOrcamento() {
  const estadoSalvo = localStorage.getItem(STORAGE_KEY);

  let estado;

  try {
    estado = estadoSalvo
      ? JSON.parse(estadoSalvo)
      : {
          saldo: 1650,
          receitas: 2500,
          despesas: 810,
          orcamento: 1000,
          gastoOrcamento: 420,
          movimentacoes: []
        };
  } catch {
    alert("Não foi possível carregar seus dados.");
    return;
  }

  const valorAtual = Number(estado.orcamento || 0)
    .toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const novoValor = prompt(
    `Seu orçamento mensal atual é R$ ${valorAtual}.\n\nDigite o novo orçamento mensal:`
  );

  if (novoValor === null) return;

  const valor = Number(
    novoValor
      .replace(/\s/g, "")
      .replace(/\./g, "")
      .replace(",", ".")
  );

  if (!Number.isFinite(valor) || valor <= 0) {
    alert("Digite um valor válido maior que zero.");
    return;
  }

  estado.orcamento = valor;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    alert("Orçamento mensal atualizado com sucesso!");
  } catch {
    alert("Não foi possível salvar seu orçamento.");
  }
}

if (btnEditarOrcamento) {
  btnEditarOrcamento.addEventListener("click", editarOrcamento);
}