import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/contexto';

export default function Inicio() {
  const { usuario } = useAuth();
  const location = useLocation();
  const mensagem = location.state?.mensagem;
  const profissional = usuario.tipo === 'PROFISSIONAL';
  const admin = usuario.tipo === 'ADMIN';

  return (
    <div className="inicio">
      <h2 className="inicio-titulo">Olá, {usuario.nome.split(' ')[0]}!</h2>
      <p className="subtitulo">
        {profissional
          ? 'Acompanhe os chamados do NUAPE ou abra um atendimento.'
          : 'Como podemos te ajudar hoje?'}
      </p>

      {mensagem && <p className="sucesso inicio-aviso">{mensagem}</p>}

      <div className="cards-inicio">
        <Link to="/solicitar" className="cartao-opcao">
          <span className="cartao-icone">+</span>
          <strong>Solicitar atendimento</strong>
          <span>Conte o que está acontecendo e o NUAPE entra em contato.</span>
        </Link>

        <Link to="/meus" className="cartao-opcao">
          <span className="cartao-icone">≡</span>
          <strong>Meus atendimentos</strong>
          <span>Veja o andamento e o histórico dos seus chamados.</span>
        </Link>

        {admin && (
          <Link to="/usuarios" className="cartao-opcao cartao-destaque">
            <span className="cartao-icone">★</span>
            <strong>Gestão de usuários</strong>
            <span>Promova contas a Profissional do NUAPE.</span>
          </Link>
        )}

        {profissional && (
          <Link to="/nuape" className="cartao-opcao cartao-destaque">
            <span className="cartao-icone">✓</span>
            <strong>Painel NUAPE</strong>
            <span>Atenda, conclua ou cancele os chamados dos alunos.</span>
          </Link>
        )}
      </div>
    </div>
  );
}
