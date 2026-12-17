const profileModel = require('../models/profileModel');

function sendNotFound(res, id) {
  res.status(404).json({ error: `Profile with id ${id} not found` });
}

function getAllProfiles(req, res) {
  res.json(profileModel.findAll());
}

function getProfile(req, res) {
  const { id } = res.locals;
  const profile = profileModel.findById(id);
  if (!profile) return sendNotFound(res, id);

  res.json(profile);
}

// validateProfile has already checked the data and put it into res.locals.profile
function createProfile(req, res) {
  const profile = profileModel.create(res.locals.profile);
  res.status(201).json(profile);
}

function updateProfile(req, res) {
  const { id } = res.locals;
  const profile = profileModel.update(id, res.locals.profile);
  if (!profile) return sendNotFound(res, id);

  res.json(profile);
}

function deleteProfile(req, res) {
  const { id } = res.locals;
  const profile = profileModel.remove(id);
  if (!profile) return sendNotFound(res, id);

  res.json({ message: 'Profile deleted', profile });
}

module.exports = { getAllProfiles, getProfile, createProfile, updateProfile, deleteProfile };
