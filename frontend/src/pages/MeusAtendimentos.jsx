import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarAgendamentosDoUsuario } from '../api';
import { useAuth } from '../auth/contexto';
import LinhaDoTempo from '../components/LinhaDoTempo';
import { STATUS_LABEL, TIPO_ATENDIMENTO_LABEL, formatarDataHora } from '../utils';

export default function MeusAtendimentos() {
  const { usuario } = useAuth();
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [abertos, setAbertos] = useState({});

  useEffect(() => {
    let ativo = true;
    listarAgendamentosDoUsuario(usuario.id)
      .then((dados) => {
        if (ativo) setAgendamentos(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar seus atendimentos.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [usuario.id]);

  function alternar(id) {
    setAbertos((atual) => ({ ...atual, [id]: !atual[id] }));
  }

  return (
    <div className="card card-larga">
      <div className="cabecalho-painel">
        <h2>Meus atendimentos</h2>
        <Link to="/solicitar" className="botao-link">
          Novo atendimento
        </Link>
      </div>

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p className="subtitulo">Carregando...</p>}
      {!carregando && !erro && agendamentos.length === 0 && (
        <p className="subtitulo">Você ainda não abriu nenhum chamado.</p>
      )}

      <div className="lista-agendamentos">
        {agendamentos.map((a) => (
          <div key={a.id} className={`agendamento status-${a.status.toLowerCase()}`}>
            <div className="agendamento-topo">
              <span className="badge">{STATUS_LABEL[a.status] || a.status}</span>
              <span className="tipo">
                {TIPO_ATENDIMENTO_LABEL[a.tipoAtendimento] || a.tipoAtendimento}
              </span>
            </div>
            <p className="descricao">{a.descricaoProblema}</p>
            <p className="meta">Aberto em {formatarDataHora(a.dataCriacao)}</p>

            <button type="button" className="secundario-neutro" onClick={() => alternar(a.id)}>
              {abertos[a.id] ? 'Ocultar histórico' : 'Ver histórico'}
            </button>

            {abertos[a.id] && <LinhaDoTempo agendamentoId={a.id} />}
          </div>
        ))}
      </div>
    </div>
  );
}
