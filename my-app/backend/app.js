import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import membershipRoutes from './routes/membership.routes.js';
import adminRoutes from './routes/admin.routes.js';
import workoutRoutes from './routes/workout.routes.js';
import statsRoutes from './routes/stats.routes.js';

const app = express();

// Дозволяємо всі origins для розробки
app.use(cors({
  origin: true, // Дозволяємо всі origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json());

// Примітивне логування запитів для діагностики (тимчасово)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    const origin = req.headers.origin || '';
    // Не логувати паролі, але логін за телефоном відмітимо окремо
    if (req.originalUrl.startsWith('/api/auth/login')) {
      console.log(`[auth] ${req.method} ${req.originalUrl} → ${res.statusCode} in ${durationMs}ms from ${origin}; phone=${req.body?.phone || ''}`);
    } else {
      console.log(`[req] ${req.method} ${req.originalUrl} → ${res.statusCode} in ${durationMs}ms from ${origin}`);
    }
  });
  next();
});

// healthcheck
app.get('/api/ping', (_req, res) => res.json({ ok: true }));

// маршрути
app.use('/api/auth', authRoutes);
app.use('/api/memberships', membershipRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/stats', statsRoutes);

export default app;
