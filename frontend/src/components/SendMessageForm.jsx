import React, { useState } from 'react';
import { Box, IconButton, InputBase, Tooltip } from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';

const SendMessageForm = ({ onSendMessage, disabled, placeholder }) => {
  const [message, setMessage] = useState('');
  const canSend = Boolean(message.trim()) && !disabled;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    onSendMessage(message);
    setMessage('');
  };

  // Enter envia, Shift + Enter quebra a linha
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      handleSubmit(e);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
        p: 1,
        pl: 2.25,
        borderRadius: '22px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        '&:focus-within': {
          borderColor: 'primary.main',
          boxShadow: '0 0 0 3px rgba(15, 118, 110, 0.15)',
        },
      }}
    >
      <InputBase
        fullWidth
        multiline
        maxRows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        inputProps={{ 'aria-label': 'Mensagem' }}
        sx={{ py: 0.75, fontSize: 15 }}
      />
      <Tooltip title="Enviar mensagem">
        <span>
          <IconButton
            type="submit"
            aria-label="Enviar mensagem"
            disabled={!canSend}
            sx={{
              width: 38,
              height: 38,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': { bgcolor: 'primary.dark' },
              '&.Mui-disabled': { bgcolor: 'rgba(15, 60, 54, 0.08)', color: 'text.secondary' },
            }}
          >
            <ArrowUpwardIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
};

export default SendMessageForm;
