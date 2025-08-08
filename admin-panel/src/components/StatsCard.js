import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const StatsCard = ({ title, value, subtitle, icon, color = '#007AFF', trend }) => {
  return (
    <Card sx={{ 
      minWidth: 275, 
      height: '100%',
      background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
      border: `1px solid ${color}20`,
      '&:hover': {
        boxShadow: `0 8px 25px ${color}30`,
        transform: 'translateY(-2px)',
        transition: 'all 0.3s ease'
      }
    }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="h4" component="div" sx={{ 
              fontWeight: 'bold', 
              color: color,
              mb: 0.5 
            }}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ 
            fontSize: '2rem', 
            color: color,
            opacity: 0.8 
          }}>
            {icon}
          </Box>
        </Box>
        
        {trend && (
          <Box display="flex" alignItems="center" mt={1}>
            <Typography 
              variant="caption" 
              sx={{ 
                color: trend > 0 ? '#4CAF50' : '#F44336',
                fontWeight: 'medium'
              }}
            >
              {trend > 0 ? '+' : ''}{trend}%
            </Typography>
            <Typography variant="caption" color="text.secondary" ml={0.5}>
              з минулого місяця
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default StatsCard;
