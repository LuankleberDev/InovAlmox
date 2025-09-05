const bancoPecas = [
  { codigo: "123", nome: "Parafuso 8mm" },
  { codigo: "456", nome: "Porca 10mm" },
  { codigo: "789", nome: "Arruela 12mm" }
];

let carrinho = [];

function buscarPeca() {
  const termo = document.getElementById("busca").value.toLowerCase();
  const resultadoDiv = document.getElementById("resultadoBusca");

  const resultado = bancoPecas.find(
    p => p.codigo === termo || p.nome.toLowerCase().includes(termo)
  );

  if (resultado) {
   resultadoDiv.innerHTML = `
  ✅ Encontrado: <b>${resultado.nome}</b> (Código: ${resultado.codigo})
  <br>
  <button class="add-btn" onclick="adicionarCarrinho('${resultado.codigo}')">Adicionar ao Carrinho</button>
`;
  } else {
    resultadoDiv.innerHTML = "⚠️ Nenhuma peça encontrada.";
  }
}

function adicionarCarrinho(codigo) {
  const item = bancoPecas.find(p => p.codigo === codigo);
  carrinho.push(item);
  renderCarrinho();
}

function renderCarrinho() {
  const carrinhoUl = document.getElementById("carrinho");
  carrinhoUl.innerHTML = "";
  carrinho.forEach((item, index) => {
    carrinhoUl.innerHTML += carrinhoUl.innerHTML += `
  <li>
    ${item.nome} (Código: ${item.codigo})
    <button class="remove-btn" onclick="removerCarrinho(${index})">❌</button>
  </li>
`;
  });
}

function removerCarrinho(index) {
  carrinho.splice(index, 1);
  renderCarrinho();
}

function enviarSolicitacao() {
  const necessidade = document.getElementById("necessidade").value;

  if (!necessidade) {
    alert("⚠️ Selecione a necessidade do pedido!");
    return;
  }

  if (carrinho.length === 0) {
    alert("⚠️ O carrinho está vazio!");
    return;
  }

  const pedido = {
    data: new Date().toLocaleString(),
    necessidade: necessidade,
    itens: [...carrinho]
  };

  let historico = JSON.parse(localStorage.getItem("historicoPedidos")) || [];
  historico.push(pedido);

  localStorage.setItem("historicoPedidos", JSON.stringify(historico));

  alert(`📦 Solicitação enviada!\nNecessidade: ${necessidade}`);

  carrinho = [];
  renderCarrinho();
  document.getElementById("necessidade").value = "";
}


