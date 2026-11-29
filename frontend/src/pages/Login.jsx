import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/contexto';

export default function Login() {
  const { usuario, entrar, cadastrar } = useAuth();
  const navigate = useNavigate();

  const [aba, setAba] = useState('entrar');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [tipo, setTipo] = useState('ALUNO');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  if (usuario) {
    return <Navigate to="/" replace />;
  }

  function trocarAba(nova) {
    setAba(nova);
    setErro(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      if (aba === 'entrar') await entrar(email);
      else await cadastrar({ nome, email, tipo });
      navigate('/', { replace: true });
    } catch (err) {
      setErro(err.message || 'Não foi possível continuar.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="card login-card">
      <h2>Bem-vindo ao meConecta</h2>
      <p className="subtitulo">
        Peça apoio psicopedagógico ao NUAPE de forma simples e acompanhe seu atendimento.
      </p>

      <div className="abas" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={aba === 'entrar'}
          className={aba === 'entrar' ? 'aba ativa' : 'aba'}
          onClick={() => trocarAba('entrar')}
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={aba === 'cadastro'}
          className={aba === 'cadastro' ? 'aba ativa' : 'aba'}
          onClick={() => trocarAba('cadastro')}
        >
          Criar conta
        </button>
      </div>

      <form onSubmit={handleSubmit} className="form">
        {aba === 'cadastro' && (
          <label>
            Nome completo
            <input value={nome} onChange={(e) => setNome(e.target.value)} required />
          </label>
        )}
        <label>
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@exemplo.com"
            required
          />
        </label>
        {aba === 'cadastro' && (
          <label>
            Você é
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="ALUNO">Aluno</option>
              <option value="PROFISSIONAL">Profissional do NUAPE</option>
            </select>
          </label>
        )}

        <button type="submit" disabled={enviando}>
          {enviando ? 'Aguarde...' : aba === 'entrar' ? 'Entrar' : 'Criar conta e entrar'}
        </button>
      </form>

      {erro && <p className="erro">{erro}</p>}

      <p className="nota-login">
        Versão de demonstração: o acesso é feito apenas pelo e-mail, sem senha.
      </p>
    </div>
  );
}
