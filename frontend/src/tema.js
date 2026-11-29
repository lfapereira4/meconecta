import { createTheme } from '@mui/material/styles';

// Tema do meConecta: azul institucional + laranja de destaque, com modo claro e escuro.
// O modo (claro, escuro ou "seguir o sistema") é escolhido pelo botão do cabeçalho.
const tema = createTheme({
  cssVariables: { colorSchemeSelector: 'data' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#004a8d', dark: '#00356a', light: '#e8f0f8', contrastText: '#ffffff' },
        secondary: { main: '#f7941d', dark: '#dc7f0a', contrastText: '#2b1a00' },
        success: { main: '#1a7a43' },
        error: { main: '#c0392b' },
        warning: { main: '#a35f00' },
        text: { primary: '#1f2a37', secondary: '#5b6675' },
        background: { default: '#ffffff', paper: '#ffffff' },
        divider: '#d9e0e8',
      },
    },
    dark: {
      palette: {
        primary: { main: '#7fb6ec', dark: '#5a9ad6', light: '#22344a', contrastText: '#0b1520' },
        secondary: { main: '#f7a94a', dark: '#f7941d', contrastText: '#2b1a00' },
        success: { main: '#4cc380' },
        error: { main: '#ff8a7d' },
        warning: { main: '#f5b04c' },
        text: { primary: '#e6ebf1', secondary: '#a9b4c2' },
        background: { default: '#121820', paper: '#1b2430' },
        divider: '#33404f',
      },
    },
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
