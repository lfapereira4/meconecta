import { createTheme } from '@mui/material/styles';

// Tema do meConecta: azul institucional + laranja de destaque
const tema = createTheme({
  palette: {
    primary: { main: '#004a8d', dark: '#00356a', light: '#e8f0f8', contrastText: '#ffffff' },
    secondary: { main: '#f7941d', dark: '#dc7f0a', contrastText: '#2b1a00' },
    success: { main: '#1f8a4c' },
    error: { main: '#c0392b' },
    warning: { main: '#dc7f0a' },
    text: { primary: '#1f2a37', secondary: '#5b6675' },
    background: { default: '#ffffff', paper: '#ffffff' },
    divider: '#d9e0e8',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif",
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
  },
});

export default tema;
