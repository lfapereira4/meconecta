const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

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

function postJson(url, corpo) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
}

export async function buscarUsuarioPorEmail(email) {
  const res = await fetch(`${BASE_URL}/usuarios/buscar?email=${encodeURIComponent(email)}`);
  if (res.status === 404) return null;
  return tratarResposta(res);
}

export async function criarUsuario(usuario) {
  return tratarResposta(await postJson(`${BASE_URL}/usuarios`, usuario));
}

export async function criarAgendamento(agendamento) {
  return tratarResposta(await postJson(`${BASE_URL}/agendamentos`, agendamento));
}

export async function listarAgendamentos() {
  const res = await fetch(`${BASE_URL}/agendamentos/listar`);
  return tratarResposta(res);
}

export async function listarAgendamentosDoUsuario(usuarioId) {
  const res = await fetch(`${BASE_URL}/agendamentos/usuario/${usuarioId}`);
  return tratarResposta(res);
}

export async function buscarHistorico(agendamentoId) {
  const res = await fetch(`${BASE_URL}/agendamentos/${agendamentoId}/historico`);
  return tratarResposta(res);
}

export async function concluirAgendamento(id, observacoesConclusao, responsavelId) {
  return tratarResposta(
    await postJson(`${BASE_URL}/agendamentos/${id}/concluir`, {
      observacoesConclusao,
      responsavelId,
    }),
  );
}

export async function cancelarAgendamento(id, responsavelId) {
  return tratarResposta(await postJson(`${BASE_URL}/agendamentos/${id}/cancelar`, { responsavelId }));
}
