// nova-solic.js
function $(id) { return document.getElementById(id); }

function setMsg(text, kind = "info") {
  const box = $("msg");
  box.textContent = text || "";
  box.classList.toggle("show", !!text);

  if (kind === "ok") box.style.borderColor = "rgba(46,204,113,.35)";
  else if (kind === "bad") box.style.borderColor = "rgba(255,107,107,.35)";
  else box.style.borderColor = "rgba(34,48,79,.85)";
}

function getEmissoresSafe() {
  // funciona com EMISSORES global OU window.EMISSORES
  if (typeof EMISSORES !== "undefined" && Array.isArray(EMISSORES)) return EMISSORES;
  if (Array.isArray(window.EMISSORES)) return window.EMISSORES;
  return [];
}

function fillEmissoresSelect() {
  const sel = $("emissor");
  sel.innerHTML = "";

  const opt0 = document.createElement("option");
  opt0.value = "";
  opt0.textContent = "Selecione…";
  opt0.disabled = true;
  opt0.selected = true;
  sel.appendChild(opt0);

  getEmissoresSafe().forEach(nome => {
    const opt = document.createElement("option");
    opt.value = nome;
    opt.textContent = nome;
    sel.appendChild(opt);
  });
}

function applyCnpjRule() {
  const pais = $("paisTipo").value;
  const cnpj = $("cnpj");
  const label = $("cnpjObrigatorio");

  const nacional = pais === "Nacional";
  cnpj.required = nacional;
  label.textContent = nacional ? "(obrigatório)" : "(opcional)";
}

function cleanForm() {
  $("formSolic").reset();
  setMsg("");

  $("cnpj").required = false;
  $("cnpjObrigatorio").textContent = "(opcional)";

  // mantém aviso do benner
  $("codigoBenner").value = "Será preenchido pelo Backoffice";

  const emissor = $("emissor");
  if (emissor && emissor.options.length) emissor.selectedIndex = 0;
}

function validateBusinessRules() {
  const pais = $("paisTipo").value;
  const cnpj = $("cnpj").value.trim();

  if (pais === "Nacional" && !cnpj) {
    setMsg("Para País = Nacional, o CNPJ é obrigatório.", "bad");
    $("cnpj").focus();
    return false;
  }
  return true;
}

function buildSolicFromForm() {
  return {
    id: makeId(),
    createdAt: nowISO(),
    updatedAt: nowISO(),

    emissor: $("emissor").value,
    paisTipo: $("paisTipo").value,
    status: $("status").value,

    hotelNome: $("hotelNome").value.trim(),
    endereco: $("endereco").value.trim(),
    telefone: $("telefone").value.trim(),
    cnpj: $("cnpj").value.trim(),

    // Backoffice preenche depois
    codigoBenner: "",

    observacoes: $("observacoes").value.trim(),
  };
}

document.addEventListener("DOMContentLoaded", () => {
  fillEmissoresSelect();
  applyCnpjRule();

  $("paisTipo").addEventListener("change", applyCnpjRule);

  $("btnLimpar").addEventListener("click", () => {
    cleanForm();
    setMsg("Formulário limpo.", "ok");
  });

  $("formSolic").addEventListener("submit", (e) => {
    e.preventDefault();
    setMsg("");

    if (!e.target.checkValidity()) {
      setMsg("Revise os campos obrigatórios.", "bad");
      return;
    }
    if (!validateBusinessRules()) return;

    addSolicitacao(buildSolicFromForm());

    setMsg("Solicitação salva com sucesso! ✅", "ok");
    cleanForm();
  });
});