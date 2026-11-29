import { useEffect, useState } from 'react';
import { listarAgendamentos, concluirAgendamento, cancelarAgendamento } from '../api';
import { useAuth } from '../auth/contexto';
import LinhaDoTempo from '../components/LinhaDoTempo';
import { STATUS_LABEL, TIPO_ATENDIMENTO_LABEL, formatarDataHora } from '../utils';

export default function PainelNuape() {
  const { usuario } = useAuth();
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [versao, setVersao] = useState(0);
  const [abertos, setAbertos] = useState({});

  useEffect(() => {
    let ativo = true;
    listarAgendamentos()
      .then((dados) => {
        if (ativo) setAgendamentos(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar os agendamentos.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [versao]);

  function atualizar() {
    setCarregando(true);
    setErro(null);
    setVersao((v) => v + 1);
  }

  function alternar(id) {
    setAbertos((atual) => ({ ...atual, [id]: !atual[id] }));
  }

  async function handleConcluir(id) {
    const observacoes = window.prompt('Observações da conclusão (opcional):', '') || '';
    try {
      await concluirAgendamento(id, observacoes, usuario.id);
      atualizar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function handleCancelar(id) {
    try {
      await cancelarAgendamento(id, usuario.id);
      atualizar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="card card-larga">
      <div className="cabecalho-painel">
        <h2>Painel do NUAPE</h2>
        <button onClick={atualizar} disabled={carregando}>
          {carregando ? 'Atualizando...' : 'Atualizar'}
        </button>
      </div>

      {erro && <p className="erro">{erro}</p>}

      {!carregando && agendamentos.length === 0 && (
        <p className="subtitulo">Nenhum agendamento por enquanto.</p>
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
            <p className="meta">
              Solicitado por: <strong>{a.usuario?.nome}</strong> ({a.usuario?.email}) ·{' '}
              {formatarDataHora(a.dataCriacao)}
            </p>

            <div className="acoes">
              {a.status === 'PENDENTE' || a.status === 'PRIORIDADE_ALTA' ? (
                <>
                  <button onClick={() => handleConcluir(a.id)}>Concluir</button>
                  <button className="secundario" onClick={() => handleCancelar(a.id)}>
                    Cancelar
                  </button>
                </>
              ) : null}
              <button type="button" className="secundario-neutro" onClick={() => alternar(a.id)}>
                {abertos[a.id] ? 'Ocultar histórico' : 'Ver histórico'}
              </button>
            </div>

            {abertos[a.id] && <LinhaDoTempo key={`${a.id}-${a.status}`} agendamentoId={a.id} />}
          </div>
        ))}
      </div>
    </div>
  );
}
