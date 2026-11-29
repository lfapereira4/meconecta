import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from 'notistack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { criarAgendamento } from '../api';
import { useAuth } from '../auth/contexto';
import Campo from '../components/Campo';
import { solicitacaoSchema } from '../validacao';

export default function SolicitarAtendimento() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [erro, setErro] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(solicitacaoSchema),
    mode: 'onTouched',
    defaultValues: { descricaoProblema: '', tipoAtendimento: 'REMOTO' },
  });

  const tamanho = useWatch({ control, name: 'descricaoProblema' })?.length || 0;

  async function enviar(dados) {
    setErro(null);
    try {
      await criarAgendamento({
        descricaoProblema: dados.descricaoProblema.trim(),
        tipoAtendimento: dados.tipoAtendimento,
      });
      enqueueSnackbar('Solicitação enviada! O NUAPE vai analisar seu pedido.', { variant: 'success' });
      navigate('/');
    } catch (err) {
      setErro(err.message || 'Não foi possível enviar sua solicitação.');
    }
  }

  return (
    <div className="card">
      <h2>Solicitar atendimento</h2>
      <p className="subtitulo">
        Conte pra gente o que está acontecendo. O NUAPE vai analisar e entrar em contato.
      </p>

      <Stack component="form" spacing={3} onSubmit={handleSubmit(enviar)} noValidate>
        <Box className="dados-usuario">
          <span className="dados-rotulo">Solicitando como</span>
          <strong>{usuario.nome}</strong>
          <span className="dados-email">{usuario.email}</span>
        </Box>

        <Campo
          label="Descreva o problema"
          multiline
          minRows={5}
          registro={register('descricaoProblema')}
          erro={errors.descricaoProblema}
        />
        <Typography variant="caption" color="text.secondary" sx={{ mt: '-16px !important', textAlign: 'right' }}>
          {tamanho}/2000
        </Typography>

        <Controller
          name="tipoAtendimento"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Tipo de atendimento" fullWidth>
              <MenuItem value="REMOTO">Remoto</MenuItem>
              <MenuItem value="PRESENCIAL">Presencial</MenuItem>
            </TextField>
          )}
        />

        <Button type="submit" variant="contained" color="secondary" size="large" disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Enviar solicitação'}
        </Button>

        {erro && <Alert severity="error">{erro}</Alert>}
      </Stack>
    </div>
  );
}
