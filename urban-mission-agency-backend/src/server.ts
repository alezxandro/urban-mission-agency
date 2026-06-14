import express from 'express';
import cors from 'cors';
import session from 'express-session';
import { MESSAGES } from './utils/messages';

import authRoutes from './routes/auth.routes';
import missionsRoutes from './routes/missions.routes';
import proofsRoutes from './routes/proofs.routes';
import usersRoutes from './routes/users.routes';
import badgesRoutes from './routes/badges.routes';

import './types/session';

const app = express();

app.use(
  cors({
    origin: 'http://localhost:4200',
    credentials: true,
  })
);

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET ?? 'urban-mission-agency-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/missions', missionsRoutes);
app.use('/api/proofs', proofsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/badges', badgesRoutes);

app.use('/uploads', express.static('uploads'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'urban-mission-agency-backend' });
});

app.use((_req, res) => {
  res.status(404).json({ message: MESSAGES.common.routeNotFound });
});

export default app;
