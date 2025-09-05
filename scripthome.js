function navegar(destino) {
  const rotas = {
    "solicitar": "solicitar.html",
    "historico": "historico.html",
    "camera": "camera.html",    
    "voltar": "homecolaborador.html"
  };

  if (rotas[destino]) {
    window.location.href = rotas[destino];
  }
}

function sair() {
  localStorage.removeItem("perfilSelecionado");
  window.location.href = "index.html";
}
