document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const codigo = document.getElementById("codigo").value;
  const senha = document.getElementById("senha").value;
  const loginMessage = document.getElementById("loginMessage");

  const usuarios = {
    "12345": { senha: "123", perfil: "Colaborador" },
    "54321": { senha: "321", perfil: "Almoxarife" },
    "11111": { senha: "000", perfil: "Administrador" }
  };

  if (usuarios[codigo] && usuarios[codigo].senha === senha) {
    const perfil = usuarios[codigo].perfil;
    loginMessage.style.color = "#4dff88";
    loginMessage.textContent = `Login bem-sucedido! Bem-vindo ${perfil}.`;

    const rotas = {
      "Colaborador": "homecolaborador.html",
      "Almoxarife": "homealmoxarife.html",
      "Administrador": "homeadmin.html"
    };
  
    setTimeout(() => {
      window.location.href = rotas[perfil];
    }, 1500);

  } else {
    loginMessage.style.color = "#ff4d4d";
    loginMessage.textContent = "Código ou senha inválidos!";
  }
});
