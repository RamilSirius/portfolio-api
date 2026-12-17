// The id in the URL is always a string, so it is checked and turned into a number
function validateId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Profile id must be a positive integer' });
  }

  res.locals.id = id;
  next();
}

module.exports = validateId;
