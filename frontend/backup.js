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

const btnGerarBackup = document.getElementById("btn-gerar-backup");
const btnSelecionarBackup = document.getElementById("btn-selecionar-backup");
const arquivoBackup = document.getElementById("arquivo-backup");
const nomeArquivoBackup = document.getElementById("nome-arquivo-backup");

function gerarBackup() {
  const estadoSalvo = localStorage.getItem(STORAGE_KEY);

  if (!estadoSalvo) {
    alert("Não existem dados salvos para gerar um backup.");
    return;
  }

  let estado;

  try {
    estado = JSON.parse(estadoSalvo);
  } catch {
    alert("Não foi possível ler os dados salvos do aplicativo.");
    return;
  }

  const backup = {
    aplicativo: "Meu Bolso",
    versao: 1,
    dataCriacao: new Date().toISOString(),
    dados: {
      estado: estado,
      categorias: categorias
    }
  };

  const conteudo = JSON.stringify(backup, null, 2);
  const arquivo = new Blob([conteudo], {
    type: "application/json"
  });

  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");

  const data = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `meu-bolso-backup-${data}.json`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);

  alert("Backup gerado com sucesso!");
}

function selecionarArquivo() {
  arquivoBackup.click();
}

function restaurarBackup(evento) {
  const arquivo = evento.target.files[0];

  if (!arquivo) {
    return;
  }

  nomeArquivoBackup.textContent = arquivo.name;

  if (!arquivo.name.toLowerCase().endsWith(".json")) {
    alert("Selecione um arquivo JSON válido.");
    arquivoBackup.value = "";
    nomeArquivoBackup.textContent = "Nenhum arquivo selecionado.";
    return;
  }

  const leitor = new FileReader();

  leitor.onload = function () {
    try {
      const backup = JSON.parse(leitor.result);

      if (
        backup.aplicativo !== "Meu Bolso" ||
        !backup.dados ||
        !backup.dados.estado ||
        !Array.isArray(backup.dados.estado.movimentacoes)
      ) {
        throw new Error("Arquivo inválido.");
      }

      const confirmar = confirm(
        "Atenção! Restaurar este backup substituirá os dados atuais do Meu Bolso. Deseja continuar?"
      );

      if (!confirmar) {
        arquivoBackup.value = "";
        nomeArquivoBackup.textContent = "Nenhum arquivo selecionado.";
        return;
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(backup.dados.estado)
      );

      alert("Backup restaurado com sucesso!");

      window.location.href = "index.html";

    } catch {
      alert("Não foi possível restaurar o backup. Verifique se o arquivo é válido e foi gerado pelo Meu Bolso.");
      arquivoBackup.value = "";
      nomeArquivoBackup.textContent = "Nenhum arquivo selecionado.";
    }
  };

  leitor.onerror = function () {
    alert("Não foi possível ler o arquivo selecionado.");
  };

  leitor.readAsText(arquivo);
}

btnGerarBackup.addEventListener("click", gerarBackup);
btnSelecionarBackup.addEventListener("click", selecionarArquivo);
arquivoBackup.addEventListener("change", restaurarBackup);