// Runs before POST and PUT: checks that all required fields are present
function validateProfile(req, res, next) {
  const { name, email, title, bio } = req.body || {};

  if (!name || !email || !title || !bio) {
    return res.status(400).json({ error: 'name, email, title and bio are required' });
  }

  if (!String(email).includes('@')) {
    return res.status(400).json({ error: 'email is not valid' });
  }

  next();
}

module.exports = validateProfile;
