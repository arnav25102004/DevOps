const express = require('express');
const path = require('path');
const os = require('os');
const client = require('prom-client');

client.collectDefaultMetrics();

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total', help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status'],
});
const httpDuration = new client.Histogram({
  name: 'http_request_duration_seconds', help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});
const tasksCreated = new client.Counter({
  name: 'studytrack_tasks_created_total', help: 'Total study tasks created',
});
const tasksOpen = new client.Gauge({
  name: 'studytrack_tasks_open', help: 'Currently open study tasks',
});

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const end = httpDuration.startTimer();
  res.on('finish', () => {
    const route = req.route ? (req.baseUrl || '') + req.route.path : 'unmatched';
    const labels = { method: req.method, route, status: res.statusCode };
    httpRequestsTotal.inc(labels);
    end(labels);
  });
  next();
});

let tasks = [];
let nextId = 1;
const refreshGauge = () => tasksOpen.set(tasks.filter((t) => !t.done).length);
refreshGauge();

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});
app.get('/health', (req, res) => res.json({ status: 'ok', app: process.env.APP_NAME || 'StudyTrack' }));
app.get('/api/info', (req, res) => res.json({
  app: process.env.APP_NAME || "Arnav's StudyTrack",
  owner: 'Arnav',
  rollNo: '2547115',
  version: process.env.APP_VERSION || require('../package.json').version,
  pod: os.hostname(),
}));
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});
app.get('/api/tasks', (req, res) => res.json(tasks));
app.post('/api/tasks', (req, res) => {
  const title = (req.body && req.body.title || '').toString().trim();
  if (!title) return res.status(400).json({ error: 'title required' });
  const task = { id: nextId++, title, done: false, createdAt: new Date().toISOString() };
  tasks.push(task);
  tasksCreated.inc();
  refreshGauge();
  res.status(201).json(task);
});
app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: 'not found' });
  task.done = req.body && typeof req.body.done === 'boolean' ? req.body.done : true;
  refreshGauge();
  res.json(task);
});

module.exports = app;
