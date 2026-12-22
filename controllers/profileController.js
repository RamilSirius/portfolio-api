const Profile = require('../models/profileModel');

function getAllProfiles(req, res) {
  res.json(Profile.findAll());
}

function getProfile(req, res) {
  const profile = Profile.findById(Number(req.params.id));
  if (!profile) {
    return res.status(404).json({ error: `Profile with id ${req.params.id} not found` });
  }
  res.json(profile);
}

function createProfile(req, res) {
  const { name, email, title, bio, skills } = req.body;
  const profile = Profile.create({ name, email, title, bio, skills: skills || [] });
  res.status(201).json(profile);
}

function updateProfile(req, res) {
  const { name, email, title, bio, skills } = req.body;
  const profile = Profile.update(Number(req.params.id), { name, email, title, bio, skills: skills || [] });
  if (!profile) {
    return res.status(404).json({ error: `Profile with id ${req.params.id} not found` });
  }
  res.json(profile);
}

function deleteProfile(req, res) {
  const profile = Profile.remove(Number(req.params.id));
  if (!profile) {
    return res.status(404).json({ error: `Profile with id ${req.params.id} not found` });
  }
  res.json({ message: 'Profile deleted', profile });
}

module.exports = { getAllProfiles, getProfile, createProfile, updateProfile, deleteProfile };
