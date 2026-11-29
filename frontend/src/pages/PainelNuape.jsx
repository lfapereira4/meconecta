import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from 'notistack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import Refresh from '@mui/icons-material/Refresh';
import { listarAgendamentos, concluirAgendamento, cancelarAgendamento } from '../api';
import Campo from '../components/Campo';
import LinhaDoTempo from '../components/LinhaDoTempo';
import StatusChip from '../components/StatusChip';
import { TIPO_ATENDIMENTO_LABEL, formatarDataHora } from '../utils';
import { conclusaoSchema } from '../validacao';

const COR_BORDA = {
  PENDENTE: 'warning.main',
  PRIORIDADE_ALTA: 'error.main',
  CONCLUIDO: 'success.main',
  CANCELADO: 'grey.400',
};

const ABERTOS = ['PENDENTE', 'PRIORIDADE_ALTA'];

function Contador({ titulo, valor, cor }) {
  return (
    <Card variant="outlined" sx={{ borderTop: 4, borderTopColor: cor }}>
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography variant="h4" component="div" sx={{ fontWeight: 700 }}>
          {valor}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {titulo}
        </Typography>
      </CardContent>
    </Card>
  );
}

function DialogoConcluir({ alvo, aoFechar, aoConfirmar }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(conclusaoSchema),
    defaultValues: { observacoes: '' },
  });

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={isSubmitting ? undefined : aoFechar}>
      <form onSubmit={handleSubmit((dados) => aoConfirmar(alvo, dados.observacoes))} noValidate>
        <DialogTitle>Concluir atendimento</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Atendimento de <strong>{alvo.usuario?.nome}</strong>. As observações ficam registradas no
            histórico do chamado.
          </DialogContentText>
          <Campo
            label="Observações da conclusão (opcional)"
            multiline
            minRows={3}
            registro={register('observacoes')}
            erro={errors.observacoes}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={aoFechar} disabled={isSubmitting}>
            Voltar
          </Button>
          <Button type="submit" variant="contained" color="success" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={22} color="inherit" /> : 'Concluir atendimento'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

function DialogoCancelar({ alvo, aoFechar, aoConfirmar }) {
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    setEnviando(true);
    await aoConfirmar(alvo);
  }

  return (
    <Dialog open onClose={enviando ? undefined : aoFechar}>
      <DialogTitle>Cancelar atendimento?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          O chamado de <strong>{alvo.usuario?.nome}</strong> será marcado como cancelado e essa ação
          fica registrada no histórico.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={aoFechar} disabled={enviando}>
          Voltar
        </Button>
        <Button variant="contained" color="error" onClick={confirmar} disabled={enviando}>
          {enviando ? <CircularProgress size={22} color="inherit" /> : 'Cancelar atendimento'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function PainelNuape() {
  const { enqueueSnackbar } = useSnackbar();
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [versao, setVersao] = useState(0);
  const [abertos, setAbertos] = useState({});
  const [filtro, setFiltro] = useState('ABERTOS');
  const [concluindo, setConcluindo] = useState(null);
  const [cancelando, setCancelando] = useState(null);

  useEffect(() => {
    let ativo = true;
    listarAgendamentos()
      .then((dados) => {
        if (ativo) setAgendamentos(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar os agendamentos.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [versao]);

  function atualizar() {
    setCarregando(true);
    setErro(null);
    setVersao((v) => v + 1);
  }

  function alternar(id) {
    setAbertos((atual) => ({ ...atual, [id]: !atual[id] }));
  }

  async function confirmarConclusao(alvo, observacoes) {
    try {
      await concluirAgendamento(alvo.id, observacoes);
      setConcluindo(null);
      enqueueSnackbar('Atendimento concluído com sucesso.', { variant: 'success' });
      atualizar();
    } catch (err) {
      setConcluindo(null);
      setErro(err.message || 'Não foi possível concluir o atendimento.');
    }
  }

  async function confirmarCancelamento(alvo) {
    try {
      await cancelarAgendamento(alvo.id);
      setCancelando(null);
      enqueueSnackbar('Atendimento cancelado.', { variant: 'info' });
      atualizar();
    } catch (err) {
      setCancelando(null);
      setErro(err.message || 'Não foi possível cancelar o atendimento.');
    }
  }

  const contagem = useMemo(() => {
    const c = { PENDENTE: 0, PRIORIDADE_ALTA: 0, CONCLUIDO: 0, CANCELADO: 0 };
    agendamentos.forEach((a) => {
      if (c[a.status] !== undefined) c[a.status] += 1;
    });
    return c;
  }, [agendamentos]);

  const visiveis = agendamentos.filter((a) => {
    if (filtro === 'TODOS') return true;
    if (filtro === 'ABERTOS') return ABERTOS.includes(a.status);
    return a.status === filtro;
  });

  return (
    <div className="card card-larga">
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
        <h2>Painel do NUAPE</h2>
        <Button
          variant="outlined"
          startIcon={carregando ? <CircularProgress size={16} /> : <Refresh />}
          onClick={atualizar}
          disabled={carregando}
        >
          {carregando ? 'Atualizando...' : 'Atualizar'}
        </Button>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 2,
          mb: 3,
        }}
      >
        <Contador titulo="Pendentes" valor={contagem.PENDENTE} cor="warning.main" />
        <Contador titulo="Prioridade alta" valor={contagem.PRIORIDADE_ALTA} cor="error.main" />
        <Contador titulo="Concluídos" valor={contagem.CONCLUIDO} cor="success.main" />
        <Contador titulo="Cancelados" valor={contagem.CANCELADO} cor="grey.400" />
      </Box>

      <Tabs
        value={filtro}
        onChange={(_, v) => setFiltro(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        slotProps={{ indicator: { sx: { height: 3, bgcolor: 'secondary.main' } } }}
      >
        <Tab value="ABERTOS" label="Em aberto" />
        <Tab value="CONCLUIDO" label="Concluídos" />
        <Tab value="CANCELADO" label="Cancelados" />
        <Tab value="TODOS" label="Todos" />
      </Tabs>

      {erro && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {erro}
        </Alert>
      )}

      {!carregando && visiveis.length === 0 && !erro && (
        <Alert severity="info">Nenhum atendimento nesta lista por enquanto.</Alert>
      )}

      <Stack spacing={2}>
        {visiveis.map((a) => (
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
                Solicitado por <strong>{a.usuario?.nome}</strong> ({a.usuario?.email}) ·{' '}
                {formatarDataHora(a.dataCriacao)}
              </Typography>

              <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1, mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                {ABERTOS.includes(a.status) && (
                  <>
                    <Button variant="contained" color="success" size="small" onClick={() => setConcluindo(a)}>
                      Concluir
                    </Button>
                    <Button variant="outlined" color="error" size="small" onClick={() => setCancelando(a)}>
                      Cancelar
                    </Button>
                  </>
                )}
                <Button size="small" variant="outlined" sx={{ ml: 'auto !important' }} onClick={() => alternar(a.id)}>
                  {abertos[a.id] ? 'Ocultar histórico' : 'Ver histórico'}
                </Button>
              </Stack>

              <Collapse in={Boolean(abertos[a.id])} unmountOnExit>
                <LinhaDoTempo key={`${a.id}-${a.status}`} agendamentoId={a.id} />
              </Collapse>
            </CardContent>
          </Card>
        ))}
      </Stack>

      {concluindo && (
        <DialogoConcluir alvo={concluindo} aoFechar={() => setConcluindo(null)} aoConfirmar={confirmarConclusao} />
      )}
      {cancelando && (
        <DialogoCancelar alvo={cancelando} aoFechar={() => setCancelando(null)} aoConfirmar={confirmarCancelamento} />
      )}
    </div>
  );
}
