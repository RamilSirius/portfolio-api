const REQUIRED_FIELDS = ['name', 'email', 'title', 'bio'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isFilledString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validateProfile(req, res, next) {
  // In Express 5 req.body is undefined when the request has no JSON body
  const body = req.body ?? {};
  const details = {};
  const profile = {};

  for (const field of REQUIRED_FIELDS) {
    if (isFilledString(body[field])) {
      profile[field] = body[field].trim();
    } else {
      details[field] = `${field} is required and must be a non-empty string`;
    }
  }

  if (profile.email && !EMAIL_PATTERN.test(profile.email)) {
    details.email = 'email must look like name@example.com';
  }

  // skills is optional
  const skills = body.skills ?? [];
  if (Array.isArray(skills) && skills.every(isFilledString)) {
    profile.skills = skills.map((skill) => skill.trim());
  } else {
    details.skills = 'skills must be an array of non-empty strings';
  }

  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: 'Invalid profile data', details });
  }

  // Only known fields are passed on, so a client cannot set the id
  res.locals.profile = profile;
  next();
}

module.exports = validateProfile;
