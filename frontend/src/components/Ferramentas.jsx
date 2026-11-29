import { useEffect, useState } from 'react';
import { useColorScheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import TextDecrease from '@mui/icons-material/TextDecrease';
import TextIncrease from '@mui/icons-material/TextIncrease';

const CHAVE_FONTE = 'meconecta.fonte';
const MIN = 90;
const MAX = 140;
const PASSO = 10;

function lerFonte() {
  try {
    const salvo = Number(localStorage.getItem(CHAVE_FONTE));
    return salvo >= MIN && salvo <= MAX ? salvo : 100;
  } catch {
    return 100;
  }
}

// Botões do cabeçalho: tema claro/escuro e tamanho da letra
export default function Ferramentas() {
  const { mode, systemMode, setMode } = useColorScheme();
  const [fonte, setFonte] = useState(lerFonte);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fonte}%`;
    try {
      localStorage.setItem(CHAVE_FONTE, String(fonte));
    } catch {
      // sem armazenamento disponível: vale só até recarregar a página
    }
  }, [fonte]);

  if (!mode) return null;

  const escuro = (mode === 'system' ? systemMode : mode) === 'dark';

  return (
    <div className="ferramentas" role="toolbar" aria-label="Ferramentas de acessibilidade">
      <Tooltip title="Diminuir letra">
        <span>
          <IconButton
            size="small"
            aria-label="Diminuir tamanho da letra"
            disabled={fonte <= MIN}
            onClick={() => setFonte((f) => Math.max(MIN, f - PASSO))}
          >
            <TextDecrease />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Aumentar letra">
        <span>
          <IconButton
            size="small"
            aria-label="Aumentar tamanho da letra"
            disabled={fonte >= MAX}
            onClick={() => setFonte((f) => Math.min(MAX, f + PASSO))}
          >
            <TextIncrease />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={escuro ? 'Usar tema claro' : 'Usar tema escuro'}>
        <IconButton
          size="small"
          aria-label={escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
          onClick={() => setMode(escuro ? 'light' : 'dark')}
        >
          {escuro ? <LightModeOutlined /> : <DarkModeOutlined />}
        </IconButton>
      </Tooltip>
    </div>
  );
}
