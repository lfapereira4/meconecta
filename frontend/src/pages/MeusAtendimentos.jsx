import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddCircleOutlined from '@mui/icons-material/AddCircleOutlined';
import { listarMeusAgendamentos } from '../api';
import LinhaDoTempo from '../components/LinhaDoTempo';
import StatusChip from '../components/StatusChip';
import { TIPO_ATENDIMENTO_LABEL, formatarDataHora } from '../utils';

const COR_BORDA = {
  PENDENTE: 'warning.main',
  PRIORIDADE_ALTA: 'error.main',
  CONCLUIDO: 'success.main',
  CANCELADO: 'grey.400',
};

export default function MeusAtendimentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [abertos, setAbertos] = useState({});

  useEffect(() => {
    let ativo = true;
    listarMeusAgendamentos()
      .then((dados) => {
        if (ativo) setAgendamentos(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar seus atendimentos.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  function alternar(id) {
    setAbertos((atual) => ({ ...atual, [id]: !atual[id] }));
  }

  return (
    <div className="card card-larga">
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
        <h2>Meus atendimentos</h2>
        <Button component={Link} to="/solicitar" variant="contained" color="secondary" startIcon={<AddCircleOutlined />}>
          Novo atendimento
        </Button>
      </Stack>

      {erro && <Alert severity="error">{erro}</Alert>}
      {carregando && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}
      {!carregando && !erro && agendamentos.length === 0 && (
        <Alert severity="info">Você ainda não abriu nenhum chamado.</Alert>
      )}

      <Stack spacing={2}>
        {agendamentos.map((a) => (
          <Card key={a.id} variant="outlined" sx={{ borderLeft: 5, borderLeftColor: COR_BORDA[a.status] || 'primary.main' }}>
            <CardContent>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <StatusChip status={a.status} />
                <Chip
                  size="small"
                  variant="outlined"
                  label={TIPO_ATENDIMENTO_LABEL[a.tipoAtendimento] || a.tipoAtendimento}
                />
              </Stack>
              <Typography sx={{ mb: 1 }}>{a.descricaoProblema}</Typography>
              <Typography variant="body2" color="text.secondary">
                Aberto em {formatarDataHora(a.dataCriacao)}
              </Typography>

              <Button size="small" variant="outlined" sx={{ mt: 1.5 }} onClick={() => alternar(a.id)}>
                {abertos[a.id] ? 'Ocultar histórico' : 'Ver histórico'}
              </Button>

              <Collapse in={Boolean(abertos[a.id])} unmountOnExit>
                <LinhaDoTempo agendamentoId={a.id} />
              </Collapse>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </div>
  );
}
