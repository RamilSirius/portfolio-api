const express = require('express');

const profileController = require('../controllers/profileController');
const validateId = require('../middleware/validateId');
const validateProfile = require('../middleware/validateProfile');

const router = express.Router();

// app.js mounts this router at /api/profiles
router.get('/', profileController.getAllProfiles);
router.get('/:id', validateId, profileController.getProfile);
router.post('/', validateProfile, profileController.createProfile);
router.put('/:id', validateId, validateProfile, profileController.updateProfile);
router.delete('/:id', validateId, profileController.deleteProfile);

module.exports = router;
