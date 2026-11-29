import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { SnackbarProvider } from 'notistack'
import './index.css'
import App from './App.jsx'
import tema from './tema.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={tema}>
      <CssBaseline />
      <SnackbarProvider
        maxSnack={3}
        autoHideDuration={4500}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <App />
      </SnackbarProvider>
    </ThemeProvider>
  </StrictMode>,
)
