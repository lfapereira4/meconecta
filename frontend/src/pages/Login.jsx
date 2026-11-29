import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useAuth } from '../auth/contexto';
import Campo from '../components/Campo';
import { cadastroSchema, loginSchema } from '../validacao';

function FormEntrar() {
  const { entrar } = useAuth();
  const navigate = useNavigate();
  const [erro, setErro] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), mode: 'onTouched' });

  async function enviar({ email, senha }) {
    setErro(null);
    try {
      await entrar(email, senha);
      navigate('/', { replace: true });
    } catch (err) {
      setErro(err.message || 'Não foi possível entrar.');
    }
  }

  return (
    <Stack component="form" spacing={2.5} onSubmit={handleSubmit(enviar)} noValidate>
      <Campo
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="seuemail@exemplo.com"
        registro={register('email')}
        erro={errors.email}
      />
      <Campo
        label="Senha"
        senha
        autoComplete="current-password"
        registro={register('senha')}
        erro={errors.senha}
      />
      <Button type="submit" variant="contained" color="secondary" size="large" disabled={isSubmitting}>
        {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Entrar'}
      </Button>
      {erro && <Alert severity="error">{erro}</Alert>}
    </Stack>
  );
}

function FormCadastro() {
  const { cadastrar } = useAuth();
  const navigate = useNavigate();
  const [erro, setErro] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(cadastroSchema), mode: 'onTouched' });

  async function enviar({ nome, email, senha }) {
    setErro(null);
    try {
      await cadastrar({ nome, email, senha });
      navigate('/', { replace: true });
    } catch (err) {
      setErro(err.message || 'Não foi possível criar a conta.');
    }
  }

  return (
    <Stack component="form" spacing={2.5} onSubmit={handleSubmit(enviar)} noValidate>
      <Campo
        label="Nome completo"
        autoComplete="name"
        registro={register('nome')}
        erro={errors.nome}
      />
      <Campo
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="seuemail@exemplo.com"
        registro={register('email')}
        erro={errors.email}
      />
      <Campo
        label="Senha"
        senha
        autoComplete="new-password"
        placeholder="Mínimo de 8 caracteres"
        registro={register('senha')}
        erro={errors.senha}
      />
      <Campo
        label="Confirmar senha"
        senha
        autoComplete="new-password"
        registro={register('confirmacao')}
        erro={errors.confirmacao}
      />
      <Button type="submit" variant="contained" color="secondary" size="large" disabled={isSubmitting}>
        {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Criar conta e entrar'}
      </Button>
      {erro && <Alert severity="error">{erro}</Alert>}
      <Alert severity="info" icon={false}>
        Toda conta nova começa como Aluno. Quem atende pelo NUAPE é promovido pelo administrador.
      </Alert>
    </Stack>
  );
}

export default function Login() {
  const { usuario, sessaoExpirada } = useAuth();
  const [aba, setAba] = useState('entrar');

  if (usuario) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="card login-card">
      <h2>Bem-vindo ao meConecta</h2>
      <p className="subtitulo">
        Peça apoio psicopedagógico ao NUAPE de forma simples e acompanhe seu atendimento.
      </p>

      {sessaoExpirada && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Sua sessão expirou. Entre novamente para continuar.
        </Alert>
      )}

      <Tabs
        value={aba}
        onChange={(_, valor) => setAba(valor)}
        variant="fullWidth"
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        slotProps={{ indicator: { sx: { height: 3, bgcolor: 'secondary.main' } } }}
      >
        <Tab value="entrar" label="Entrar" />
        <Tab value="cadastro" label="Criar conta" />
      </Tabs>

      {aba === 'entrar' ? <FormEntrar /> : <FormCadastro />}
    </div>
  );
}
