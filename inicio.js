// inicio.js
function fmtDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("pt-BR");
}

function refreshHome() {
  const all = getSolicitacoes();

  const total = all.length;
  const pend = all.filter(s => s.status === "Pendente").length;
  const apr = all.filter(s => s.status === "Aprovado").length;

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiPendentes").textContent = pend;
  document.getElementById("kpiAprovadas").textContent = apr;

  const last = all[0]?.updatedAt || all[0]?.createdAt;
  document.getElementById("lastUpdated").textContent =
    total ? `Última atualização: ${fmtDateTime(last)}` : "Sem solicitações ainda";
}

document.addEventListener("DOMContentLoaded", refreshHome);