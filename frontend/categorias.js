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

function criarItemCategoria(nome, tipo) {
  const icone = tipo === "receita"
    ? `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`
    : `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>`;

  return `
    <article class="categoria-item">
      <span class="categoria-item-icone ${tipo}">
        ${icone}
      </span>

      <strong>${nome}</strong>
    </article>
  `;
}

function renderizarCategorias() {
  const listaReceitas = document.getElementById("lista-categorias-receitas");
  const listaDespesas = document.getElementById("lista-categorias-despesas");

  listaReceitas.innerHTML = categorias.receita
    .map(nome => criarItemCategoria(nome, "receita"))
    .join("");

  listaDespesas.innerHTML = categorias.despesa
    .map(nome => criarItemCategoria(nome, "despesa"))
    .join("");
}

renderizarCategorias();