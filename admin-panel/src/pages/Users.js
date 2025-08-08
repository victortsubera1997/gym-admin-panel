// src/pages/Users.js
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import api from '../api/api';
import {
  Typography, Table, TableHead, TableBody, TableRow, TableCell,
  Select, MenuItem, FormControl, CircularProgress, Box, TextField, Button,
  TablePagination, Snackbar, Alert, InputAdornment, IconButton,
  Paper, Card, CardContent, Grid, Chip, Avatar
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

export default function Users() {
  const theme = useTheme();

  const [users, setUsers] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [deleting, setDeleting] = useState({});
  const [adding, setAdding] = useState(false);

  // UI extras
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  const [newUser, setNewUser] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
  });

  const openSnack = (message, severity = 'success') =>
    setSnack({ open: true, message, severity });
  const closeSnack = () => setSnack(s => ({ ...s, open: false }));

  const loadUsersAndMemberships = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, membershipsRes] = await Promise.all([
        api.get('/auth/users'),
        api.get('/memberships'),
      ]);
      const usersWithFormattedDates = usersRes.data.users.map(user => ({
        ...user,
        membershipStart: user.membershipStart ? user.membershipStart.substring(0, 10) : '',
        membershipEnd: user.membershipEnd ? user.membershipEnd.substring(0, 10) : '',
        membershipId: user.membership?._id || '',
      }));
      setUsers(usersWithFormattedDates);
      setMemberships(membershipsRes.data.memberships);
    } catch (error) {
      console.error('Помилка завантаження користувачів або абонементів', error);
      openSnack('Не вдалося завантажити дані', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsersAndMemberships();
  }, [loadUsersAndMemberships]);

  const handleFieldChange = (userId, field, value) => {
    setUsers(users.map(user => {
      if (user._id !== userId) return user;

      if (field === 'membershipId') {
        const selectedMembership = memberships.find(m => m._id === value);
        if (!selectedMembership) {
          return {
            ...user,
            membershipId: '',
            membershipStart: '',
            membershipEnd: '',
          };
        }
        const today = new Date();
        const isoToday = today.toISOString().substring(0, 10);
        const endDate = new Date(today);
        endDate.setDate(endDate.getDate() + (selectedMembership.durationDays || 30));
        const isoEndDate = endDate.toISOString().substring(0, 10);

        return {
          ...user,
          membershipId: value,
          membershipStart: isoToday,
          membershipEnd: isoEndDate,
        };
      } else {
        return { ...user, [field]: value };
      }
    }));
  };

  const handleSave = async (userId) => {
    const user = users.find(u => u._id === userId);
    if (!user) return;

    setSaving(prev => ({ ...prev, [userId]: true }));

    try {
      const res = await api.post('/auth/assign-membership', {
        userId,
        membershipId: user.membershipId || null,
        membershipStart: user.membershipStart || null,
        membershipEnd: user.membershipEnd || null,
      });

      const updatedUser = res.data.user;
      setUsers(prevUsers =>
        prevUsers.map(u => u._id === userId ? {
          ...u,
          membershipStart: updatedUser.membershipStart ? updatedUser.membershipStart.substring(0, 10) : '',
          membershipEnd: updatedUser.membershipEnd ? updatedUser.membershipEnd.substring(0, 10) : '',
          membershipId: updatedUser.membership?._id || '',
          membership: updatedUser.membership || null,
        } : u)
      );

      openSnack('Дані успішно збережено', 'success');
    } catch (error) {
      console.error(error);
      openSnack('Помилка збереження', 'error');
    } finally {
      setSaving(prev => ({ ...prev, [userId]: false }));
    }
  };

  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Ви дійсно хочете видалити користувача "${userName}"?`)) {
      return;
    }
    setDeleting(prev => ({ ...prev, [userId]: true }));
    try {
      await api.delete(`/auth/users/${userId}`);
      setUsers(users.filter(user => user._id !== userId));
      openSnack('Користувача видалено', 'success');
    } catch (error) {
      console.error(error);
      openSnack('Помилка видалення', 'error');
    } finally {
      setDeleting(prev => ({ ...prev, [userId]: false }));
    }
  };

  const toggleAdmin = async (user) => {
    try {
      if (user.role === 'admin') {
        await api.put(`/admin/revoke-admin/${user._id}`);
        openSnack('Роль admin знято', 'success');
        setUsers(prev => prev.map(u => u._id === user._id ? { ...u, role: 'client' } : u));
      } else {
        await api.put(`/admin/make-admin/${user._id}`);
        openSnack('Користувач зроблений admin', 'success');
        setUsers(prev => prev.map(u => u._id === user._id ? { ...u, role: 'admin' } : u));
      }
    } catch (e) {
      console.error(e);
      openSnack('Не вдалося змінити роль', 'error');
    }
  };

  const handleNewUserChange = (field, value) => {
    setNewUser(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    if (!newUser.name || !newUser.phone || !newUser.password) {
      openSnack('Заповніть ім\'я, телефон та пароль', 'warning');
      return;
    }
    setAdding(true);
    try {
      const payload = {
        name: newUser.name.trim(),
        phone: newUser.phone.trim(),
        password: newUser.password,
      };
      if (newUser.email && newUser.email.trim() !== '') {
        payload.email = newUser.email.trim();
      }

      await api.post('/auth/register', payload);
      await loadUsersAndMemberships();
      setNewUser({ name: '', phone: '', email: '', password: '' });
      openSnack('Користувача додано успішно', 'success');
    } catch (error) {
      console.error(error);
      openSnack('Помилка додавання користувача', 'error');
    } finally {
      setAdding(false);
    }
  };

  // ----- Фільтрація + пагінація (клієнтська) -----
  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(u =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q) ||
      (u.membership?.name || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  const pagedUsers = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, page, rowsPerPage]);

  const handleChangePage = (_e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  // --- JSX РЕНДЕР ---
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
          Користувачі
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Управління користувачами та їх абонементами
        </Typography>
      </Box>

      {/* Панель: додати + пошук */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Додати нового користувача */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ height: 'fit-content' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonAddIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Додати нового користувача
                </Typography>
              </Box>
              <TextField
                label="Ім'я"
                value={newUser.name}
                onChange={e => handleNewUserChange('name', e.target.value)}
                fullWidth
                margin="normal"
                size="small"
              />
              <TextField
                label="Телефон"
                value={newUser.phone}
                onChange={e => handleNewUserChange('phone', e.target.value)}
                fullWidth
                margin="normal"
                placeholder="+421 900 000 000"
                inputProps={{ inputMode: 'tel' }}
                size="small"
              />
              <TextField
                label="Email (необов'язково)"
                value={newUser.email}
                onChange={e => handleNewUserChange('email', e.target.value)}
                fullWidth
                margin="normal"
                type="email"
                size="small"
              />
              <TextField
                label="Пароль"
                type="password"
                value={newUser.password}
                onChange={e => handleNewUserChange('password', e.target.value)}
                fullWidth
                margin="normal"
                size="small"
              />
              <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleRegister}
                  disabled={adding}
                  startIcon={<PersonAddIcon />}
                  sx={{ flex: 1 }}
                >
                  {adding ? 'Додавання...' : 'Додати'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => setNewUser({ name: '', phone: '', email: '', password: '' })}
                  disabled={adding}
                >
                  Очистити
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Пошук */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ height: 'fit-content' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Пошук користувачів
              </Typography>
              <TextField
                placeholder="Ім'я, телефон або абонемент..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearch('')}>
                        <ClearIcon />
                      </IconButton>
                    </InputAdornment>
                  ) : null
                }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <Chip 
                  label={`Знайдено: ${filteredUsers.length}`} 
                  color="primary" 
                  variant="outlined" 
                  size="small"
                />
                <Typography variant="body2" sx={{ ml: 2, color: 'text.secondary' }}>
                  Загалом: {users.length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Таблиця */}
      <Paper elevation={2} sx={{ overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: theme.palette.primary.main }}>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Користувач</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Контакти</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Абонемент</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Період дії</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedUsers.map(user => (
              <TableRow key={user._id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ mr: 2, bgcolor: theme.palette.primary.main }}>
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {user.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {user._id}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {user.phone}
                  </Typography>
                  {user.email && (
                    <Typography variant="caption" color="text.secondary">
                      {user.email}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <FormControl fullWidth size="small">
                      <Select
                        value={user.membershipId}
                        onChange={e => handleFieldChange(user._id, 'membershipId', e.target.value)}
                        displayEmpty
                      >
                        <MenuItem value=''>
                          <em>Без абонемента</em>
                        </MenuItem>
                        {memberships.map(m => (
                          <MenuItem key={m._id} value={m._id}>
                            {m.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    {user.membership && (
                      <Chip 
                        label={user.membership.name} 
                        color="primary" 
                        size="small" 
                        variant="outlined"
                      />
                    )}
                  </Box>
                  {user.role === 'admin' && (
                    <Chip label="admin" size="small" color="secondary" sx={{ mt: 1, width: 'fit-content' }} />
                  )}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <TextField
                      type="date"
                      value={user.membershipStart}
                      onChange={e => handleFieldChange(user._id, 'membershipStart', e.target.value)}
                      disabled={!user.membershipId}
                      size="small"
                      label="Початок"
                    />
                    <TextField
                      type="date"
                      value={user.membershipEnd}
                      onChange={e => handleFieldChange(user._id, 'membershipEnd', e.target.value)}
                      disabled={!user.membershipId}
                      size="small"
                      label="Кінець"
                    />
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      color={user.role === 'admin' ? 'warning' : 'secondary'}
                      onClick={() => toggleAdmin(user)}
                      startIcon={<AdminPanelSettingsIcon />}
                    >
                      {user.role === 'admin' ? 'Зняти admin' : 'Зробити admin'}
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleSave(user._id)}
                      disabled={!!saving[user._id]}
                      startIcon={<SaveIcon />}
                    >
                      {saving[user._id] ? '...' : 'Зберегти'}
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => handleDelete(user._id, user.name)}
                      disabled={!!deleting[user._id]}
                      startIcon={<DeleteIcon />}
                    >
                      {deleting[user._id] ? '...' : 'Видалити'}
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
            {pagedUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    Нічого не знайдено
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Пагінація */}
        <TablePagination
          component="div"
          count={filteredUsers.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Рядків на сторінці:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} з ${count}`}
        />
      </Paper>

      {/* Тости */}
      <Snackbar open={snack.open} autoHideDuration={3000} onClose={closeSnack} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={closeSnack} severity={snack.severity} variant="filled" sx={{ width: '100%' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </>
  );
}
