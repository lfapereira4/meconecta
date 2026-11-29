import { useState } from 'react';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

// Campo de texto do Material UI ligado ao React Hook Form (register)
export default function Campo({ registro, erro, senha = false, ...resto }) {
  const [visivel, setVisivel] = useState(false);
  const { ref, ...props } = registro;

  return (
    <TextField
      {...props}
      inputRef={ref}
      error={Boolean(erro)}
      helperText={erro?.message}
      fullWidth
      type={senha ? (visivel ? 'text' : 'password') : resto.type}
      slotProps={{
        input: senha
          ? {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={() => setVisivel((v) => !v)}
                    aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {visivel ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }
          : undefined,
      }}
      {...resto}
    />
  );
}
