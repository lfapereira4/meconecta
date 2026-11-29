import { Navigate } from 'react-router-dom';
import { useAuth } from './contexto';

export default function Protegida({ apenas, children }) {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (apenas && usuario.tipo !== apenas) {
    return (
      <div className="card">
        <h2>Acesso restrito</h2>
        <p className="subtitulo">
          Esta área é exclusiva para profissionais do NUAPE. Você está logado como aluno.
        </p>
      </div>
    );
  }

  return children;
}
