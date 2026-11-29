import { Navigate } from 'react-router-dom';
import { useAuth } from './contexto';

// "apenas" aceita um tipo ('PROFISSIONAL') ou uma lista (['ADMIN', 'PROFISSIONAL']).
export default function Protegida({ apenas, children }) {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  const permitidos = apenas ? [].concat(apenas) : null;
  if (permitidos && !permitidos.includes(usuario.tipo)) {
    return (
      <div className="card">
        <h2>Acesso restrito</h2>
        <p className="subtitulo">Você não tem permissão para acessar esta área.</p>
      </div>
    );
  }

  return children;
}
