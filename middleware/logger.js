// Prints every request after the response is sent, when the status is known
function logger(req, res, next) {
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode}`);
  });
  next();
}

module.exports = logger;
