import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { buscarHistorico } from '../api';
import { STATUS_LABEL, formatarDataHora } from '../utils';

const TITULO_EVENTO = {
  CRIADO: 'Chamado aberto',
  CONCLUIDO: 'Atendimento concluído',
  CANCELADO: 'Atendimento cancelado',
};

const ROTULO_TIPO = {
  ALUNO: 'Aluno',
  PROFISSIONAL: 'Profissional NUAPE',
  ADMIN: 'Administrador',
};

export default function LinhaDoTempo({ agendamentoId }) {
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let ativo = true;
    buscarHistorico(agendamentoId)
      .then((dados) => {
        if (ativo) setEventos(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar o histórico.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [agendamentoId]);

  if (carregando) {
    return (
      <Box sx={{ py: 2 }}>
        <CircularProgress size={22} />
      </Box>
    );
  }
  if (erro) return <Alert severity="error" sx={{ mt: 2 }}>{erro}</Alert>;
  if (eventos.length === 0) return <p className="historico-aviso">Sem registros ainda.</p>;

  return (
    <ol className="linha-tempo">
      {eventos.map((e) => (
        <li key={e.id} className={`evento evento-${e.evento.toLowerCase()}`}>
          <div className="evento-topo">
            <strong>{TITULO_EVENTO[e.evento] || e.evento}</strong>
            <span className="evento-data">{formatarDataHora(e.dataRegistro)}</span>
          </div>
          {e.statusAnterior && e.statusNovo && (
            <p className="evento-status">
              {STATUS_LABEL[e.statusAnterior] || e.statusAnterior}
              {' → '}
              {STATUS_LABEL[e.statusNovo] || e.statusNovo}
            </p>
          )}
          {e.observacao && <p className="evento-obs">{e.observacao}</p>}
          <p className="evento-quem">
            {e.responsavel
              ? `Por ${e.responsavel.nome} (${ROTULO_TIPO[e.responsavel.tipo] || e.responsavel.tipo})`
              : 'Registro automático'}
          </p>
        </li>
      ))}
    </ol>
  );
}
