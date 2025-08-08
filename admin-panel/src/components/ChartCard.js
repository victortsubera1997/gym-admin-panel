import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const ChartCard = ({ title, subtitle, children, height = 300, color = '#007AFF' }) => {
  return (
    <Card sx={{ 
      height: '100%',
      background: `linear-gradient(135deg, ${color}08 0%, ${color}03 100%)`,
      border: `1px solid ${color}15`,
      '&:hover': {
        boxShadow: `0 8px 25px ${color}20`,
        transform: 'translateY(-1px)',
        transition: 'all 0.3s ease'
      }
    }}>
      <CardContent>
        <Box mb={2}>
          <Typography variant="h6" component="div" sx={{ 
            fontWeight: '600', 
            color: 'text.primary',
            mb: 0.5 
          }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        
        <Box sx={{ height: height - 80 }}>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ChartCard;
