import React from 'react';
import { Avatar, Box, IconButton, Tooltip, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { formatText } from '../utils/formatText';

// Formatação do tempo
const formatTime = (timestamp) =>
  new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const BotAvatar = ({ size = 34 }) => (
  <Avatar
    sx={{
      width: size,
      height: size,
      color: '#fff',
      background: 'linear-gradient(135deg, #14b8a6, #0f766e)',
    }}
  >
    <AutoAwesomeIcon sx={{ fontSize: size * 0.55 }} />
  </Avatar>
);

const Message = ({ message, onCopy }) => {
  const { text, sender, timestamp, metadata, error } = message;
  const isUser = sender === 'user';

  return (
    <Box
      component="li"
      sx={{ display: 'flex', gap: 1.5, justifyContent: isUser ? 'flex-end' : 'flex-start' }}
    >
      {!isUser && <BotAvatar />}

      <Box
        sx={{
          maxWidth: { xs: '86%', sm: '80%' },
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: isUser ? 'flex-end' : 'flex-start',
        }}
      >
        <Box
          sx={{
            maxWidth: '100%',
            px: 2,
            py: 1.25,
            fontSize: 15,
            overflowWrap: 'anywhere',
            border: '1px solid',
            borderColor: error ? 'error.main' : isUser ? 'transparent' : 'divider',
            borderRadius: isUser ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
            color: isUser ? '#fff' : 'text.primary',
            background: isUser
              ? 'linear-gradient(135deg, #0f766e, #115e59)'
              : error
                ? '#fef2f2'
                : '#fff',
          }}
        >
          {isUser ? <Box sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>{text}</Box> : formatText(text)}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, mx: 0.5, minHeight: 26 }}>
          <Typography variant="caption" color="text.secondary">
            {formatTime(timestamp)}
            {metadata?.model && ` · ${metadata.model}`}
          </Typography>
          {!isUser && !error && (
            <Tooltip title="Copiar mensagem">
              <IconButton
                size="small"
                aria-label="Copiar mensagem"
                onClick={() => onCopy(text)}
                sx={{ color: 'text.secondary' }}
              >
                <ContentCopyIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Message;
