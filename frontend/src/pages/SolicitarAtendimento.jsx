import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { criarAgendamento } from '../api';
import { useAuth } from '../auth/contexto';

export default function SolicitarAtendimento() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [descricaoProblema, setDescricaoProblema] = useState('');
  const [tipoAtendimento, setTipoAtendimento] = useState('REMOTO');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);

    try {
      await criarAgendamento({
        descricaoProblema,
        tipoAtendimento,
        usuarioId: usuario.id,
      });

      navigate('/', {
        state: { mensagem: 'Solicitação enviada com sucesso! O NUAPE vai analisar seu pedido.' },
      });
    } catch (err) {
      setErro(err.message || 'Não foi possível enviar sua solicitação.');
      setEnviando(false);
    }
  }

  return (
    <div className="card">
      <h2>Solicitar atendimento</h2>
      <p className="subtitulo">
        Conte pra gente o que está acontecendo. O NUAPE vai analisar e entrar em contato.
      </p>

      <form onSubmit={handleSubmit} className="form">
        <div className="dados-usuario">
          <span className="dados-rotulo">Solicitando como</span>
          <strong>{usuario.nome}</strong>
          <span className="dados-email">{usuario.email}</span>
        </div>

        <fieldset>
          <legend>Sobre o atendimento</legend>
          <label>
            Descreva o problema
            <textarea
              value={descricaoProblema}
              onChange={(e) => setDescricaoProblema(e.target.value)}
              rows={5}
              required
            />
          </label>
          <label>
            Tipo de atendimento
            <select
              value={tipoAtendimento}
              onChange={(e) => setTipoAtendimento(e.target.value)}
            >
              <option value="REMOTO">Remoto</option>
              <option value="PRESENCIAL">Presencial</option>
            </select>
          </label>
        </fieldset>

        <button type="submit" disabled={enviando}>
          {enviando ? 'Enviando...' : 'Enviar solicitação'}
        </button>
      </form>

      {erro && <p className="erro">{erro}</p>}
    </div>
  );
}
