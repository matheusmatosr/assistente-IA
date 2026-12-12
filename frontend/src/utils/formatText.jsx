import React from 'react';
import { Box, Typography } from '@mui/material';

const MONO = '"JetBrains Mono", Consolas, Menlo, monospace';

const formatInline = (line) =>
  line.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^`[^`]+`$/.test(part)) {
      return (
        <Box
          key={i}
          component="code"
          sx={{
            px: 0.75,
            py: 0.25,
            borderRadius: '5px',
            fontFamily: MONO,
            fontSize: '0.88em',
            bgcolor: 'rgba(15, 118, 110, 0.12)',
          }}
        >
          {part.slice(1, -1)}
        </Box>
      );
    }
    return part;
  });

const formatLine = (line, key) => {
  const title = line.match(/^#{1,6}\s+(.*)/);
  const item = line.match(/^(\s*)[-*]\s+(.*)/);
  return (
    <Typography
      key={key}
      component="div"
      sx={{
        fontSize: 'inherit',
        lineHeight: 1.65,
        whiteSpace: 'pre-wrap',
        minHeight: '0.8em',
        fontWeight: title ? 700 : 400,
      }}
    >
      {title && formatInline(title[1])}
      {item && <>{item[1]}•&nbsp; {formatInline(item[2])}</>}
      {!title && !item && formatInline(line)}
    </Typography>
  );
};

export const formatText = (text) =>
  text.split(/```/).map((block, i) => {
    if (i % 2 === 0) {
      const clean = block.replace(/^\n+|\n+$/g, '');
      return clean ? clean.split('\n').map((line, j) => formatLine(line, `${i}-${j}`)) : null;
    }
    return (
      <Box
        key={i}
        component="pre"
        sx={{
          my: 1.25,
          p: 1.75,
          overflowX: 'auto',
          borderRadius: '10px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: '#10211f',
          color: '#b8f5ea',
          fontFamily: MONO,
          fontSize: '0.88em',
          lineHeight: 1.6,
        }}
      >
        {block.replace(/^[\w+#-]*\n/, '').replace(/\n$/, '')}
      </Box>
    );
  });
