import React from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import Chat from './components/Chat';
import theme from './theme';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Chat />
    </ThemeProvider>
  );
}

export default App;
