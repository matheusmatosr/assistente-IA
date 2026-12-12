import React, { useState, useEffect, useRef } from 'react';
import { Alert, Box, Button, IconButton, Snackbar, Tooltip, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import Message, { BotAvatar } from './Message';
import SendMessageForm from './SendMessageForm';
import { sendMessageToOllama, checkServerStatus } from '../services/ollamaService';

const STATUS = {
  ready: { label: 'Online', color: 'success.main' },
  loading: { label: 'Conectando...', color: 'warning.main' },
  error: { label: 'Sem conexão', color: 'error.main' },
};

const SUGGESTIONS = [
  'Explique o que é uma API REST',
  'Qual a diferença entre let e const?',
  'Crie uma função que valida e-mail',
  'Me dê ideias de projetos com React',
];

const COLUMN = { width: '100%', maxWidth: 820, mx: 'auto', px: { xs: 2, sm: 3 } };

const TypingIndicator = () => (
  <Box component="li" role="status" aria-label="A IA está pensando" sx={{ display: 'flex', gap: 1.5 }}>
    <BotAvatar />
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        px: 2,
        height: 44,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '4px 18px 18px 18px',
        bgcolor: 'background.paper',
        '@keyframes pulsar': {
          '0%, 60%, 100%': { opacity: 0.3, transform: 'translateY(0)' },
          '30%': { opacity: 1, transform: 'translateY(-3px)' },
        },
      }}
    >
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            animation: `pulsar 1.2s ${i * 0.15}s infinite`,
          }}
        />
      ))}
    </Box>
  </Box>
);

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [modelStatus, setModelStatus] = useState('loading');
  const [modelName, setModelName] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  const scrollRef = useRef(null);

  // Verifica o status do servidor ao carregar
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const status = await checkServerStatus();
        
        // Verifica tanto a conexão quanto o modelo
        const isReady = status.ollamaStatus === 'connected' && 
                      status.modelStatus === 'available';
        
        setModelStatus(isReady ? 'ready' : 'error');
        setModelName(status.modelName || '');
        
        if (!isReady) {
          let errorMsg = 'O servidor de IA não está disponível';
          if (status.ollamaStatus === 'connected' && status.modelStatus !== 'available') {
            errorMsg = `Modelo não está disponível`;
          }
          showSnackbar(errorMsg, 'error');
        }
      } catch (error) {
        setModelStatus('error');
        showSnackbar('Erro ao conectar com o servidor', 'error');
      }
    };
    
    checkStatus();
    loadSavedMessages();
  }, []);

  // Carrega mensagens salvas
  const loadSavedMessages = () => {
    const savedMessages = localStorage.getItem('chatMessages');
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages));
      } catch (e) {
        console.error('Failed to parse saved messages', e);
      }
    }
  };

  // Salva mensagens no localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatMessages', JSON.stringify(messages));
    }
  }, [messages]);

  // Rolagem automática
  useEffect(() => {
    const area = scrollRef.current;
    if (area) area.scrollTop = area.scrollHeight;
  }, [messages, isLoading]);

  // Snackbar (notificações)
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Envia mensagem para o Ollama
  const handleSendMessage = async (text) => {
    if (!text.trim() || isLoading || modelStatus !== 'ready') return;

    const userMessage = { 
      text, 
      sender: 'user',
      timestamp: new Date().toISOString(),
      metadata: null
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendMessageToOllama(text);
      
      const botMessage = { 
        text: response.text,
        sender: 'bot',
        timestamp: new Date().toISOString(),
        metadata: response.metadata,
        error: response.error
      };

      setMessages(prev => [...prev, botMessage]);
      
      if (response.error) {
        showSnackbar('Erro ao processar mensagem', 'error');
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      showSnackbar('Erro ao enviar mensagem', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Limpa o chat
  const handleClearChat = () => {
    setMessages([]);
    localStorage.removeItem('chatMessages');
    showSnackbar('Conversa limpa', 'info');
  };

  // Copia mensagem
  const handleCopyMessage = (text) => {
    navigator.clipboard.writeText(text);
    showSnackbar('Mensagem copiada!', 'success');
  };

  const status = STATUS[modelStatus];
  const isReady = modelStatus === 'ready';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
      {/* Cabeçalho com o status do modelo */}
      <Box component="header" sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ ...COLUMN, display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5 }}>
          <BotAvatar size={42} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography component="h1" sx={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>
              Assistente IA
            </Typography>
            <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box sx={{ width: 8, height: 8, flexShrink: 0, borderRadius: '50%', bgcolor: status.color }} />
              <Typography noWrap sx={{ fontSize: 13, color: 'text.secondary' }}>
                {status.label}
                {modelName && ` · ${modelName}`}
              </Typography>
            </Box>
          </Box>
          <Tooltip title="Limpar conversa">
            <span>
              <IconButton
                aria-label="Limpar conversa"
                onClick={handleClearChat}
                disabled={messages.length === 0 || isLoading}
                sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
              >
                <DeleteOutlineIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Box>

      {/* Área de mensagens */}
      <Box
        ref={scrollRef}
        component="main"
        sx={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#a9c5bf transparent' }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              ...COLUMN,
              minHeight: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              py: 4,
            }}
          >
            <BotAvatar size={64} />
            <Typography component="h2" sx={{ mt: 2.5, fontSize: { xs: 24, sm: 30 }, fontWeight: 700 }}>
              Como posso ajudar?
            </Typography>
            <Typography sx={{ mt: 0.5, mb: 3.5, color: 'text.secondary' }}>
              {isReady
                ? 'Envie uma mensagem ou comece por uma sugestão.'
                : modelStatus === 'loading'
                  ? 'Aguardando conexão com o servidor...'
                  : 'Não foi possível conectar ao servidor de IA.'}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gap: 1.25,
                width: '100%',
                maxWidth: 620,
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              }}
            >
              {SUGGESTIONS.map((suggestion) => (
                <Button
                  key={suggestion}
                  disabled={!isReady}
                  onClick={() => handleSendMessage(suggestion)}
                  sx={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    px: 2,
                    py: 1.5,
                    fontWeight: 500,
                    color: 'text.primary',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    '&:hover': { borderColor: 'primary.main', bgcolor: '#eaf8f4' },
                  }}
                >
                  {suggestion}
                </Button>
              ))}
            </Box>
          </Box>
        ) : (
          <Box
            component="ul"
            sx={{ ...COLUMN, display: 'flex', flexDirection: 'column', gap: 1.5, listStyle: 'none', my: 0, py: 3 }}
          >
            {messages.map((msg, index) => (
              <Message key={index} message={msg} onCopy={handleCopyMessage} />
            ))}
            {isLoading && <TypingIndicator />}
          </Box>
        )}
      </Box>

      {/* Área de input */}
      <Box component="footer" sx={{ ...COLUMN, pt: 1, pb: 1.5 }}>
        <SendMessageForm
          onSendMessage={handleSendMessage}
          disabled={!isReady || isLoading}
          placeholder={isReady ? 'Digite sua mensagem...' : 'Aguardando conexão com o servidor...'}
        />
        <Typography sx={{ mt: 1, fontSize: 12, textAlign: 'center', color: 'text.secondary' }}>
          A IA pode cometer erros. Confira as informações importantes.
        </Typography>
      </Box>

      {/* Snackbar para notificações */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Chat;
