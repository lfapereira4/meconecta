import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/contexto';

function CampoSenha({ rotulo, valor, aoMudar, autoComplete, placeholder }) {
  const [visivel, setVisivel] = useState(false);

  return (
    <label>
      {rotulo}
      <span className="campo-senha">
        <input
          type={visivel ? 'text' : 'password'}
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
        />
        <button
          type="button"
          className="btn-olho"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {visivel ? 'Ocultar' : 'Mostrar'}
        </button>
      </span>
    </label>
  );
}

export default function Login() {
  const { usuario, sessaoExpirada, entrar, cadastrar } = useAuth();
  const navigate = useNavigate();

  const [aba, setAba] = useState('entrar');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  if (usuario) {
    return <Navigate to="/" replace />;
  }

  function trocarAba(nova) {
    setAba(nova);
    setErro(null);
    setSenha('');
    setConfirmacao('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro(null);

    if (aba === 'cadastro') {
      if (senha.length < 8) {
        setErro('A senha deve ter pelo menos 8 caracteres.');
        return;
      }
      if (senha !== confirmacao) {
        setErro('A confirmação da senha não confere.');
        return;
      }
    }

    setEnviando(true);
    try {
      if (aba === 'entrar') await entrar(email, senha);
      else await cadastrar({ nome, email, senha });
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

      {sessaoExpirada && (
        <p className="aviso">Sua sessão expirou. Entre novamente para continuar.</p>
      )}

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
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              autoComplete="name"
              required
            />
          </label>
        )}
        <label>
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@exemplo.com"
            autoComplete="email"
            required
          />
        </label>

        <CampoSenha
          rotulo="Senha"
          valor={senha}
          aoMudar={setSenha}
          autoComplete={aba === 'entrar' ? 'current-password' : 'new-password'}
          placeholder={aba === 'cadastro' ? 'Mínimo de 8 caracteres' : ''}
        />

        {aba === 'cadastro' && (
          <CampoSenha
            rotulo="Confirmar senha"
            valor={confirmacao}
            aoMudar={setConfirmacao}
            autoComplete="new-password"
          />
        )}

        <button type="submit" disabled={enviando}>
          {enviando ? 'Aguarde...' : aba === 'entrar' ? 'Entrar' : 'Criar conta e entrar'}
        </button>
      </form>

      {erro && <p className="erro">{erro}</p>}

      {aba === 'cadastro' && (
        <p className="nota-login">
          Toda conta nova começa como Aluno. Quem atende pelo NUAPE é promovido pelo administrador.
        </p>
      )}
    </div>
  );
}
