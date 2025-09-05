const resumo = {
  pecas: 250,
  solicitacoes: 45,
  entradas: 120,
  saidas: 100
};

const movimentacoes = [
  { peca: "Parafuso M6", tipo: "Entrada", qtd: 50, data: "2025-08-25" },
  { peca: "Rolamento 6203", tipo: "Saída", qtd: 10, data: "2025-08-24" },
  { peca: "Correia A23", tipo: "Saída", qtd: 5, data: "2025-08-23" },
  { peca: "Engrenagem Z45", tipo: "Entrada", qtd: 15, data: "2025-08-22" },
];

const financeiro = {
  custos: 12500,
  receitas: 18700,
  saldo: 18700 - 12500
};

const rotatividade = {
  pecas: ["Parafuso M6", "Rolamento 6203", "Correia A23", "Engrenagem Z45"],
  qtd: [80, 65, 40, 25]
};

document.getElementById("totalPecas").textContent = resumo.pecas;
document.getElementById("totalSolicitacoes").textContent = resumo.solicitacoes;
document.getElementById("totalEntradas").textContent = resumo.entradas;
document.getElementById("totalSaidas").textContent = resumo.saidas;

document.getElementById("custos").textContent = `- R$ ${financeiro.custos.toLocaleString()}`;
document.getElementById("receitas").textContent = `+ R$ ${financeiro.receitas.toLocaleString()}`;
document.getElementById("saldo").textContent = `R$ ${financeiro.saldo.toLocaleString()}`;

const tabela = document.getElementById("tabelaMovimentacoes");
movimentacoes.forEach(m => {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${m.peca}</td>
    <td>${m.tipo}</td>
    <td>${m.qtd}</td>
    <td>${m.data}</td>
  `;
  tabela.appendChild(row);
});

const ctx = document.getElementById("graficoRotatividade").getContext("2d");
new Chart(ctx, {
  type: 'bar',
  data: {
    labels: rotatividade.pecas,
    datasets: [{
      label: 'Saídas',
      data: rotatividade.qtd,
      backgroundColor: ['#bb86fc', '#03dac6', '#ff0266', '#3700b3']
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    }
  }
});
document.getElementById("btnSair").addEventListener("click", () => {
  window.location.href = "index.html";
});

