import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Search from '@mui/icons-material/Search';
import { alterarTipoUsuario, listarUsuarios } from '../api';
import { useAuth } from '../auth/contexto';
import { TIPO_USUARIO_LABEL } from '../utils';

const COR_TIPO = { ALUNO: 'primary', PROFISSIONAL: 'success', ADMIN: 'warning' };

export default function GestaoUsuarios() {
  const { usuario: logado } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [busca, setBusca] = useState('');
  const [salvandoId, setSalvandoId] = useState(null);

  useEffect(() => {
    let ativo = true;
    listarUsuarios()
      .then((dados) => {
        if (ativo) setUsuarios(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar os usuários.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  async function mudarTipo(alvo, novoTipo) {
    setSalvandoId(alvo.id);
    setErro(null);
    setMensagem(null);
    try {
      const atualizado = await alterarTipoUsuario(alvo.id, novoTipo);
      setUsuarios((lista) => lista.map((u) => (u.id === atualizado.id ? atualizado : u)));
      setMensagem(`${atualizado.nome} agora é ${TIPO_USUARIO_LABEL[atualizado.tipo]}.`);
    } catch (err) {
      setErro(err.message || 'Não foi possível alterar a conta.');
    } finally {
      setSalvandoId(null);
    }
  }

  const termo = busca.trim().toLowerCase();
  const filtrados = usuarios.filter(
    (u) => !termo || u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo),
  );

  return (
    <div className="card card-larga">
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
        <h2>Gestão de usuários</h2>
        <TextField
          type="search"
          placeholder="Buscar por nome ou e-mail"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          sx={{ minWidth: { xs: '100%', sm: 280 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Stack>
      <p className="subtitulo">
        Todo cadastro começa como Aluno. Promova a conta de quem atende pelo NUAPE a Profissional.
      </p>

      {mensagem && (
        <Alert severity="success" onClose={() => setMensagem(null)} sx={{ mb: 2 }}>
          {mensagem}
        </Alert>
      )}
      {erro && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {erro}
        </Alert>
      )}
      {carregando && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}
      {!carregando && filtrados.length === 0 && !erro && (
        <Alert severity="info">Nenhuma conta encontrada.</Alert>
      )}

      {filtrados.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.light' }}>
                <TableCell sx={{ fontWeight: 700 }}>Nome</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>E-mail</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Tipo</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Ação
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>{u.nome}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      color={COR_TIPO[u.tipo] || 'default'}
                      variant={u.tipo === 'ALUNO' ? 'outlined' : 'filled'}
                      label={TIPO_USUARIO_LABEL[u.tipo] || u.tipo}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {u.tipo === 'ADMIN' || u.id === logado.id ? (
                      '—'
                    ) : u.tipo === 'ALUNO' ? (
                      <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        disabled={salvandoId === u.id}
                        onClick={() => mudarTipo(u, 'PROFISSIONAL')}
                      >
                        Promover a Profissional
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={salvandoId === u.id}
                        onClick={() => mudarTipo(u, 'ALUNO')}
                      >
                        Voltar a Aluno
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </div>
  );
}
