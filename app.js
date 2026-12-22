const express = require('express');
const profileRoutes = require('./routes/profileRoutes');

const app = express();
const PORT = 3000;

// Parses JSON request bodies into req.body
app.use(express.json());

// Logger middleware: prints every request
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

app.use('/api/profiles', profileRoutes);

// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Centralized error handler (4 parameters)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Portfolio API is running at http://localhost:${PORT}`);
});
