import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Logout from '@mui/icons-material/Logout';
import Ferramentas from './components/Ferramentas';
import VLibras from './components/VLibras';
import Inicio from './pages/Inicio';
import SolicitarAtendimento from './pages/SolicitarAtendimento';
import MeusAtendimentos from './pages/MeusAtendimentos';
import PainelNuape from './pages/PainelNuape';
import Relatorios from './pages/Relatorios';
import GestaoUsuarios from './pages/GestaoUsuarios';
import Login from './pages/Login';
import AuthProvider from './auth/AuthProvider';
import Protegida from './auth/Protegida';
import { useAuth } from './auth/contexto';
import './App.css';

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
          <img className="logo-senac" src="/logo-senac.webp" alt="Senac" />
          <div className="marca-texto">
            <h1>meConecta</h1>
            <span className="marca-sub">Apoio psicopedagógico NUAPE</span>
          </div>
        </div>

        <div className="topo-direita">
        <Ferramentas />
        {usuario && (
          <nav aria-label="Menu principal">
            <NavLink to="/" end>
              Início
            </NavLink>
            <NavLink to="/solicitar">Solicitar atendimento</NavLink>
            <NavLink to="/meus">Meus atendimentos</NavLink>
            {usuario.tipo === 'PROFISSIONAL' && <NavLink to="/nuape">Painel NUAPE</NavLink>}
            {usuario.tipo === 'PROFISSIONAL' && <NavLink to="/relatorios">Relatórios</NavLink>}
            {usuario.tipo === 'ADMIN' && <NavLink to="/usuarios">Usuários</NavLink>}
            <div className="usuario-chip">
              <Avatar
                aria-hidden="true"
                sx={{ width: 32, height: 32, bgcolor: 'primary.main', color: 'primary.contrastText', fontSize: 15 }}
              >
                {usuario.nome.trim().charAt(0).toUpperCase()}
              </Avatar>
              <span className="usuario-nome">{usuario.nome}</span>
              <Button size="small" variant="outlined" startIcon={<Logout />} onClick={handleSair}>
                Sair
              </Button>
            </div>
          </nav>
        )}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <a className="pular-conteudo" href="#conteudo">
            Pular para o conteúdo
          </a>
          <div className="triangulo" aria-hidden="true" />
          <div className="moldura">
          <Cabecalho />

          <main id="conteudo" tabIndex={-1}>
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
                path="/relatorios"
                element={
                  <Protegida apenas="PROFISSIONAL">
                    <Relatorios />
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
          <VLibras />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
