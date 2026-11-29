import { useEffect, useState } from 'react';
import { alterarTipoUsuario, listarUsuarios } from '../api';
import { useAuth } from '../auth/contexto';
import { TIPO_USUARIO_LABEL } from '../utils';

export default function GestaoUsuarios() {
  const { usuario: logado } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [busca, setBusca] = useState('');
  const [salvandoId, setSalvandoId] = useState(null);

  useEffect(() => {
    let ativo = true;
    listarUsuarios()
      .then((dados) => {
        if (ativo) setUsuarios(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar os usuários.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  async function mudarTipo(alvo, novoTipo) {
    setSalvandoId(alvo.id);
    setErro(null);
    setMensagem(null);
    try {
      const atualizado = await alterarTipoUsuario(alvo.id, novoTipo);
      setUsuarios((lista) => lista.map((u) => (u.id === atualizado.id ? atualizado : u)));
      setMensagem(`${atualizado.nome} agora é ${TIPO_USUARIO_LABEL[atualizado.tipo]}.`);
    } catch (err) {
      setErro(err.message || 'Não foi possível alterar a conta.');
    } finally {
      setSalvandoId(null);
    }
  }

  const termo = busca.trim().toLowerCase();
  const filtrados = usuarios.filter(
    (u) => !termo || u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo),
  );

  return (
    <div className="card card-larga">
      <div className="cabecalho-painel">
        <h2>Gestão de usuários</h2>
        <input
          className="campo-busca"
          type="search"
          placeholder="Buscar por nome ou e-mail"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>
      <p className="subtitulo">
        Todo cadastro começa como Aluno. Promova a conta de quem atende pelo NUAPE a Profissional.
      </p>

      {mensagem && <p className="sucesso">{mensagem}</p>}
      {erro && <p className="erro">{erro}</p>}
      {carregando && <p className="subtitulo">Carregando...</p>}

      {!carregando && filtrados.length === 0 && !erro && (
        <p className="subtitulo">Nenhuma conta encontrada.</p>
      )}

      <div className="tabela-rolagem">
        {filtrados.length > 0 && (
          <table className="tabela-usuarios">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Tipo</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((u) => (
                <tr key={u.id}>
                  <td>{u.nome}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge-tipo tipo-${u.tipo.toLowerCase()}`}>
                      {TIPO_USUARIO_LABEL[u.tipo] || u.tipo}
                    </span>
                  </td>
                  <td>
                    {u.tipo === 'ADMIN' || u.id === logado.id ? (
                      <span className="sem-acao">—</span>
                    ) : u.tipo === 'ALUNO' ? (
                      <button
                        type="button"
                        disabled={salvandoId === u.id}
                        onClick={() => mudarTipo(u, 'PROFISSIONAL')}
                      >
                        Promover a Profissional
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="secundario-neutro"
                        disabled={salvandoId === u.id}
                        onClick={() => mudarTipo(u, 'ALUNO')}
                      >
                        Voltar a Aluno
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
