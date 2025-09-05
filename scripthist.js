function renderHistorico() {
  const lista = document.getElementById("listaHistorico");
  lista.innerHTML = "";

  let historico = JSON.parse(localStorage.getItem("historicoPedidos")) || [];

  if (historico.length === 0) {
    lista.innerHTML = "<li>⚠️ Nenhum pedido realizado ainda.</li>";
    return;
  }

  historico.forEach((pedido, index) => {
    let itensHTML = pedido.itens.map(i => `${i.nome} (Código: ${i.codigo})`).join(", ");
    lista.innerHTML += `
      <li>
        <b>Pedido ${index + 1}</b> - ${pedido.data} <br>
        <b>Necessidade:</b> ${pedido.necessidade} <br>
        <b>Itens:</b> ${itensHTML}
      </li><hr>
    `;
  });
}
