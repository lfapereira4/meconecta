import { useState } from 'react';
import { AuthContext } from './contexto';
import { buscarUsuarioPorEmail, criarUsuario } from '../api';

const CHAVE = 'meconecta.usuario';

function lerSalvo() {
  try {
    const texto = localStorage.getItem(CHAVE);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

function salvar(usuario) {
  try {
    if (usuario) localStorage.setItem(CHAVE, JSON.stringify(usuario));
    else localStorage.removeItem(CHAVE);
  } catch {
    // sem armazenamento disponível: a sessão vale só até recarregar a página
  }
}

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(lerSalvo);

  function definir(novo) {
    setUsuario(novo);
    salvar(novo);
  }

  async function entrar(email) {
    const encontrado = await buscarUsuarioPorEmail(email.trim());
    if (!encontrado) {
      throw new Error('Não encontramos uma conta com esse e-mail. Crie uma conta para continuar.');
    }
    definir(encontrado);
    return encontrado;
  }

  async function cadastrar({ nome, email, tipo }) {
    const existente = await buscarUsuarioPorEmail(email.trim());
    if (existente) {
      throw new Error('Já existe uma conta com esse e-mail. Use a aba Entrar.');
    }
    const criado = await criarUsuario({ nome: nome.trim(), email: email.trim(), tipo });
    definir(criado);
    return criado;
  }

  function sair() {
    definir(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, cadastrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}
