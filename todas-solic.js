// todas-solic.js
function $(id) { return document.getElementById(id); }

let DETALHE_ABERTO_ID = null;
let msgTimer = null;

function getEmissoresSafe() {
  if (typeof EMISSORES !== "undefined" && Array.isArray(EMISSORES)) return EMISSORES;
  if (Array.isArray(window.EMISSORES)) return window.EMISSORES;
  return [];
}

function escapeHtml(s) {
  return (s ?? "").toString()
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function fmtDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("pt-BR");
}

function badge(status) {
  if (status === "Aprovado") return `<span class="badge badge-ok">${escapeHtml(status)}</span>`;
  if (status === "Recusado") return `<span class="badge badge-bad">${escapeHtml(status)}</span>`;
  return `<span class="badge badge-warn">${escapeHtml(status || "Pendente")}</span>`;
}

/** ✅ mensagem que some sozinha (não fica como “status de atualização”) */
function setMsg(text, kind = "info", ttlMs = 2200) {
  const box = $("msg");

  // limpa timer anterior
  if (msgTimer) {
    clearTimeout(msgTimer);
    msgTimer = null;
  }

  box.textContent = text || "";
  box.classList.toggle("show", !!text);

  if (!text) return;

  if (kind === "ok") box.style.borderColor = "rgba(46,204,113,.35)";
  else if (kind === "bad") box.style.borderColor = "rgba(255,107,107,.35)";
  else box.style.borderColor = "var(--soft-border)";

  // auto-hide
  msgTimer = setTimeout(() => {
    box.classList.remove("show");
    box.textContent = "";
    msgTimer = null;
  }, ttlMs);
}

function fillFiltroEmissor() {
  const sel = $("filtroEmissor");
  sel.innerHTML = "";

  const optAll = document.createElement("option");
  optAll.value = "__TODOS__";
  optAll.textContent = "Todos";
  sel.appendChild(optAll);

  getEmissoresSafe().forEach(nome => {
    const opt = document.createElement("option");
    opt.value = nome;
    opt.textContent = nome;
    sel.appendChild(opt);
  });
}

function applyFilters(all) {
  const emissor = $("filtroEmissor").value;
  const status = $("filtroStatus").value;
  const busca = ($("busca").value || "").toLowerCase().trim();

  return all.filter(s => {
    const st = (s.status || "Pendente").trim();

    if (emissor !== "__TODOS__" && s.emissor !== emissor) return false;
    if (status !== "__TODOS__" && st !== status) return false;

    if (busca) {
      const hay = [
        s.id, s.emissor, s.hotelNome, s.endereco,
        s.telefone, s.cnpj, s.codigoBenner,
        s.paisTipo, st, s.observacoes
      ].join(" ").toLowerCase();
      if (!hay.includes(busca)) return false;
    }
    return true;
  });
}

function renderTabela(rows) {
  const tbody = $("tabela").querySelector("tbody");
  tbody.innerHTML = "";
  $("vazio").classList.toggle("hidden", rows.length !== 0);

  for (const s of rows) {
    const bennerVal = (s.codigoBenner || "").trim();
    const statusVal = (s.status || "Pendente").trim();

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="cell-expand">
        <button class="expand-btn" data-action="ver" data-id="${escapeHtml(s.id)}" title="Exibir detalhes" type="button">+</button>
      </td>
      <td class="cell-date">${escapeHtml(fmtDateTime(s.createdAt))}</td>
      <td class="cell-tight">${escapeHtml(s.emissor || "")}</td>
      <td class="cell-hotel">${escapeHtml(s.hotelNome || "")}</td>
      <td class="cell-tight">${escapeHtml(s.paisTipo || "")}</td>
      <td class="cell-cnpj">${escapeHtml(s.cnpj || "—")}</td>

      <td class="cell-benner">
        <input
          class="inline-input inline-input--benner"
          type="text"
          inputmode="numeric"
          placeholder="—"
          value="${escapeHtml(bennerVal)}"
          data-action="benner"
          data-id="${escapeHtml(s.id)}"
        />
      </td>

      <td class="cell-status">${badge(statusVal)}</td>
    `;
    tbody.appendChild(tr);
  }
}

function openDetalhes(s) {
  DETALHE_ABERTO_ID = s.id;

  const wrap = $("detalhes");
  const grid = $("detalhesGrid");

  // força aparecer
  wrap.style.display = "";
  wrap.classList.remove("hidden");

  const items = [
    ["ID", s.id],
    ["Emissor", s.emissor],
    ["Status", s.status || "Pendente"],
    ["Tipo", s.paisTipo],
    ["Hotel", s.hotelNome],
    ["Endereço", s.endereco],
    ["Telefone", s.telefone || "—"],
    ["CNPJ", s.cnpj || "—"],
    ["Código Benner", s.codigoBenner || "—"],
    ["Observações", s.observacoes || "—"],
    ["Criado em", fmtDateTime(s.createdAt)],
    ["Atualizado em", fmtDateTime(s.updatedAt)]
  ];

  grid.innerHTML = items.map(([k, v]) => `
    <div class="detail">
      <div class="k">${escapeHtml(k)}</div>
      <div class="v">${escapeHtml(v ?? "")}</div>
    </div>
  `).join("");

  // ações de backoffice no final
  const actions = document.createElement("div");
  actions.className = "details-actions";
  actions.innerHTML = `
    <button class="btn btn-primary" id="btnConcluirCadastro" type="button">✅ Concluir cadastro</button>
    <button class="btn btn-ghost danger" id="btnNegarCadastro" type="button">⛔ Negar cadastro</button>
    <button class="btn btn-ghost danger" id="btnExcluirSolic" type="button">🗑 Excluir solicitação</button>
  `;
  grid.appendChild(actions);

  $("btnConcluirCadastro").addEventListener("click", () => {
    updateSolicitacao(DETALHE_ABERTO_ID, { status: "Aprovado" });
    setMsg("Cadastro concluído ✅ (Status: Aprovado)", "ok");
    refresh();
    const novo = getSolicitacoes().find(x => x.id === DETALHE_ABERTO_ID);
    if (novo) openDetalhes(novo);
  });

  $("btnNegarCadastro").addEventListener("click", () => {
    updateSolicitacao(DETALHE_ABERTO_ID, { status: "Recusado" });
    setMsg("Cadastro negado ⛔ (Status: Recusado)", "bad");
    refresh();
    const novo = getSolicitacoes().find(x => x.id === DETALHE_ABERTO_ID);
    if (novo) openDetalhes(novo);
  });

  $("btnExcluirSolic").addEventListener("click", () => {
    if (!confirm(`Excluir a solicitação ${DETALHE_ABERTO_ID}?`)) return;
    deleteSolicitacao(DETALHE_ABERTO_ID);
    closeDetalhes();
    refresh();
    setMsg("Solicitação excluída.", "ok");
  });
}

function closeDetalhes() {
  DETALHE_ABERTO_ID = null;

  const wrap = $("detalhes");
  const grid = $("detalhesGrid");

  // zera conteúdo
  grid.innerHTML = "";

  // força esconder (mesmo se CSS estiver brigando)
  wrap.classList.add("hidden");
  wrap.style.display = "none";
}

function exportJSON() {
  const all = getSolicitacoes();
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "solicitacoes-hoteis.json";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
  setMsg("Exportado com sucesso ✅", "ok");
}

function refresh() {
  const all = getSolicitacoes();
  const filtered = applyFilters(all);
  renderTabela(filtered);

  // ✅ se não tem detalhe aberto, garante que a seção fique escondida
  if (!DETALHE_ABERTO_ID) closeDetalhes();
}

function saveBenner(id, value) {
  const codigoBenner = (value || "").trim();
  updateSolicitacao(id, { codigoBenner });
  setMsg("Código Benner salvo ✅", "ok");

  if (DETALHE_ABERTO_ID === id) {
    const novo = getSolicitacoes().find(x => x.id === id);
    if (novo) openDetalhes(novo);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // ✅ garante que começa SEM detalhes e SEM msg
  closeDetalhes();
  setMsg("");

  fillFiltroEmissor();
  refresh();

  $("filtroEmissor").addEventListener("change", refresh);
  $("filtroStatus").addEventListener("change", refresh);
  $("busca").addEventListener("input", refresh);

  $("btnFecharDetalhes").addEventListener("click", closeDetalhes);
  $("btnExportar").addEventListener("click", exportJSON);

  $("btnLimparTudo").addEventListener("click", () => {
    if (!confirm("Tem certeza que deseja apagar TODAS as solicitações?")) return;
    clearAllSolicitacoes();
    closeDetalhes();
    refresh();
    setMsg("Todas as solicitações foram apagadas.", "ok");
  });

  // click no + abre detalhes
  $("tabela").addEventListener("click", (e) => {
    const verBtn = e.target.closest("[data-action='ver']");
    if (!verBtn) return;

    const id = verBtn.getAttribute("data-id");
    const all = getSolicitacoes();
    const s = all.find(x => x.id === id);
    if (!s) return;

    openDetalhes(s);
  });

  // Benner: salva ao sair do campo
  $("tabela").addEventListener("blur", (e) => {
    const inp = e.target.closest("input[data-action='benner']");
    if (!inp) return;

    const id = inp.getAttribute("data-id");
    saveBenner(id, inp.value);
  }, true);

  // Benner: salva com Enter
  $("tabela").addEventListener("keydown", (e) => {
    const inp = e.target.closest("input[data-action='benner']");
    if (!inp) return;

    if (e.key === "Enter") {
      e.preventDefault();
      inp.blur();
    }
  });
});