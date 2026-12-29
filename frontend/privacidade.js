const STORAGE_KEY = "meu_bolso_estado_v4";

const btnZerarDados = document.getElementById("btn-zerar-dados");

function zerarDados() {
  const primeiraConfirmacao = confirm(
    "Tem certeza de que deseja zerar seus dados?\n\nTodas as suas movimentações, receitas, despesas e saldo serão apagados."
  );

  if (!primeiraConfirmacao) {
    return;
  }

  const segundaConfirmacao = confirm(
    "Esta ação não poderá ser desfeita.\n\nDeseja realmente apagar todos os seus dados?"
  );

  if (!segundaConfirmacao) {
    return;
  }

  const estadoLimpo = {
    saldo: 0,
    receitas: 0,
    despesas: 0,
    orcamento: 1000,
    gastoOrcamento: 0,
    movimentacoes: []
  };

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(estadoLimpo)
    );

    alert("Dados apagados com sucesso!");

    window.location.href = "index.html";

  } catch {
    alert("Não foi possível apagar os dados. Tente novamente.");
  }
}

if (btnZerarDados) {
  btnZerarDados.addEventListener("click", zerarDados);
}