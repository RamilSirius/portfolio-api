const express = require('express');

const profileRoutes = require('./routes/profileRoutes');
const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandlers');

const app = express();

app.use(logger);

// Parses JSON request bodies and puts the result into req.body
app.use(express.json());

app.use('/api/profiles', profileRoutes);

// These must come last: they run only if no route above answered
app.use(notFound);
app.use(errorHandler);

module.exports = app;
