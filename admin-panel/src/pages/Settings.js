import React from 'react';
import { Box, Typography, Switch, FormControlLabel, Paper } from '@mui/material';
import { useThemeMode } from '../context/ThemeContext';

export default function Settings() {
  const { mode, toggleTheme } = useThemeMode();
  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>Налаштування</Typography>
      <Paper sx={{ p: 2 }}>
        <FormControlLabel
          control={<Switch checked={mode === 'dark'} onChange={toggleTheme} />}
          label="Темний режим"
        />
      </Paper>
    </Box>
  );
}


