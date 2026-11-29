import { Link, useLocation } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import AddCircleOutlined from '@mui/icons-material/AddCircleOutlined';
import AdminPanelSettings from '@mui/icons-material/AdminPanelSettings';
import FactCheck from '@mui/icons-material/FactCheck';
import ListAlt from '@mui/icons-material/ListAlt';
import { useAuth } from '../auth/contexto';

function Opcao({ para, icone, titulo, texto, destaque = false }) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderTop: 4,
        borderTopColor: destaque ? 'secondary.main' : 'primary.main',
        transition: 'box-shadow 0.15s, transform 0.15s',
        '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' },
      }}
    >
      <CardActionArea component={Link} to={para} sx={{ height: '100%' }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 3 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: destaque ? 'var(--amarelo-claro)' : 'primary.light',
              color: destaque ? 'secondary.dark' : 'primary.main',
            }}
          >
            {icone}
          </Box>
          <Typography variant="h6" component="h3" color="primary">
            {titulo}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {texto}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default function Inicio() {
  const { usuario } = useAuth();
  const location = useLocation();
  const mensagem = location.state?.mensagem;
  const profissional = usuario.tipo === 'PROFISSIONAL';
  const admin = usuario.tipo === 'ADMIN';

  return (
    <div className="inicio">
      <Typography variant="h4" component="h2" color="primary" sx={{ fontWeight: 700 }}>
        Olá, {usuario.nome.split(' ')[0]}!
      </Typography>
      <p className="subtitulo">
        {profissional
          ? 'Acompanhe os chamados do NUAPE ou abra um atendimento.'
          : 'Como podemos te ajudar hoje?'}
      </p>

      {mensagem && (
        <Alert severity="success" sx={{ mb: 2, maxWidth: 560 }}>
          {mensagem}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 2.5,
          mt: 3,
        }}
      >
        <Opcao
          para="/solicitar"
          icone={<AddCircleOutlined />}
          titulo="Solicitar atendimento"
          texto="Conte o que está acontecendo e o NUAPE entra em contato."
        />
        <Opcao
          para="/meus"
          icone={<ListAlt />}
          titulo="Meus atendimentos"
          texto="Veja o andamento e o histórico dos seus chamados."
        />
        {admin && (
          <Opcao
            destaque
            para="/usuarios"
            icone={<AdminPanelSettings />}
            titulo="Gestão de usuários"
            texto="Promova contas a Profissional do NUAPE."
          />
        )}
        {profissional && (
          <Opcao
            destaque
            para="/nuape"
            icone={<FactCheck />}
            titulo="Painel NUAPE"
            texto="Atenda, conclua ou cancele os chamados dos alunos."
          />
        )}
      </Box>
    </div>
  );
}
