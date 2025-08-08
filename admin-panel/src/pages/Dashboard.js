import React, { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid2';
import { Typography, Box, Alert, Skeleton } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import StatsCard from '../components/StatsCard';
import ChartCard from '../components/ChartCard';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    }
  }, [isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/stats/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Не вдалося завантажити дані дашборду');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
          Панель управління
        </Typography>
        <Grid container spacing={3} mb={4}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rounded" height={120} />
            </Grid>
          ))}
        </Grid>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Skeleton variant="rounded" height={400} />
          </Grid>
          <Grid item xs={12} lg={4}>
            <Skeleton variant="rounded" height={400} />
          </Grid>
          <Grid item xs={12}>
            <Skeleton variant="rounded" height={300} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!stats) {
    return (
      <Box p={3}>
        <Alert severity="info">Дані недоступні</Alert>
      </Box>
    );
  }

  // Підготовка даних для діаграм
  const monthlyData = stats.monthlyStats?.map(item => ({
    month: getMonthName(item._id),
    workouts: item.count,
    participants: item.participants,
  })) || [];

  const workoutTypeData = stats.workoutTypes?.map(item => ({
    name: item._id,
    value: item.count,
  })) || [];

  return (
    <Box p={3}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Панель управління
      </Typography>

      {/* Статистичні картки */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Всього користувачів"
            value={stats.totalUsers || 0}
            subtitle="Зареєстровані користувачі"
            icon="👥"
            color="#007AFF"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Активні абонементи"
            value={stats.activeUsers || 0}
            subtitle="Діючі абонементи"
            icon="💳"
            color="#4CAF50"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Тренування цього місяця"
            value={stats.monthlyWorkouts || 0}
            subtitle="Заплановані тренування"
            icon="🏋️"
            color="#FF9800"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Всього абонементів"
            value={stats.totalMemberships || 0}
            subtitle="Доступні типи"
            icon="📊"
            color="#9C27B0"
          />
        </Grid>
      </Grid>

      {/* Діаграми */}
      <Grid container spacing={3}>
        {/* Графік тренувань по місяцях */}
        <Grid item xs={12} lg={8}>
          <ChartCard
            title="Тренування по місяцях"
            subtitle="Кількість тренувань та учасників"
            height={400}
            color="#007AFF"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="workouts" fill="#007AFF" name="Тренування" />
                <Bar dataKey="participants" fill="#4CAF50" name="Учасники" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        {/* Кругова діаграма типів тренувань */}
        <Grid item xs={12} lg={4}>
          <ChartCard
            title="Типи тренувань"
            subtitle="Розподіл за типами"
            height={400}
            color="#FF9800"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={workoutTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {workoutTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        {/* Графік тренувань по місяцях (лінійний) */}
        <Grid item xs={12}>
          <ChartCard
            title="Тренд тренувань"
            subtitle="Динаміка кількості тренувань"
            height={300}
            color="#4CAF50"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="workouts" 
                  stroke="#4CAF50" 
                  strokeWidth={3}
                  name="Тренування"
                />
                <Line 
                  type="monotone" 
                  dataKey="participants" 
                  stroke="#FF9800" 
                  strokeWidth={3}
                  name="Учасники"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );
};

// Функція для отримання назви місяця
const getMonthName = (monthNumber) => {
  const months = [
    'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
    'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
  ];
  return months[monthNumber - 1] || `Місяць ${monthNumber}`;
};

export default Dashboard;