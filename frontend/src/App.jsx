import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import Inicio from './pages/Inicio';
import SolicitarAtendimento from './pages/SolicitarAtendimento';
import MeusAtendimentos from './pages/MeusAtendimentos';
import PainelNuape from './pages/PainelNuape';
import GestaoUsuarios from './pages/GestaoUsuarios';
import Login from './pages/Login';
import AuthProvider from './auth/AuthProvider';
import Protegida from './auth/Protegida';
import { useAuth } from './auth/contexto';
import './App.css';

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#ffffff" />
      <path
        d="M15 31 L24 17 L33 31"
        fill="none"
        stroke="#004a8d"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="31" r="4.5" fill="#f7941d" />
      <circle cx="33" cy="31" r="4.5" fill="#f7941d" />
      <circle cx="24" cy="17" r="4.5" fill="#004a8d" />
    </svg>
  );
}

function Cabecalho() {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();

  function handleSair() {
    sair();
    navigate('/login');
  }

  return (
    <header className="topo">
      <div className="topo-conteudo">
        <div className="marca">
          <Logo />
          <div>
            <h1>meConecta</h1>
            <span className="marca-sub">Apoio psicopedagógico NUAPE</span>
          </div>
        </div>

        {usuario && (
          <nav>
            <NavLink to="/" end>
              Início
            </NavLink>
            <NavLink to="/solicitar">Solicitar atendimento</NavLink>
            <NavLink to="/meus">Meus atendimentos</NavLink>
            {usuario.tipo === 'PROFISSIONAL' && <NavLink to="/nuape">Painel NUAPE</NavLink>}
            {usuario.tipo === 'ADMIN' && <NavLink to="/usuarios">Usuários</NavLink>}
            <div className="usuario-chip">
              <span className="usuario-nome">{usuario.nome}</span>
              <button type="button" className="btn-sair" onClick={handleSair}>
                Sair
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <Cabecalho />

          <main>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <Protegida>
                    <Inicio />
                  </Protegida>
                }
              />
              <Route
                path="/solicitar"
                element={
                  <Protegida>
                    <SolicitarAtendimento />
                  </Protegida>
                }
              />
              <Route
                path="/meus"
                element={
                  <Protegida>
                    <MeusAtendimentos />
                  </Protegida>
                }
              />
              <Route
                path="/nuape"
                element={
                  <Protegida apenas="PROFISSIONAL">
                    <PainelNuape />
                  </Protegida>
                }
              />
              <Route
                path="/usuarios"
                element={
                  <Protegida apenas="ADMIN">
                    <GestaoUsuarios />
                  </Protegida>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="rodape">
            meConecta · Projeto acadêmico · Faculdade SENAC
          </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
