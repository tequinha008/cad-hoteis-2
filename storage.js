// storage.js
const STORAGE_KEY = "cad_hoteis_v2_solicitacoes";

function _readArray() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function _writeArray(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

function makeId() {
  // id estável o suficiente para uso local
  return "SOL-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function nowISO() {
  return new Date().toISOString();
}

function getSolicitacoes() {
  // mais recentes primeiro
  return _readArray().sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

function addSolicitacao(obj) {
  const arr = _readArray();
  arr.push(obj);
  _writeArray(arr);
  return obj;
}

function updateSolicitacao(id, patch) {
  const arr = _readArray();
  const idx = arr.findIndex(s => s.id === id);
  if (idx === -1) return null;

  arr[idx] = {
    ...arr[idx],
    ...patch,
    updatedAt: nowISO()
  };

  _writeArray(arr);
  return arr[idx];
}

function deleteSolicitacao(id) {
  const arr = _readArray();
  const next = arr.filter(s => s.id !== id);
  _writeArray(next);
  return true;
}

function clearAllSolicitacoes() {
  _writeArray([]);
}