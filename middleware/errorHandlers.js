function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

// Express recognises an error handler by its four parameters
function errorHandler(err, req, res, next) {
  // express.json() sends its error here when the body is not valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }

  // Other mistakes in the request, such as a body that is too large
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Bad request' });
  }

  // The details go to the console only, the client must not see them
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = { notFound, errorHandler };
