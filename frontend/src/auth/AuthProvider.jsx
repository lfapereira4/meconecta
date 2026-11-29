import { useEffect, useState } from 'react';
import { AuthContext } from './contexto';
import {
  apiCadastro,
  apiLogin,
  buscarMeuUsuario,
  definirAoExpirar,
  lerToken,
  salvarToken,
} from '../api';

const CHAVE_USUARIO = 'meconecta.usuario';

function lerUsuarioSalvo() {
  try {
    if (!lerToken()) return null;
    const texto = localStorage.getItem(CHAVE_USUARIO);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

function salvarUsuario(usuario) {
  try {
    if (usuario) localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
    else localStorage.removeItem(CHAVE_USUARIO);
  } catch {
    // sem armazenamento disponível: a sessão vale só até recarregar a página
  }
}

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(lerUsuarioSalvo);
  const [sessaoExpirada, setSessaoExpirada] = useState(false);

  function iniciarSessao({ token, usuario: novo }) {
    salvarToken(token);
    salvarUsuario(novo);
    setUsuario(novo);
    setSessaoExpirada(false);
  }

  function encerrarSessao() {
    salvarToken(null);
    salvarUsuario(null);
    setUsuario(null);
  }

  // Quando a API recusa o token (venceu ou é inválido), volta para o login com um aviso.
  useEffect(() => {
    definirAoExpirar(() => {
      encerrarSessao();
      setSessaoExpirada(true);
    });
    return () => definirAoExpirar(null);
  }, []);

  // Ao abrir o site, atualiza os dados da conta (ex.: se o administrador promoveu o usuário).
  useEffect(() => {
    if (!lerToken()) return;
    buscarMeuUsuario()
      .then((atual) => {
        salvarUsuario(atual);
        setUsuario(atual);
      })
      .catch(() => {
        // 401 já é tratado por definirAoExpirar; outros erros mantêm a sessão como está
      });
  }, []);

  async function entrar(email, senha) {
    iniciarSessao(await apiLogin(email, senha));
  }

  async function cadastrar({ nome, email, senha }) {
    iniciarSessao(await apiCadastro(nome, email, senha));
  }

  function sair() {
    encerrarSessao();
  }

  return (
    <AuthContext.Provider
      value={{ usuario, sessaoExpirada, entrar, cadastrar, sair }}
    >
      {children}
    </AuthContext.Provider>
  );
}
