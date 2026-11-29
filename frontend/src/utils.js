export const STATUS_LABEL = {
  PENDENTE: 'Pendente',
  PRIORIDADE_ALTA: 'Prioridade alta',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
};

export const TIPO_ATENDIMENTO_LABEL = {
  REMOTO: 'Remoto',
  PRESENCIAL: 'Presencial',
};

export const TIPO_USUARIO_LABEL = {
  ALUNO: 'Aluno',
  PROFISSIONAL: 'Profissional NUAPE',
  ADMIN: 'Administrador',
};

export function formatarDataHora(iso) {
  if (!iso) return '';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
