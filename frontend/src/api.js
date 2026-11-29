const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const CHAVE_TOKEN = 'meconecta.token';

let aoExpirar = null;

// O AuthProvider registra aqui o que fazer quando a API responde 401 (sessão expirada).
export function definirAoExpirar(funcao) {
  aoExpirar = funcao;
}

export function lerToken() {
  try {
    return localStorage.getItem(CHAVE_TOKEN);
  } catch {
    return null;
  }
}

export function salvarToken(token) {
  try {
    if (token) localStorage.setItem(CHAVE_TOKEN, token);
    else localStorage.removeItem(CHAVE_TOKEN);
  } catch {
    // sem armazenamento disponível: a sessão vale só até recarregar a página
  }
}

async function tratarResposta(res) {
  if (!res.ok) {
    let mensagem = `Erro ${res.status}`;
    try {
      const corpo = await res.json();
      mensagem = corpo.message || corpo.error || mensagem;
    } catch {
      // resposta sem corpo JSON, mantem mensagem padrao
    }
    throw new Error(mensagem);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function requisicao(caminho, { metodo = 'GET', corpo, autenticada = true } = {}) {
  const headers = {};
  if (corpo !== undefined) headers['Content-Type'] = 'application/json';

  const token = lerToken();
  if (autenticada && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${caminho}`, {
    method: metodo,
    headers,
    body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
  });

  if (res.status === 401 && autenticada && token && aoExpirar) {
    aoExpirar();
  }
  return tratarResposta(res);
}

// ---------- Conta ----------
export function apiLogin(email, senha) {
  return requisicao('/auth/login', { metodo: 'POST', corpo: { email, senha }, autenticada: false });
}

export function apiCadastro(nome, email, senha) {
  return requisicao('/auth/cadastro', {
    metodo: 'POST',
    corpo: { nome, email, senha },
    autenticada: false,
  });
}

export function buscarMeuUsuario() {
  return requisicao('/auth/me');
}

// ---------- Administração de usuários ----------
export function listarUsuarios() {
  return requisicao('/usuarios');
}

export function alterarTipoUsuario(id, tipo) {
  return requisicao(`/usuarios/${id}/tipo`, { metodo: 'PUT', corpo: { tipo } });
}

// ---------- Atendimentos ----------
export function criarAgendamento(agendamento) {
  return requisicao('/agendamentos', { metodo: 'POST', corpo: agendamento });
}

export function listarAgendamentos() {
  return requisicao('/agendamentos/listar');
}

export function listarMeusAgendamentos() {
  return requisicao('/agendamentos/meus');
}

export function buscarHistorico(agendamentoId) {
  return requisicao(`/agendamentos/${agendamentoId}/historico`);
}

export function concluirAgendamento(id, observacoesConclusao) {
  return requisicao(`/agendamentos/${id}/concluir`, {
    metodo: 'POST',
    corpo: { observacoesConclusao },
  });
}

export function cancelarAgendamento(id) {
  return requisicao(`/agendamentos/${id}/cancelar`, { metodo: 'POST', corpo: {} });
}
