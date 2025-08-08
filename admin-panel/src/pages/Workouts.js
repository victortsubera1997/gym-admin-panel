import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../api/api';

const Workouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: '',
    coach: '',
    date: '',
    duration: '',
    maxParticipants: '',
    price: '',
    location: '',
    difficulty: 'intermediate',
  });

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/workouts');
      setWorkouts(response.data.workouts || []);
    } catch (error) {
      console.error('Error fetching workouts:', error);
      setError('Не вдалося завантажити тренування');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (workout = null) => {
    if (workout) {
      setEditingWorkout(workout);
      setFormData({
        title: workout.title,
        description: workout.description || '',
        type: workout.type,
        coach: workout.coach,
        date: new Date(workout.date).toISOString().slice(0, 16),
        duration: workout.duration.toString(),
        maxParticipants: workout.maxParticipants.toString(),
        price: workout.price.toString(),
        location: workout.location || '',
        difficulty: workout.difficulty,
      });
    } else {
      setEditingWorkout(null);
      setFormData({
        title: '',
        description: '',
        type: '',
        coach: '',
        date: '',
        duration: '',
        maxParticipants: '',
        price: '',
        location: '',
        difficulty: 'intermediate',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingWorkout(null);
  };

  const handleSubmit = async () => {
    try {
      const workoutData = {
        ...formData,
        duration: parseInt(formData.duration),
        maxParticipants: parseInt(formData.maxParticipants),
        price: parseFloat(formData.price),
      };

      if (editingWorkout) {
        await api.put(`/workouts/${editingWorkout._id}`, workoutData);
      } else {
        await api.post('/workouts', workoutData);
      }

      handleCloseDialog();
      fetchWorkouts();
    } catch (error) {
      console.error('Error saving workout:', error);
      setError('Не вдалося зберегти тренування');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Ви впевнені, що хочете видалити це тренування?')) {
      try {
        await api.delete(`/workouts/${id}`);
        fetchWorkouts();
      } catch (error) {
        console.error('Error deleting workout:', error);
        setError('Не вдалося видалити тренування');
      }
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      cardio: '#FF6B6B',
      strength: '#4ECDC4',
      functional: '#45B7D1',
      yoga: '#96CEB4',
      pilates: '#FFEAA7',
      boxing: '#DDA0DD',
      swimming: '#87CEEB',
    };
    return colors[type] || '#6c757d';
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      beginner: '#4CAF50',
      intermediate: '#FF9800',
      advanced: '#F44336',
    };
    return colors[difficulty] || '#6c757d';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Управління тренуваннями
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Додати тренування
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Назва</TableCell>
              <TableCell>Тип</TableCell>
              <TableCell>Тренер</TableCell>
              <TableCell>Дата</TableCell>
              <TableCell>Тривалість</TableCell>
              <TableCell>Учасники</TableCell>
              <TableCell>Складність</TableCell>
              <TableCell>Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {workouts.map((workout) => (
              <TableRow key={workout._id}>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="600">
                    {workout.title}
                  </Typography>
                  {workout.description && (
                    <Typography variant="caption" color="text.secondary">
                      {workout.description}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={workout.type}
                    size="small"
                    sx={{
                      backgroundColor: getTypeColor(workout.type),
                      color: 'white',
                      fontWeight: '600',
                    }}
                  />
                </TableCell>
                <TableCell>{workout.coach}</TableCell>
                <TableCell>{formatDate(workout.date)}</TableCell>
                <TableCell>{workout.duration} хв</TableCell>
                <TableCell>
                  {workout.currentParticipants}/{workout.maxParticipants}
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      workout.difficulty === 'beginner' ? 'Початківець' :
                      workout.difficulty === 'intermediate' ? 'Середній' : 'Просунутий'
                    }
                    size="small"
                    sx={{
                      backgroundColor: getDifficultyColor(workout.difficulty),
                      color: 'white',
                      fontWeight: '600',
                    }}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDialog(workout)}
                    color="primary"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(workout._id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Діалог додавання/редагування */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingWorkout ? 'Редагувати тренування' : 'Додати тренування'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Назва тренування"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Тип тренування</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  label="Тип тренування"
                >
                  <MenuItem value="cardio">Кардіо</MenuItem>
                  <MenuItem value="strength">Силові</MenuItem>
                  <MenuItem value="functional">Функціональні</MenuItem>
                  <MenuItem value="yoga">Йога</MenuItem>
                  <MenuItem value="pilates">Пілатес</MenuItem>
                  <MenuItem value="boxing">Бокс</MenuItem>
                  <MenuItem value="swimming">Плавання</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Тренер"
                value={formData.coach}
                onChange={(e) => setFormData({ ...formData, coach: e.target.value })}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Дата та час"
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                margin="normal"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Тривалість (хв)"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Макс. учасників"
                type="number"
                value={formData.maxParticipants}
                onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Ціна (грн)"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Місце проведення"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Складність</InputLabel>
                <Select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  label="Складність"
                >
                  <MenuItem value="beginner">Початківець</MenuItem>
                  <MenuItem value="intermediate">Середній</MenuItem>
                  <MenuItem value="advanced">Просунутий</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Опис"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                margin="normal"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Скасувати</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingWorkout ? 'Оновити' : 'Додати'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Workouts;
