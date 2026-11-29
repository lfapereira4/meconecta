import Chip from '@mui/material/Chip';
import { STATUS_LABEL } from '../utils';

const COR = {
  PENDENTE: 'warning',
  PRIORIDADE_ALTA: 'error',
  CONCLUIDO: 'success',
  CANCELADO: 'default',
};

export default function StatusChip({ status }) {
  return <Chip size="small" color={COR[status] || 'default'} label={STATUS_LABEL[status] || status} />;
}
