const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const tasksRouter = require('./routes/tasks');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('combined'));

// Used by Docker HEALTHCHECK, load balancers and deployment smoke tests
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    version: process.env.APP_VERSION || 'dev',
  });
});

app.use('/api/tasks', tasksRouter);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
