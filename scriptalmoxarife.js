const LS_SOLIC = "solicitacoesPendentes"; 
const LS_ESTOQUE = "estoquePecas";        
const LS_HIST = "historicoMov";             
seed();

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function formatItens(itens){
  return itens.map(i => `${i.nome} (cod. ${i.codigo}${i.qtd ? `, qtd ${i.qtd}` : ""})`).join(", ");
}

function now() {
  return new Date().toLocaleString();
}

$$(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    $$(".tab").forEach(b => b.classList.remove("active"));
    $$(".panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.getAttribute("data-target");
    document.querySelector(target).classList.add("active");
  });
});

function renderSolicitacoes() {
  const tbody = $("#tbodySolicitacoes");
  const vazio = $("#solicitacoesVazias");
  const solicitacoes = load(LS_SOLIC, []);

  tbody.innerHTML = "";
  if (!solicitacoes.length) {
    vazio.style.display = "block";
    return;
  }
  vazio.style.display = "none";

  solicitacoes.forEach((sol, idx) => {
    const tr = document.createElement("tr");
    const itens = sol.itens?.map(i => `<span class="item-pill">${i.nome} (x${i.qtd ?? 1})</span>`).join(" ") || "-";
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>${sol.data || "-"}</td>
      <td><span class="badge">${sol.necessidade || "-"}</span></td>
      <td>${itens}</td>
      <td>
        <button data-idx="${idx}" class="btn-aprovar">Aprovar</button>
        <button data-idx="${idx}" class="danger btn-reprovar" style="margin-left:6px">Reprovar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  $$(".btn-aprovar").forEach(b => b.onclick = () => processarSolicitacao(+b.dataset.idx, true));
  $$(".btn-reprovar").forEach(b => b.onclick = () => processarSolicitacao(+b.dataset.idx, false));
}

function renderEstoque(filter="") {
  const tbody = $("#tbodyEstoque");
  const estoque = load(LS_ESTOQUE, []);
  const termo = filter.trim().toLowerCase();

  tbody.innerHTML = "";
  estoque
    .filter(p => !termo || p.codigo.toLowerCase().includes(termo) || p.nome.toLowerCase().includes(termo))
    .forEach(p => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.codigo}</td>
        <td>${p.nome}</td>
        <td>${p.quantidade}</td>
        <td>${p.localizacao || "-"}</td>
      `;
      tbody.appendChild(tr);
    });
}

function renderHistorico() {
  const tbody = $("#tbodyHistorico");
  const hist = load(LS_HIST, []);
  tbody.innerHTML = "";

  if (!hist.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="4" class="muted">Sem movimentações.</td>`;
    tbody.appendChild(tr);
    return;
  }

  hist.slice().reverse().forEach(h => {
    const tr = document.createElement("tr");
    const detalhes = h.tipo === "entrada"
      ? `+${h.qtd} de ${h.nome} (cod. ${h.codigo})`
      : (h.tipo === "saida_manual"
          ? `-${h.qtd} de ${h.nome} (cod. ${h.codigo}). Motivo: ${h.motivo || "-"}`
          : `Solicitação "${h.necessidade}" — Itens: ${formatItens(h.itens||[])}`);
    tr.innerHTML = `
      <td>${h.data}</td>
      <td><span class="badge">${h.tipoLabel || h.tipo}</span></td>
      <td>${h.descricao || "-"}</td>
      <td>${detalhes}</td>
    `;
    tbody.appendChild(tr);
  });
}

function processarSolicitacao(index, aprovar) {
  const solicitacoes = load(LS_SOLIC, []);
  const sol = solicitacoes[index];
  if (!sol) return;

  if (aprovar) {
    let estoque = load(LS_ESTOQUE, []);
    for (const it of sol.itens || []) {
      const qtd = it.qtd ? Number(it.qtd) : 1;
      const pos = estoque.findIndex(p => p.codigo === it.codigo);
      if (pos < 0) {
        alert(`Peça não encontrada no estoque: ${it.codigo}`);
        return;
      }
      if (Number(estoque[pos].quantidade) < qtd) {
        alert(`Estoque insuficiente para ${it.nome} (cod. ${it.codigo}). Disponível: ${estoque[pos].quantidade}, solicitado: ${qtd}`);
        return;
      }
    }

    for (const it of sol.itens || []) {
      const qtd = it.qtd ? Number(it.qtd) : 1;
      const pos = estoque.findIndex(p => p.codigo === it.codigo);
      estoque[pos].quantidade = Number(estoque[pos].quantidade) - qtd;
    }
    save(LS_ESTOQUE, estoque);


    const hist = load(LS_HIST, []);
    hist.push({
      data: now(),
      tipo: "saida_solicitacao",
      tipoLabel: "Saída (Solicitação)",
      descricao: `Solicitação aprovada`,
      necessidade: sol.necessidade,
      itens: sol.itens
    });
    save(LS_HIST, hist);
  } else {

    const hist = load(LS_HIST, []);
    hist.push({
      data: now(),
      tipo: "solicitacao_reprovada",
      tipoLabel: "Solicitação Reprovada",
      descricao: `Solicitação reprovada`,
      necessidade: sol.necessidade,
      itens: sol.itens
    });
    save(LS_HIST, hist);
  }

  solicitacoes.splice(index, 1);
  save(LS_SOLIC, solicitacoes);

  renderSolicitacoes();
  renderEstoque($("#buscaEstoque").value);
  renderHistorico();
}

$("#btnInserir").addEventListener("click", () => {
  const codigo = $("#novoCodigo").value.trim();
  const nome = $("#novoNome").value.trim();
  const qtd = Number($("#novoQtd").value);
  const loc = $("#novoLocal").value.trim();
  const msg = $("#msgInserir");

  if (!codigo || !nome || isNaN(qtd) || qtd < 0) {
    msg.textContent = "Preencha Código, Nome e Quantidade (>=0).";
    return;
  }

  let estoque = load(LS_ESTOQUE, []);
  const idx = estoque.findIndex(p => p.codigo === codigo);
  if (idx >= 0) {
    estoque[idx].quantidade = Number(estoque[idx].quantidade) + qtd;
    if (loc) estoque[idx].localizacao = loc;
  } else {
    estoque.push({ codigo, nome, quantidade: qtd, localizacao: loc });
  }
  save(LS_ESTOQUE, estoque);

  const hist = load(LS_HIST, []);
  hist.push({
    data: now(),
    tipo: "entrada",
    tipoLabel: "Entrada",
    descricao: "Inserção/Reposição de estoque",
    codigo, nome, qtd
  });
  save(LS_HIST, hist);

  $("#novoCodigo").value = "";
  $("#novoNome").value = "";
  $("#novoQtd").value = "";
  $("#novoLocal").value = "";
  msg.textContent = "Peça inserida/atualizada com sucesso.";
  renderEstoque($("#buscaEstoque").value);
  renderHistorico();
});

$("#btnBaixaManual").addEventListener("click", () => {
  const codigo = $("#saidaCodigo").value.trim();
  const qtd = Number($("#saidaQtd").value);
  const obs = $("#saidaObs").value.trim();
  const msg = $("#msgSaida");

  if (!codigo || isNaN(qtd) || qtd <= 0) {
    msg.textContent = "Informe o código e a quantidade (>0).";
    return;
  }

  let estoque = load(LS_ESTOQUE, []);
  const idx = estoque.findIndex(p => p.codigo === codigo);
  if (idx < 0) { msg.textContent = "Peça não encontrada no estoque."; return; }
  if (Number(estoque[idx].quantidade) < qtd) {
    msg.textContent = `Quantidade insuficiente. Disponível: ${estoque[idx].quantidade}.`;
    return;
  }

  estoque[idx].quantidade = Number(estoque[idx].quantidade) - qtd;
  save(LS_ESTOQUE, estoque);

  const hist = load(LS_HIST, []);
  hist.push({
    data: now(),
    tipo: "saida_manual",
    tipoLabel: "Saída (Manual)",
    descricao: "Baixa manual de peça",
    codigo,
    nome: estoque[idx].nome,
    qtd,
    motivo: obs
  });
  save(LS_HIST, hist);

  $("#saidaCodigo").value = "";
  $("#saidaQtd").value = "";
  $("#saidaObs").value = "";
  msg.textContent = "Baixa registrada.";
  renderEstoque($("#buscaEstoque").value);
  renderHistorico();
});

$("#btnBuscarEstoque").addEventListener("click", () => {
  renderEstoque($("#buscaEstoque").value);
});
$("#buscaEstoque").addEventListener("input", (e)=> renderEstoque(e.target.value));

$("#btnLimparHistorico").addEventListener("click", () => {
  if (!confirm("Tem certeza que deseja limpar o histórico de movimentações?")) return;
  save(LS_HIST, []);
  renderHistorico();
});

renderSolicitacoes();
renderEstoque();
renderHistorico();

function seed(){
  if (!localStorage.getItem(LS_ESTOQUE)) {
    const estoquePecas = [
      { codigo: "123", nome: "Parafuso 8mm", quantidade: 40, localizacao: "A-1" },
      { codigo: "456", nome: "Porca 10mm", quantidade: 25, localizacao: "A-2" },
      { codigo: "789", nome: "Arruela 12mm", quantidade: 60, localizacao: "A-3" },
    ];
    save(LS_ESTOQUE, estoquePecas);
  }
  if (!localStorage.getItem(LS_SOLIC)) {
    const solicitacoes = [
      {
        data: now(),
        necessidade: "Parada emergencial",
        itens: [
          { codigo: "123", nome: "Parafuso 8mm", qtd: 2 },
          { codigo: "456", nome: "Porca 10mm", qtd: 1 }
        ]
      }
    ];
    save(LS_SOLIC, solicitacoes);
  }
  if (!localStorage.getItem(LS_HIST)) {
    save(LS_HIST, []);
  }
}

$("#btnSair").addEventListener("click", () => {
  window.location.href = "index.html";
});


