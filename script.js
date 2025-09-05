document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const codigo = document.getElementById("codigo").value;
  const senha = document.getElementById("senha").value;
  const loginMessage = document.getElementById("loginMessage");

  const usuarios = {
    "12345": { senha: "123", perfil: "Fulano" },
    "54321": { senha: "321", perfil: "Cicrano" },
    "11111": { senha: "000", perfil: "Beltrano" }
  };

  if (usuarios[codigo] && usuarios[codigo].senha === senha) {
    loginMessage.style.color = "#4dff88"; // Verde
    loginMessage.textContent = `Login bem-sucedido! Bem-vindo ${usuarios[codigo].perfil}.`;

    setTimeout(() => {
      window.location.href = `${usuarios[codigo].perfil.toLowerCase()}.html`;
    }, 1500);

  } else {
    loginMessage.style.color = "#ff4d4d"; // Vermelho
    loginMessage.textContent = "Código ou senha inválidos!";
  }
});
