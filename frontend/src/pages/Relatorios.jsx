import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useColorScheme, useTheme } from '@mui/material/styles';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import Download from '@mui/icons-material/Download';
import { listarAgendamentos } from '../api';
import StatusChip from '../components/StatusChip';
import { STATUS_LABEL, TIPO_ATENDIMENTO_LABEL, formatarDataHora } from '../utils';

const PERIODOS = [
  { valor: 'TUDO', rotulo: 'Todo o período' },
  { valor: '7', rotulo: 'Últimos 7 dias' },
  { valor: '30', rotulo: 'Últimos 30 dias' },
  { valor: 'MES', rotulo: 'Este mês' },
];

const STATUS_ORDEM = ['PENDENTE', 'PRIORIDADE_ALTA', 'CONCLUIDO', 'CANCELADO'];
const TIPOS_ORDEM = ['PRESENCIAL', 'REMOTO'];

function inicioDoPeriodo(periodo) {
  const agora = new Date();
  if (periodo === 'MES') return new Date(agora.getFullYear(), agora.getMonth(), 1);
  if (periodo === '7' || periodo === '30') {
    return new Date(agora.getTime() - Number(periodo) * 24 * 60 * 60 * 1000);
  }
  return null;
}

function formatarDuracao(ms) {
  if (ms == null) return '—';
  const minutos = Math.round(ms / 60000);
  if (minutos < 60) return `${minutos} min`;
  const horas = minutos / 60;
  if (horas < 48) return `${horas.toFixed(1).replace('.', ',')} h`;
  return `${(horas / 24).toFixed(1).replace('.', ',')} dias`;
}

function csvCelula(valor) {
  const texto = String(valor ?? '').replace(/\r?\n/g, ' ');
  return `"${texto.replace(/"/g, '""')}"`;
}

function baixarCsv(linhas) {
  const cabecalho = ['Código', 'Situação', 'Tipo', 'Solicitante', 'E-mail', 'Aberto em', 'Concluído em', 'Descrição'];
  const corpo = linhas.map((a) => [
    a.id,
    STATUS_LABEL[a.status] || a.status,
    TIPO_ATENDIMENTO_LABEL[a.tipoAtendimento] || a.tipoAtendimento,
    a.usuario?.nome,
    a.usuario?.email,
    formatarDataHora(a.dataCriacao),
    a.dataConclusao ? formatarDataHora(a.dataConclusao) : '',
    a.descricaoProblema,
  ]);
  // Ponto e vírgula + BOM: o Excel em português abre com as colunas e os acentos certos.
  const texto = [cabecalho, ...corpo].map((l) => l.map(csvCelula).join(';')).join('\r\n');
  const blob = new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'relatorio-atendimentos.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function Resumo({ titulo, valor, detalhe, cor }) {
  return (
    <Card variant="outlined" sx={{ borderTop: 4, borderTopColor: cor }}>
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography variant="h4" component="div" sx={{ fontWeight: 700 }}>
          {valor}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {titulo}
        </Typography>
        {detalhe && (
          <Typography variant="caption" color="text.secondary">
            {detalhe}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

function useCoresStatus() {
  const theme = useTheme();
  const { colorScheme } = useColorScheme();
  const p = (theme.colorSchemes[colorScheme] || theme.colorSchemes.light).palette;
  return {
    PENDENTE: p.warning.main,
    PRIORIDADE_ALTA: p.error.main,
    CONCLUIDO: p.success.main,
    CANCELADO: p.grey[500],
    tipo: p.primary.main,
  };
}

function GraficoSituacao({ porStatus, total }) {
  const cores = useCoresStatus();
  const dados = STATUS_ORDEM.map((s) => ({
    id: s,
    label: STATUS_LABEL[s],
    value: porStatus[s],
    color: cores[s],
  }));
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
          Por situação
        </Typography>
        {total === 0 ? (
          <Typography color="text.secondary">Sem dados no período.</Typography>
        ) : (
          <PieChart
            height={240}
            series={[{ data: dados, innerRadius: 55, outerRadius: 100, paddingAngle: 2, cornerRadius: 4 }]}
            hideLegend={false}
          />
        )}
      </CardContent>
    </Card>
  );
}

function GraficoTipo({ porTipo, total }) {
  const cores = useCoresStatus();
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
          Por tipo de atendimento
        </Typography>
        {total === 0 ? (
          <Typography color="text.secondary">Sem dados no período.</Typography>
        ) : (
          <BarChart
            height={240}
            xAxis={[{ scaleType: 'band', data: TIPOS_ORDEM.map((t) => TIPO_ATENDIMENTO_LABEL[t]) }]}
            yAxis={[{ min: 0, tickMinStep: 1 }]}
            series={[{ data: TIPOS_ORDEM.map((t) => porTipo[t]), label: 'Atendimentos', color: cores.tipo }]}
            hideLegend
          />
        )}
      </CardContent>
    </Card>
  );
}
export default function Relatorios() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [periodo, setPeriodo] = useState('TUDO');
  const [situacao, setSituacao] = useState('TODAS');
  const [tipo, setTipo] = useState('TODOS');

  useEffect(() => {
    let ativo = true;
    listarAgendamentos()
      .then((dados) => {
        if (ativo) setAgendamentos(dados);
      })
      .catch((err) => {
        if (ativo) setErro(err.message || 'Não foi possível carregar os dados do relatório.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  // Período e tipo valem para os totais; a situação filtra só a tabela detalhada.
  const doPeriodo = useMemo(() => {
    const inicio = inicioDoPeriodo(periodo);
    return agendamentos.filter((a) => {
      if (inicio && new Date(a.dataCriacao) < inicio) return false;
      if (tipo !== 'TODOS' && a.tipoAtendimento !== tipo) return false;
      return true;
    });
  }, [agendamentos, periodo, tipo]);

  const porStatus = useMemo(() => {
    const c = { PENDENTE: 0, PRIORIDADE_ALTA: 0, CONCLUIDO: 0, CANCELADO: 0 };
    doPeriodo.forEach((a) => {
      if (c[a.status] !== undefined) c[a.status] += 1;
    });
    return c;
  }, [doPeriodo]);

  const porTipo = useMemo(() => {
    const c = { PRESENCIAL: 0, REMOTO: 0 };
    doPeriodo.forEach((a) => {
      if (c[a.tipoAtendimento] !== undefined) c[a.tipoAtendimento] += 1;
    });
    return c;
  }, [doPeriodo]);

  const total = doPeriodo.length;
  const emAberto = porStatus.PENDENTE + porStatus.PRIORIDADE_ALTA;
  const encerrados = porStatus.CONCLUIDO + porStatus.CANCELADO;

  const tempoMedio = useMemo(() => {
    const duracoes = doPeriodo
      .filter((a) => a.status === 'CONCLUIDO' && a.dataConclusao)
      .map((a) => new Date(a.dataConclusao) - new Date(a.dataCriacao))
      .filter((ms) => ms >= 0);
    if (duracoes.length === 0) return null;
    return duracoes.reduce((soma, ms) => soma + ms, 0) / duracoes.length;
  }, [doPeriodo]);

  const linhas = useMemo(
    () =>
      doPeriodo
        .filter((a) => situacao === 'TODAS' || a.status === situacao)
        .sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao)),
    [doPeriodo, situacao],
  );

  const taxaConclusao = encerrados ? Math.round((porStatus.CONCLUIDO / encerrados) * 100) : null;

  return (
    <div className="card card-larga">
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}
      >
        <h2>Relatórios de atendimentos</h2>
        <Button
          variant="contained"
          startIcon={<Download />}
          onClick={() => baixarCsv(linhas)}
          disabled={carregando || linhas.length === 0}
        >
          Baixar CSV
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField select label="Período" value={periodo} onChange={(e) => setPeriodo(e.target.value)} sx={{ minWidth: 200 }}>
          {PERIODOS.map((p) => (
            <MenuItem key={p.valor} value={p.valor}>
              {p.rotulo}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label="Tipo de atendimento" value={tipo} onChange={(e) => setTipo(e.target.value)} sx={{ minWidth: 200 }}>
          <MenuItem value="TODOS">Todos</MenuItem>
          {TIPOS_ORDEM.map((t) => (
            <MenuItem key={t} value={t}>
              {TIPO_ATENDIMENTO_LABEL[t]}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {erro && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {erro}
        </Alert>
      )}

      {carregando ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Carregando relatório" />
        </Box>
      ) : (
        !erro && (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 2,
                mb: 3,
              }}
            >
              <Resumo titulo="Total de atendimentos" valor={total} cor="primary.main" />
              <Resumo titulo="Em aberto" valor={emAberto} detalhe="pendentes + prioridade alta" cor="warning.main" />
              <Resumo
                titulo="Concluídos"
                valor={porStatus.CONCLUIDO}
                detalhe={taxaConclusao == null ? 'sem encerrados ainda' : `${taxaConclusao}% dos encerrados`}
                cor="success.main"
              />
              <Resumo titulo="Tempo médio até concluir" valor={formatarDuracao(tempoMedio)} cor="secondary.main" />
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 2,
                mb: 3,
              }}
            >
              <GraficoSituacao porStatus={porStatus} total={total} />
              <GraficoTipo porTipo={porTipo} total={total} />
            </Box>

            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}
            >
              <Typography variant="h6" component="h3">
                Detalhamento ({linhas.length})
              </Typography>
              <TextField
                select
                size="small"
                label="Situação"
                value={situacao}
                onChange={(e) => setSituacao(e.target.value)}
                sx={{ minWidth: 190 }}
              >
                <MenuItem value="TODAS">Todas</MenuItem>
                {STATUS_ORDEM.map((s) => (
                  <MenuItem key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            {linhas.length === 0 ? (
              <Alert severity="info">Nenhum atendimento encontrado com esses filtros.</Alert>
            ) : (
              <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}>
                <Table size="small" aria-label="Detalhamento dos atendimentos">
                  <TableHead>
                    <TableRow>
                      <TableCell>Aberto em</TableCell>
                      <TableCell>Solicitante</TableCell>
                      <TableCell>Tipo</TableCell>
                      <TableCell>Situação</TableCell>
                      <TableCell>Concluído em</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {linhas.map((a) => (
                      <TableRow key={a.id} hover>
                        <TableCell>{formatarDataHora(a.dataCriacao)}</TableCell>
                        <TableCell>{a.usuario?.nome}</TableCell>
                        <TableCell>{TIPO_ATENDIMENTO_LABEL[a.tipoAtendimento] || a.tipoAtendimento}</TableCell>
                        <TableCell>
                          <StatusChip status={a.status} />
                        </TableCell>
                        <TableCell>{a.dataConclusao ? formatarDataHora(a.dataConclusao) : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )
      )}
    </div>
  );
}
